import { pathToFileURL } from 'node:url'
import { z } from 'zod'
import { eq } from 'drizzle-orm'
import type { db as productionDb } from './index.js'
import { calculatorRuns, cmsBlocks, cmsRevisions, newsItems } from './schema.js'
import { CALCULATOR_EXAMPLES } from './seed-data.js'
import { contentDefaults } from '../cms/catalog.js'

// Keep IDs and queries aligned with frontend/src/lib/news.ts.
export const NEWS_TOPICS = [
  { id: 'solar', query: 'solar energy India' },
  { id: 'wind', query: 'wind energy India' },
  { id: 'bess', query: 'battery energy storage India' },
  { id: 'schemes', query: 'PM Surya Ghar OR PM-KUSUM solar scheme' },
  { id: 'electrical', query: 'power distribution transformer India' },
  { id: 'lighting', query: 'LED street lighting India' },
] as const

const feedSchema = z.object({
  status: z.literal('ok'),
  items: z.array(z.object({
    title: z.string().trim().min(1),
    link: z.url({ protocol: /^https?$/ }),
    pubDate: z.string().transform((value) => {
      // rss2json returns UTC timestamps without a timezone suffix.
      const normalized = value.trim().replace(' ', 'T')
      return new Date(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(normalized)
        ? `${normalized}Z` : normalized)
    }).pipe(z.date()),
  })).min(1),
})

export async function seedNews(database: typeof productionDb, fetchFeed: typeof fetch = fetch) {
  const rows: (typeof newsItems.$inferInsert)[] = []
  for (const topic of NEWS_TOPICS) {
    const rss = `https://news.google.com/rss/search?q=${encodeURIComponent(`${topic.query} when:30d`)}&hl=en-IN&gl=IN&ceid=IN:en`
    const response = await fetchFeed(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rss)}`,
      { signal: AbortSignal.timeout(20_000) },
    )
    if (!response.ok) throw new Error(`News feed for ${topic.id} returned HTTP ${response.status}.`)
    const parsed = feedSchema.safeParse(await response.json())
    if (!parsed.success) throw new Error(`News feed for ${topic.id} is empty or invalid.`)
    for (const [sortOrder, item] of parsed.data.items.entries()) {
      const separator = item.title.lastIndexOf(' - ')
      const title = separator > 0 ? item.title.slice(0, separator).trim() : item.title
      const source = separator > 0 ? item.title.slice(separator + 3).trim() : null
      if (!title || (source !== null && (!source || source.length > 120))) {
        throw new Error(`News feed for ${topic.id} has an invalid title or publisher.`)
      }
      rows.push({
        topic: topic.id,
        title,
        url: item.link,
        source,
        publishedAt: item.pubDate,
        active: true,
        sortOrder,
      })
    }
  }

  // Fetch and validate every topic before writing; never overwrite curated rows.
  const inserted = await database.insert(newsItems).values(rows)
    .onConflictDoNothing({ target: newsItems.url })
    .returning({ id: newsItems.id })
  return { fetched: rows.length, inserted: inserted.length, skipped: rows.length - inserted.length }
}

export async function seedContent(database: typeof productionDb) {
  return database.transaction(async tx => {
    const inserted = await tx.insert(cmsBlocks)
      .values(Object.entries(contentDefaults).map(([key,value]) => ({ key, value, published:true, publishedValue:value, publishedAt:new Date(), updatedBy:'seed' })))
      .onConflictDoNothing({ target:cmsBlocks.key }).returning({ key:cmsBlocks.key, value:cmsBlocks.value })
    const baselines = await tx.select({ key:cmsRevisions.key }).from(cmsRevisions).where(eq(cmsRevisions.updatedBy,'seed:baseline'))
    const retained = new Set(baselines.map(row=>row.key))
    const initialVersions = Object.entries(contentDefaults).filter(([key])=>!retained.has(key))
    if (initialVersions.length) await tx.insert(cmsRevisions).values(initialVersions.map(([key,value])=>({key,value,updatedBy:'seed:baseline'})))
    return { inserted:inserted.length, skipped:Object.keys(contentDefaults).length - inserted.length }
  })
}

export async function seedCalculators(database: typeof productionDb) {
  const inserted = await database.insert(calculatorRuns).values(CALCULATOR_EXAMPLES)
    .onConflictDoNothing({ target: calculatorRuns.id })
    .returning({ id: calculatorRuns.id })
  return { inserted: inserted.length, skipped: CALCULATOR_EXAMPLES.length - inserted.length }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { db, pool } = await import('./index.js')
  try {
    const target = z.enum(['all', 'news', 'content', 'calculator']).safeParse(process.argv[2] ?? 'all')
    if (!target.success || process.argv.length > 3) {
      throw new Error('Usage: npm run db:seed -- [all|news|content|calculator]')
    }
    if (target.data === 'all' || target.data === 'content') {
      const result = await seedContent(db)
      console.log(`Content library: ${result.inserted} inserted, ${result.skipped} existing keys skipped.`)
    }
    if (target.data === 'all' || target.data === 'calculator') {
      const result = await seedCalculators(db)
      console.log(`Calculator examples (not visitor activity): ${result.inserted} inserted, ${result.skipped} existing IDs skipped.`)
    }
    if (target.data === 'all' || target.data === 'news') {
      const result = await seedNews(db)
      console.log(`News cache: ${result.inserted} inserted, ${result.skipped} existing URLs skipped (${result.fetched} fetched).`)
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Unable to seed the news cache.')
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

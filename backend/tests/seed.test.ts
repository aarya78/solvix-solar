import assert from 'node:assert/strict'
import test from 'node:test'
import { eq } from 'drizzle-orm'
import { NEWS_TOPICS, seedCalculators, seedContent, seedNews } from '../src/db/seed.js'
import { CALCULATOR_EXAMPLES, CONTENT_BLOCKS } from '../src/db/seed-data.js'
import { blockKeys, contentDefaults } from '../src/cms/catalog.js'
import { calculatorRuns, cmsBlocks, cmsRevisions, newsItems } from '../src/db/schema.js'
import { testDatabase } from './database.js'
import { HERO_SLIDES } from '../../frontend/src/data/heroSlides.ts'
import { VERTICALS } from '../../frontend/src/data/businesses.ts'
import { CONTACT, MEGA_MENUS, MOBILE_LINKS, NAV_LINKS } from '../../frontend/src/data/navigation.ts'
import {
  calcBattery, calcSolar, calcWind,
  type BatteryInput, type SolarInput, type WindInput,
} from '../../frontend/src/lib/calculators.ts'

function mockFeed(override: Record<string, unknown> = {}, failTopic?: string): typeof fetch {
  return async (input) => {
    const rss = new URL(String(input)).searchParams.get('rss_url')!
    const query = new URL(rss).searchParams.get('q')
    const topic = NEWS_TOPICS.find((topic) => query === `${topic.query} when:30d`)!
    assert.ok(topic, 'request uses an existing Recent Updates topic query')
    if (topic.id === failTopic) return new Response('Unavailable', { status: 503 })
    return Response.json({ status: 'ok', items: [{
      title: `${topic.id} headline - with detail - Test Publisher`,
      link: `https://example.test/news/${topic.id}`,
      pubDate: '2026-11-29 10:30:00',
      ...override,
    }] })
  }
}

test('news seed covers every tab, maps fields, and preserves existing rows on rerun', async () => {
  const { db, client } = await testDatabase()
  const database = db as unknown as Parameters<typeof seedNews>[0]
  try {
    assert.deepEqual(await seedNews(database, mockFeed()), { fetched: 6, inserted: 6, skipped: 0 })
    const rows = await db.select().from(newsItems)
    assert.deepEqual(rows.map((row) => row.topic).sort(), NEWS_TOPICS.map((topic) => topic.id).sort())
    const solar = rows.find((row) => row.topic === 'solar')!
    assert.equal(solar.title, 'solar headline - with detail')
    assert.equal(solar.source, 'Test Publisher')
    assert.equal(solar.publishedAt?.toISOString(), '2026-11-29T10:30:00.000Z')
    assert.equal(solar.active, true)
    assert.equal(solar.sortOrder, 0)
    assert.ok(solar.fetchedAt instanceof Date)
    await db.update(newsItems).set({ title: 'Editor headline', active: false }).where(eq(newsItems.id, solar.id))
    assert.deepEqual(await seedNews(database, mockFeed()), { fetched: 6, inserted: 0, skipped: 6 })
    const [preserved] = await db.select().from(newsItems).where(eq(newsItems.id, solar.id))
    assert.equal(preserved?.title, 'Editor headline')
    assert.equal(preserved?.active, false)
    assert.equal((await db.select().from(newsItems)).length, 6)
  } finally {
    await client.close()
  }
})

test('failed or invalid news feeds leave the cache untouched', async () => {
  const { db, client } = await testDatabase()
  const database = db as unknown as Parameters<typeof seedNews>[0]
  try {
    await assert.rejects(seedNews(database, mockFeed({}, 'lighting')), /lighting.*503/)
    await assert.rejects(seedNews(database, mockFeed({ link: 'javascript:alert(1)' })), /solar.*invalid/)
    await assert.rejects(seedNews(database, mockFeed({ pubDate: 'not a date' })), /solar.*invalid/)
    await assert.rejects(seedNews(database, async () => Response.json({ status: 'ok', items: [] })), /empty or invalid/)
    await assert.rejects(seedNews(database, async () => { throw new Error('Network failure') }), /Network failure/)
    assert.equal((await db.select().from(newsItems)).length, 0)
  } finally {
    await client.close()
  }
})

test('seed snapshots match the existing website content and calculator formulas', () => {
  for(const block of CONTENT_BLOCKS) assert.deepEqual(contentDefaults[block.key as keyof typeof contentDefaults],block.value,block.key)
  assert.deepEqual(CONTENT_BLOCKS, [
    { key: 'hero.slides', value: HERO_SLIDES },
    { key: 'businesses.verticals', value: VERTICALS },
    { key: 'contact.details', value: CONTACT },
    { key: 'navigation.megaMenus', value: MEGA_MENUS },
    { key: 'navigation.links', value: NAV_LINKS },
    { key: 'navigation.mobileLinks', value: MOBILE_LINKS },
  ])
  for (const example of CALCULATOR_EXAMPLES) {
    const result = example.kind === 'solar'
      ? calcSolar(example.inputs as SolarInput)
      : example.kind === 'wind'
        ? calcWind(example.inputs as WindInput)
        : calcBattery(example.inputs as BatteryInput)
    assert.deepEqual(example.results, result)
  }
})

test('content and calculator seeds are repeatable and preserve edited and unrelated records', async () => {
  const { db, client } = await testDatabase()
  const database = db as unknown as Parameters<typeof seedContent>[0]
  try {
    await db.insert(cmsBlocks).values({ key: 'hero.slides', value: ['Editor slide'], published: false, updatedBy: 'editor' })
    await db.insert(cmsBlocks).values({ key: 'custom.block', value: { keep: true } })
    const [visitor] = await db.insert(calculatorRuns).values({ kind: 'solar', inputs: { bill: 2000 }, results: { kw: 3 } }).returning()
    assert.deepEqual(await seedContent(database), { inserted: blockKeys.length - 1, skipped: 1 })
    assert.deepEqual(await seedCalculators(database), { inserted: 3, skipped: 0 })
    const [original] = await db.select().from(calculatorRuns).where(eq(calculatorRuns.id, CALCULATOR_EXAMPLES[0]!.id))
    await db.update(calculatorRuns).set({ results: { edited: true } }).where(eq(calculatorRuns.id, original!.id))
    assert.deepEqual(await seedContent(database), { inserted: 0, skipped: blockKeys.length })
    assert.deepEqual(await seedCalculators(database), { inserted: 0, skipped: 3 })
    const blocks = await db.select().from(cmsBlocks)
    assert.equal(blocks.length, blockKeys.length + 1)
    const hero = blocks.find((block) => block.key === 'hero.slides')!
    assert.deepEqual(hero.value, ['Editor slide'])
    assert.equal(hero.published, false)
    assert.equal(hero.updatedBy, 'editor')
    const business = blocks.find((block) => block.key === 'businesses.verticals')!
    assert.deepEqual(business.value, VERTICALS)
    assert.equal(business.published, true)
    assert.equal(business.updatedBy, 'seed')
    assert.equal((await db.select().from(cmsRevisions)).length, blockKeys.length)
    const runs = await db.select().from(calculatorRuns)
    assert.equal(runs.length, 4)
    assert.deepEqual(runs.find((run) => run.id === visitor!.id), visitor)
    const edited = runs.find((run) => run.id === original!.id)!
    assert.deepEqual(edited.results, { edited: true })
    assert.deepEqual(edited.createdAt, original!.createdAt)
    assert.ok(runs.filter((run) => run.id !== visitor!.id).every((run) => run.sessionId?.startsWith('seed:example:')))
    assert.equal((await db.select().from(newsItems)).length, 0)
  } finally {
    await client.close()
  }
})

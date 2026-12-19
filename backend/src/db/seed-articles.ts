import { pathToFileURL } from 'node:url'
import { inArray } from 'drizzle-orm'
import type { db as productionDb } from './index.js'
import { newsArticles } from './schema.js'
import { articleInput } from '../articles/policy.js'
import { parseMarkdown } from '../articles/markdown.js'
import type { SeedArticle } from './seed-articles-types.js'

export interface SeedReport {
  dryRun: boolean
  inserted: string[]
  skipped: string[]
  failed: { slug: string; problems: string[] }[]
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/** Everything wrong with one seed article (empty list = valid). Stricter than the admin API. */
export function validateSeedArticle(a: SeedArticle): string[] {
  const problems: string[] = []
  const parsed = articleInput.safeParse({ ...a, published: false })
  if (!parsed.success) problems.push(...parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`))
  if (a.seoTitle.length > 60) problems.push(`seoTitle is ${a.seoTitle.length} characters (max 60)`)
  if (a.seoDescription.length > 160) problems.push(`seoDescription is ${a.seoDescription.length} characters (max 160)`)
  if (words(a.body) < 600) problems.push(`body is only ${words(a.body)} words (min 600)`)
  if (/<[a-z!/]/i.test(a.body)) problems.push('body contains HTML; use the Markdown subset only')
  if (/^#\s/m.test(a.body)) problems.push('body contains an H1; the page supplies it')
  if (!parseMarkdown(a.body).some((b) => b.t === 'h2')) problems.push('body has no H2 headings')
  if (!a.sources.length) problems.push('no sources')
  if (a.sources.some((s) => !s.verifiedOn)) problems.push('every source needs a verifiedOn date')
  if (a.faqs.length < 3) problems.push('fewer than 3 FAQs')
  return problems
}

export function validateSeedSet(items: SeedArticle[]): SeedReport['failed'] {
  const failed: SeedReport['failed'] = []
  const slugs = new Set<string>()
  for (const item of items) {
    const problems = validateSeedArticle(item)
    if (slugs.has(item.slug)) problems.push('duplicate slug in the seed data')
    slugs.add(item.slug)
    if (problems.length) failed.push({ slug: item.slug, problems })
  }
  return failed
}

/**
 * Idempotent: rows are keyed by slug and inserted with ON CONFLICT DO NOTHING, so an article that
 * already exists (including one an editor has changed) is skipped, never updated. All articles are
 * created as drafts. Valid articles are inserted in one transaction; invalid ones are reported.
 */
export async function seedArticleDrafts(database: typeof productionDb, items: SeedArticle[], options: { dryRun?: boolean } = {}): Promise<SeedReport> {
  const dryRun = options.dryRun ?? false
  const failed = validateSeedSet(items)
  const bad = new Set(failed.map((f) => f.slug))
  const valid = items.filter((i) => !bad.has(i.slug))
  const report: SeedReport = { dryRun, inserted: [], skipped: [], failed }
  if (!valid.length) return report
  const existing = new Set((await database.select({ slug: newsArticles.slug }).from(newsArticles)
    .where(inArray(newsArticles.slug, valid.map((v) => v.slug)))).map((r) => r.slug))
  report.skipped = valid.filter((v) => existing.has(v.slug)).map((v) => v.slug)
  const fresh = valid.filter((v) => !existing.has(v.slug))
  if (dryRun || !fresh.length) { report.inserted = fresh.map((f) => f.slug); return report }
  await database.transaction(async (tx) => {
    const rows = await tx.insert(newsArticles).values(fresh.map((a) => ({
      title: a.title, description: a.description, category: a.category, imageUrl: a.imageUrl,
      published: false, publishedAt: null, updatedBy: 'seed:articles',
      slug: a.slug, body: a.body, seoTitle: a.seoTitle, seoDescription: a.seoDescription,
      primaryKeyword: a.primaryKeyword, secondaryKeywords: a.secondaryKeywords, tags: a.tags,
      faqs: a.faqs, sources: a.sources, imageAlt: a.imageAlt, cta: a.cta ?? null, contentKind: a.contentKind,
    }))).onConflictDoNothing({ target: newsArticles.slug }).returning({ slug: newsArticles.slug })
    const done = new Set(rows.map((r) => r.slug))
    report.inserted = fresh.filter((f) => done.has(f.slug)).map((f) => f.slug)
    report.skipped.push(...fresh.filter((f) => !done.has(f.slug)).map((f) => f.slug))
  })
  return report
}

export function formatReport(r: SeedReport) {
  const lines = [`${r.dryRun ? 'DRY RUN (nothing written). ' : ''}Articles: ${r.inserted.length} ${r.dryRun ? 'would be inserted' : 'inserted'} as drafts, ${r.skipped.length} skipped (already exist), ${r.failed.length} failed validation.`]
  for (const s of r.inserted) lines.push(`  + ${s}`)
  for (const s of r.skipped) lines.push(`  = ${s} (exists, left untouched)`)
  for (const f of r.failed) lines.push(`  ! ${f.slug}: ${f.problems.join('; ')}`)
  return lines.join('\n')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  if (args.some((a) => a !== '--dry-run')) {
    console.error('Usage: npm run db:seed:articles -- [--dry-run]')
    process.exit(1)
  }
  const { db, pool } = await import('./index.js')
  const { seedArticles } = await import('./seed-articles-data.js')
  try {
    const report = await seedArticleDrafts(db, seedArticles, { dryRun })
    console.log(formatReport(report))
    if (report.failed.length) process.exitCode = 1
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Unable to seed articles.')
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

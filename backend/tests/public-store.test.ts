import assert from 'node:assert/strict'
import test from 'node:test'
import { PgDialect } from 'drizzle-orm/pg-core'
import type { SQL } from 'drizzle-orm'
import { DEFAULT_PANEL_DATA } from '../../frontend/src/lib/panelJobs.ts'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://unused:unused@127.0.0.1:1/unused'
const { createPublicContentStore } = await import('../src/cms/store.js')

// Fluent SELECT stub: captures query predicates without executing any SQL.
function source(rows: unknown[]) {
  const calls: { fields?: object; where?: SQL; limit?: number } = {}
  const query = {
    from() { return query },
    where(predicate: SQL) { calls.where = predicate; return query },
    orderBy() { return query },
    limit(count: number) { calls.limit = count; return query },
    then(resolve: (value: unknown[]) => unknown) { return Promise.resolve(rows).then(resolve) },
  }
  const db = { select(fields: object) { calls.fields = fields; return query } }
  const store = createPublicContentStore(db as unknown as Parameters<typeof createPublicContentStore>[0])
  return { calls, store, predicate: () => new PgDialect().sqlToQuery(calls.where!) }
}

test('public repositories retain publication filters and only select public fields', async () => {
  const cms = source([{ key: 'site.settings', value: {} }])
  await cms.store.publishedContent()
  assert.deepEqual(Object.keys(cms.calls.fields!).sort(), ['key', 'value'])
  assert.match(cms.predicate().sql, /published.*=.*and.*deleted_at.*is null/i)
  assert.deepEqual(cms.predicate().params, [true])

  const news = source([
    { title: 'Valid', link: 'https://example.test', publishedAt: null, source: null },
    { title: 'Unsafe', link: 'javascript:alert(1)', publishedAt: null, source: null },
  ])
  assert.deepEqual(await news.store.publishedNews('solar'), [{ title: 'Valid', link: 'https://example.test', date: '', source: '' }])
  assert.deepEqual(news.predicate().params, ['solar', true])
  assert.match(news.predicate().sql, /topic.*=.*and.*active.*=/i)
  assert.equal(news.calls.limit, 50)

  const template = { publicId: 'published', name: 'Template', data: DEFAULT_PANEL_DATA }
  const panels = source([template, { publicId: 'invalid', name: 'Invalid', data: {} }])
  assert.deepEqual(await panels.store.publishedPanels(), [template])
  assert.deepEqual(Object.keys(panels.calls.fields!).sort(), ['data', 'name', 'publicId'])
  assert.match(panels.predicate().sql, /published.*=/i)
  assert.deepEqual(panels.predicate().params, [true])
  assert.equal(panels.calls.limit, 100)
  assert.deepEqual(Object.keys(panels.store).sort(), ['media', 'publishedContent', 'publishedNews', 'publishedPanels'])
  assert.deepEqual(Object.keys(panels.store.media), ['read'])
})

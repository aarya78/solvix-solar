import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile, readdir } from 'node:fs/promises'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import express from 'express'
import * as schema from '../src/db/schema.js'
import { newsArticles } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createAdminStore } = await import('../src/admin/store.js')
const { createAdminRouter } = await import('../src/admin/router.js')
const { createArticleStore } = await import('../src/articles/store.js')
const { createArticlesRouter } = await import('../src/articles/router.js')
const { createSiteRouter } = await import('../src/cms/site.js')
const { createSitemapRouter, renderSitemap, isValidSitemap, STATIC_SITEMAP } = await import('../src/cms/sitemap.js')
const { markdownToHtml } = await import('../src/articles/markdown.js')
const { seedArticleDrafts, validateSeedArticle } = await import('../src/db/seed-articles.js')
const { testDatabase } = await import('./database.js')

type SeedArticle = import('../src/db/seed-articles-types.js').SeedArticle
const image = '/assets/solar1.jpg'
const ops = { email: 'news-ops@solvix.test', password: 'Ops-only-password-123' }
const editor = { email: 'news-editor@solvix.test', password: 'Editor-only-password-123' }
const lorem = Array.from({ length: 700 }, (_, i) => `word${i}`).join(' ')
const sample = (slug: string, over: Partial<SeedArticle> = {}): SeedArticle => ({
  slug, title: `Title ${slug}`, description: `Excerpt for ${slug}`, category: 'solar', imageUrl: image,
  body: `Intro paragraph.\n\n## First heading\n\n${lorem}\n\n- one\n- two`,
  seoTitle: `SEO ${slug}`, seoDescription: `Meta description for ${slug}.`, primaryKeyword: 'solar test',
  secondaryKeywords: ['a'], tags: ['t'], faqs: [1, 2, 3].map((n) => ({ question: `Q${n}?`, answer: `A${n}.` })),
  sources: [{ title: 'Official', url: 'https://example.gov.in/page', verifiedOn: '2026-12-19' }],
  imageAlt: 'Rooftop solar panels', contentKind: 'education', ...over,
})

test('migration 0013 is additive: legacy rows survive, rollback removes only the new columns', async () => {
  const client = new PGlite()
  const dir = new URL('../drizzle/', import.meta.url)
  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()
  for (const f of files.filter((n) => n < '0013')) await client.exec(await readFile(new URL(f, dir), 'utf8'))
  await client.exec(`insert into news_articles (title, description, category, image_url, published, published_at) values ('Legacy card', 'Old description', 'solar', '/assets/a.jpg', true, now())`)
  await client.exec(await readFile(new URL('0013_news_article_seo.sql', dir), 'utf8'))
  const after = await client.query<{ title: string; slug: string | null; tags: unknown; content_kind: string }>('select title, slug, tags, content_kind from news_articles')
  assert.equal(after.rows[0]!.title, 'Legacy card')
  assert.equal(after.rows[0]!.slug, null)
  assert.deepEqual(after.rows[0]!.tags, [])
  assert.equal(after.rows[0]!.content_kind, 'education')
  await client.exec(await readFile(new URL('rollback/0013_news_article_seo.down.sql', dir), 'utf8'))
  const cols = await client.query<{ column_name: string }>(`select column_name from information_schema.columns where table_name = 'news_articles'`)
  const names = cols.rows.map((c) => c.column_name)
  assert.ok(!names.includes('slug') && !names.includes('body') && !names.includes('faqs'))
  assert.ok(names.includes('title') && names.includes('image_url'))
  assert.equal((await client.query('select title from news_articles')).rows.length, 1)
  await client.exec(await readFile(new URL('0013_news_article_seo.sql', dir), 'utf8')) // re-apply after rollback
})

test('markdown renderer: only a safe subset, never raw HTML or unsafe links', () => {
  const html = markdownToHtml([
    '# Heading <script>alert(1)</script>', '', '<img src=x onerror=alert(1)>', '',
    '[bad](javascript:alert(1)) [data](data:text/html,x) [proto](//evil.test) [ok](https://example.org/a?b=1&c=2) [path](/contact)', '',
    '**bold** and *em* and "quotes" & <b>tags</b>',
  ].join('\n'))
  assert.equal(/<(script|img|b)[\s>]|href="(javascript|data|\/\/)/i.test(html), false, html)
  assert.match(html, /<h2 id="heading-script-alert-1-script">Heading &lt;script&gt;/)
  assert.match(html, /<a href="https:\/\/example.org\/a\?b=1&amp;c=2" rel="noopener noreferrer">ok<\/a>/)
  assert.match(html, /<a href="\/contact">path<\/a>/)
  assert.match(html, /&lt;b&gt;tags&lt;\/b&gt;/)
})

test('seed validation rejects incomplete or oversized articles', () => {
  assert.deepEqual(validateSeedArticle(sample('good-article')), [])
  const problems = validateSeedArticle(sample('bad-article', { seoTitle: 'x'.repeat(61), body: 'short', sources: [], faqs: [] }))
  assert.ok(problems.some((p) => /seoTitle/.test(p)) && problems.some((p) => /words/.test(p)) && problems.some((p) => /sources/.test(p)) && problems.some((p) => /FAQ/.test(p)))
})

test('news articles: drafts, publishing, slugs, admin rules, head metadata, indexing and sitemap', async (t) => {
  const { db, client } = await testDatabase()
  const admin = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const articles = createArticleStore(db as unknown as Parameters<typeof createArticleStore>[0])
  const shell = '<!doctype html><html lang="en"><head><title>x</title></head><body><div id="root"></div><script type="module" src="/assets/i.js"></script></body></html>'
  const app = express().use(express.json())
    .use('/api/articles', createArticlesRouter(articles))
    .use('/api/admin', createAdminRouter(admin, undefined, undefined, undefined, articles))
    .use('/api/site', createSiteRouter({ publishedContent: async () => [] }, async () => shell, articles))
    .use('/api/sitemap.xml', createSitemapRouter(() => articles.publishedForSitemap(), () => undefined))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  const call = (path: string, o: { method?: string; body?: unknown; cookie?: string; csrf?: string } = {}) => fetch(base + path, {
    method: o.method ?? (o.body === undefined ? 'GET' : 'POST'),
    headers: { 'Content-Type': 'application/json', Cookie: o.cookie ?? '', 'X-CSRF-Token': o.csrf ?? '' },
    ...(o.body === undefined ? {} : { body: JSON.stringify(o.body) }),
  })
  const signIn = async (u: { email: string; password: string }) => {
    const r = await call('/api/admin/login', { body: u })
    return { cookie: r.headers.getSetCookie()[0]!.split(';')[0]!, csrf: ((await r.json()) as { csrfToken: string }).csrfToken }
  }
  await admin.createUser({ ...ops, displayName: 'Ops', role: 'admin' })
  await admin.createUser({ ...editor, displayName: 'Editor', role: 'editor' })
  const s = await signIn(ops)
  const adminCall = (path: string, o: Parameters<typeof call>[1] = {}) => call(path, { cookie: s.cookie, csrf: s.csrf, ...o })
  t.after(async () => { server.close(); await client.close() })

  const draft = (slug: string, extra: Record<string, unknown> = {}) => ({
    title: `Article ${slug}`, description: 'Excerpt', category: 'solar', imageUrl: image, published: false, slug,
    body: '## Section\n\nBody text with a [link](/contact).', seoTitle: `SEO title ${slug}`, seoDescription: 'Meta description.',
    imageAlt: 'Alt text', faqs: [{ question: 'Why?', answer: 'Because.' }], sources: [{ title: 'Gov', url: 'https://example.gov.in/x', verifiedOn: '2026-12-19' }],
    tags: ['solar'], secondaryKeywords: ['rooftop'], primaryKeyword: 'rooftop solar', ...extra,
  })

  await t.test('legacy card articles keep working without a slug', async () => {
    await db.insert(newsArticles).values({ title: 'Legacy', description: 'Card', category: 'wind', imageUrl: 'https://img.example.test/w.jpg', sourceUrl: 'https://news.example.test/a', published: true, publishedAt: new Date() })
    const list = await (await call('/api/articles')).json() as { items: { title: string; slug: string | null; sourceUrl: string }[] }
    assert.equal(list.items[0]!.title, 'Legacy')
    assert.equal(list.items[0]!.slug, null)
    assert.equal((await call('/api/articles/legacy')).status, 404)
  })

  await t.test('admin authorization is enforced for create', async () => {
    assert.equal((await call('/api/admin/articles', { body: draft('unauth-attempt') })).status, 401)
  })

  await t.test('drafts are not public anywhere; unknown slugs are real 404s', async () => {
    const created = await adminCall('/api/admin/articles', { body: draft('first-draft') })
    assert.equal(created.status, 201)
    assert.equal((await call('/api/articles/first-draft')).status, 404)
    assert.equal((await call('/api/site?path=/news/first-draft')).status, 404)
    assert.equal((await call('/api/site?path=/news/does-not-exist')).status, 404)
    assert.equal((await call('/api/articles/NOT_A_SLUG!!')).status, 404)
    assert.equal(((await (await call('/api/articles')).json()) as { items: unknown[] }).items.length, 1)
    assert.equal(renderSitemap(await articles.publishedForSitemap()).includes('first-draft'), false)
  })

  await t.test('duplicate slugs are rejected on create and edit with a clear message', async () => {
    assert.equal((await adminCall('/api/admin/articles', { body: draft('first-draft') })).status, 409)
    const other = await (await adminCall('/api/admin/articles', { body: draft('second-draft') })).json() as { id: string }
    const clash = await adminCall(`/api/admin/articles/${other.id}`, { method: 'PATCH', body: { slug: 'first-draft' } })
    assert.equal(clash.status, 409)
    assert.match(((await clash.json()) as { error: string }).error, /slug is already used/)
    assert.equal((await adminCall('/api/admin/articles', { body: draft('Bad Slug') })).status, 400)
  })

  await t.test('a slugged article cannot be published without body, alt text and SEO fields', async () => {
    const r = await adminCall('/api/admin/articles', { body: draft('incomplete', { published: true, imageAlt: '' }) })
    assert.equal(r.status, 400)
    assert.match(((await r.json()) as { error: string }).error, /alt text/)
  })

  await t.test('publishing exposes the article: API, crawler HTML, head tags, structured data', async () => {
    const list = await (await adminCall('/api/admin/articles')).json() as { items: { id: string; slug: string }[] }
    const id = list.items.find((i) => i.slug === 'first-draft')!.id
    assert.equal((await adminCall(`/api/admin/articles/${id}`, { method: 'PATCH', body: { published: true } })).status, 200)
    const api = await (await call('/api/articles/first-draft')).json() as { article: { title: string; body: string; modifiedAt: string; publishedAt: string; updatedBy?: unknown }; related: unknown[] }
    assert.equal(api.article.title, 'Article first-draft')
    assert.ok(api.article.modifiedAt && api.article.publishedAt)
    assert.equal('updatedBy' in api.article, false, 'no internal fields in the public payload')
    const page = await call('/api/site?path=/news/first-draft')
    assert.equal(page.status, 200)
    const html = await page.text()
    assert.match(html, /<title>SEO title first-draft<\/title>/)
    assert.match(html, /name="robots" content="index,follow"/)
    assert.match(html, /rel="canonical" href="https:\/\/solvixgroup.in\/news\/first-draft"/)
    assert.match(html, /property="og:type" content="article"/)
    assert.match(html, /<h1>Article first-draft<\/h1>/)
    assert.match(html, /<h2 id="section">Section<\/h2>/)
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!))
    assert.ok(ld.some((n) => n['@type'] === 'BlogPosting' && n.mainEntityOfPage['@id'] === 'https://solvixgroup.in/news/first-draft' && n.datePublished && n.dateModified))
    const crumbs = ld.find((n) => n['@type'] === 'BreadcrumbList')
    assert.deepEqual(crumbs.itemListElement.map((i: { position: number }) => i.position), [1, 2, 3])
  })

  await t.test('links to sibling articles that are not published are not rendered as links', async () => {
    const list = await (await adminCall('/api/admin/articles')).json() as { items: { id: string; slug: string }[] }
    const id = list.items.find((i) => i.slug === 'first-draft')!.id
    await adminCall(`/api/admin/articles/${id}`, { method: 'PATCH', body: { body: 'See [the sibling](/news/second-draft) and [contact us](/contact).' } })
    const api = await (await call('/api/articles/first-draft')).json() as { article: { body: string } }
    assert.equal(api.article.body, 'See the sibling and [contact us](/contact).')
    const html = await (await call('/api/site?path=/news/first-draft')).text()
    assert.equal(html.includes('/news/second-draft'), false)
    assert.ok(html.includes('href="/contact"'))
  })

  await t.test('/news stays noindex with no full articles and becomes indexable once one is published', async () => {
    // A legacy card alone must not make /news indexable.
    const before = await articles.publishedForSitemap()
    assert.equal(before.length, 1)
    const html = await (await call('/api/site?path=/news')).text()
    assert.match(html, /name="robots" content="index,follow"/)
  })

  await t.test('sitemap includes the published article and /news, never drafts or duplicates', async () => {
    const res = await call('/api/sitemap.xml')
    assert.equal(res.status, 200)
    assert.match(res.headers.get('content-type') ?? '', /^application\/xml/)
    const xml = await res.text()
    assert.ok(isValidSitemap(xml))
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!)
    assert.ok(locs.includes('https://solvixgroup.in/news/first-draft') && locs.includes('https://solvixgroup.in/news'))
    assert.equal(new Set(locs).size, locs.length)
    assert.equal(locs.some((l) => /second-draft|incomplete/.test(l)), false)
    assert.match(xml, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/)
  })

  await t.test('unpublishing removes the article from the API, head and sitemap', async () => {
    const list = await (await adminCall('/api/admin/articles')).json() as { items: { id: string; slug: string }[] }
    const id = list.items.find((i) => i.slug === 'first-draft')!.id
    await adminCall(`/api/admin/articles/${id}`, { method: 'PATCH', body: { published: false } })
    assert.equal((await call('/api/articles/first-draft')).status, 404)
    assert.equal((await call('/api/site?path=/news/first-draft')).status, 404)
    const noindex = await (await call('/api/site?path=/news')).text()
    assert.match(noindex, /name="robots" content="noindex,follow"/)
    assert.equal((await (await call('/api/sitemap.xml')).text()).includes('/news'), false)
  })

  await t.test('seed script: dry run writes nothing, second run skips, edited articles are untouched, all drafts', async () => {
    const items = [sample('seed-one'), sample('seed-two')]
    const dry = await seedArticleDrafts(db as unknown as Parameters<typeof seedArticleDrafts>[0], items, { dryRun: true })
    assert.deepEqual([dry.inserted.length, dry.skipped.length, dry.failed.length], [2, 0, 0])
    assert.equal((await db.select().from(newsArticles)).filter((r) => r.slug?.startsWith('seed-')).length, 0)
    const first = await seedArticleDrafts(db as unknown as Parameters<typeof seedArticleDrafts>[0], items)
    assert.deepEqual(first.inserted, ['seed-one', 'seed-two'])
    const rows = (await db.select().from(newsArticles)).filter((r) => r.slug?.startsWith('seed-'))
    assert.ok(rows.every((r) => r.published === false && r.publishedAt === null))
    const one = rows.find((r) => r.slug === 'seed-one')!
    await admin.audit('x', 'noop', 'noop', {}).catch(() => undefined)
    await articles.update(one.id, { title: 'Edited by a human' }, 'editor@test')
    const again = await seedArticleDrafts(db as unknown as Parameters<typeof seedArticleDrafts>[0], [sample('seed-one', { title: 'Seed overwrite attempt' }), sample('seed-three')])
    assert.deepEqual([again.inserted, again.skipped], [['seed-three'], ['seed-one']])
    const edited = (await db.select().from(newsArticles)).find((r) => r.slug === 'seed-one')!
    assert.equal(edited.title, 'Edited by a human')
    const bad = await seedArticleDrafts(db as unknown as Parameters<typeof seedArticleDrafts>[0], [sample('seed-bad', { body: 'tiny' })])
    assert.equal(bad.failed.length, 1)
    assert.equal(bad.inserted.length, 0)
  })

  void schema
})

test('sitemap router: serves the last good copy when generation fails, 503 text when there is none, never HTML', async (t) => {
  let fail = false
  const router = createSitemapRouter(async () => { if (fail) throw new Error('db down'); return [{ slug: 'a-post', modifiedAt: new Date('2026-12-19T00:00:00Z') }] }, () => undefined)
  const server = express().use('/s', router).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.close() })
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/s`
  const good = await fetch(url)
  assert.equal(good.headers.get('x-sitemap-source'), 'fresh')
  const goodXml = await good.text()
  fail = true
  const stale = await fetch(url)
  assert.equal(stale.status, 200)
  assert.equal(stale.headers.get('x-sitemap-source'), 'stale')
  assert.equal(await stale.text(), goodXml)
  const cold = express().use('/s', createSitemapRouter(async () => { throw new Error('db down') }, () => undefined)).listen(0, '127.0.0.1')
  await once(cold, 'listening')
  t.after(() => { cold.close() })
  const r = await fetch(`http://127.0.0.1:${(cold.address() as AddressInfo).port}/s`)
  assert.equal(r.status, 503)
  assert.match(r.headers.get('content-type') ?? '', /text\/plain/)
  assert.equal(r.headers.get('retry-after'), '300')
})

test('static sitemap file matches the generator and the Vercel function never serves empty or HTML sitemaps', async () => {
  const file = await readFile(new URL('../../frontend/public/sitemap-static.xml', import.meta.url), 'utf8')
  assert.equal(file.replace(/\r\n/g, '\n'), renderSitemap([]))
  assert.equal(STATIC_SITEMAP.some((p) => p.path === '/news'), false)
  const fn = await import('../../frontend/api/sitemap.js') as { resolveSitemap: (f: typeof fetch) => Promise<{ xml: string; source: string } | null>; resetForTests: () => void }
  const withArticle = renderSitemap([{ slug: 'x-post', modifiedAt: new Date('2026-12-19') }])
  const respond = (body: string, ok = true) => ({ ok, text: async () => body }) as unknown as Response
  fn.resetForTests()
  // cold start, API 502, static file available -> static fallback
  const down = (async (url: string) => (String(url).includes('onrender') ? respond('<html>Bad Gateway</html>', false) : respond(file))) as unknown as typeof fetch
  assert.equal((await fn.resolveSitemap(down))!.source, 'static-fallback')
  // API healthy -> API copy, remembered
  const up = (async () => respond(withArticle)) as unknown as typeof fetch
  assert.equal((await fn.resolveSitemap(up))!.source, 'api')
  // API now returns HTML / empty / network error -> last good copy, never the junk
  const junk = (async () => respond('<html>oops</html>')) as unknown as typeof fetch
  const thrown = (async () => { throw new Error('network') }) as unknown as typeof fetch
  for (const f of [junk, thrown, (async () => respond('', true)) as unknown as typeof fetch]) {
    const r = await fn.resolveSitemap(f)
    assert.equal(r!.source, 'function-memory')
    assert.equal(r!.xml, withArticle)
  }
  // nothing anywhere -> null (handler answers 503 plain text)
  fn.resetForTests()
  assert.equal(await fn.resolveSitemap(thrown), null)
})

test('sitemap function: timeout, invalid XML, cold start and the HTTP response it sends', async () => {
  const fn = await import('../../frontend/api/sitemap.js') as {
    default: (req: unknown, res: unknown, f: typeof fetch) => Promise<void>
    resolveSitemap: (f: typeof fetch, o?: { apiMs?: number; staticMs?: number }) => Promise<{ xml: string; source: string } | null>
    resetForTests: () => void
  }
  const staticXml = renderSitemap([])
  const live = renderSitemap([{ slug: 'live-post', modifiedAt: new Date('2026-12-19') }])
  const ok = (body: string) => ({ ok: true, text: async () => body }) as unknown as Response
  const hang = ((_url: string, init: { signal: AbortSignal }) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))))) as unknown as typeof fetch
  const byUrl = (api: () => Promise<Response>) => (async (url: string) => (String(url).includes('onrender') ? api() : ok(staticXml))) as unknown as typeof fetch

  fn.resetForTests()
  // API timeout on a cold instance: static fallback within the timeout window, not a hang
  const started = Date.now()
  const timedOut = await fn.resolveSitemap(((url: string, init: { signal: AbortSignal }) => (String(url).includes('onrender') ? (hang as unknown as (u: string, i: unknown) => Promise<Response>)(url, init) : Promise.resolve(ok(staticXml)))) as unknown as typeof fetch, { apiMs: 50 })
  assert.equal(timedOut!.source, 'static-fallback')
  assert.ok(Date.now() - started < 2000)
  // invalid XML shapes are never served (HTML, truncated, wrong root, empty urlset, injected script)
  for (const bad of ['<html><body>Bad Gateway</body></html>', live.slice(0, 120), '<?xml version="1.0" encoding="UTF-8"?><feed/>', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>', live.replace('<url>', '<script/><url>')]) {
    fn.resetForTests()
    const r = await fn.resolveSitemap(byUrl(async () => ok(bad)))
    assert.equal(r!.source, 'static-fallback', bad.slice(0, 30))
    assert.equal(r!.xml, staticXml)
  }
  // handler: healthy -> 200 application/xml with edge caching; failure everywhere -> 503 plain text, never HTML
  const send = async (f: typeof fetch) => {
    const headers: Record<string, string> = {}
    const res = { code: 0, body: '', status(c: number) { this.code = c; return this }, setHeader(k: string, v: string) { headers[k.toLowerCase()] = v; return this }, end(b: string) { this.body = b } }
    await fn.default({}, res, f)
    return { res, headers }
  }
  fn.resetForTests()
  const healthy = await send(byUrl(async () => ok(live)))
  assert.equal(healthy.res.code, 200)
  assert.match(healthy.headers['content-type']!, /^application\/xml/)
  assert.match(healthy.headers['cache-control']!, /s-maxage=900.*stale-while-revalidate/)
  assert.equal(healthy.headers['x-sitemap-source'], 'api')
  fn.resetForTests()
  const degraded = await send(byUrl(async () => { throw new Error('502') }))
  assert.equal(degraded.headers['x-sitemap-source'], 'static-fallback')
  assert.match(degraded.headers['cache-control']!, /s-maxage=60$/)
  fn.resetForTests()
  const nothing = await send((async () => { throw new Error('offline') }) as unknown as typeof fetch)
  assert.equal(nothing.res.code, 503)
  assert.match(nothing.headers['content-type']!, /^text\/plain/)
  assert.equal(nothing.headers['retry-after'], '300')
  assert.equal(/<html|<urlset/i.test(nothing.res.body), false)
})

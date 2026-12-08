import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { newsArticles } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createAdminStore } = await import('../src/admin/store.js')
const { createAdminRouter } = await import('../src/admin/router.js')
const { createArticleStore } = await import('../src/articles/store.js')
const { createArticlesRouter } = await import('../src/articles/router.js')
const { testDatabase } = await import('./database.js')

const ops = { email: 'articles-ops@solvix.test', password: 'Ops-only-password-123' }
const editor = { email: 'articles-editor@solvix.test', password: 'Editor-only-password-123' }
const image = 'https://images.example.test/solar.jpg'

test('recent updates: public visibility, per-category recents, admin create and edit', async (t) => {
  const { db, client } = await testDatabase()
  const admin = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const articles = createArticleStore(db as unknown as Parameters<typeof createArticleStore>[0])
  const app = express().use(express.json())
    .use('/api/articles', createArticlesRouter(articles))
    .use('/api/admin', createAdminRouter(admin, undefined, undefined, undefined, articles))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

  const call = (path: string, options: { method?: string; body?: unknown; cookie?: string; csrf?: string } = {}) => fetch(base + path, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers: { 'Content-Type': 'application/json', Cookie: options.cookie ?? '', 'X-CSRF-Token': options.csrf ?? '' },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const signIn = async (user: { email: string; password: string }) => {
    const response = await call('/api/admin/login', { body: user })
    const body = await response.json() as { csrfToken: string }
    return { cookie: response.headers.getSetCookie()[0]!.split(';')[0]!, csrf: body.csrfToken }
  }
  const seed = async (title: string, category: string, publishedAt: Date | null, published = true) => {
    await db.insert(newsArticles).values({ title, description: `About ${title}`, category, imageUrl: image, published, publishedAt })
  }

  await admin.createUser({ ...ops, displayName: 'Ops', role: 'admin' })
  await admin.createUser({ ...editor, displayName: 'Editor', role: 'editor' })
  const opsSession = await signIn(ops)
  const editorSession = await signIn(editor)
  const adminCall = (path: string, options: Parameters<typeof call>[1] = {}) => call(path, { cookie: opsSession.cookie, csrf: opsSession.csrf, ...options })

  try {
    await t.test('the public sees only published articles, newest first', async () => {
      await seed('Solar oldest', 'solar', new Date('2026-11-01T00:00:00Z'))
      await seed('Solar newest', 'solar', new Date('2026-12-01T00:00:00Z'))
      await seed('Solar draft', 'solar', null, false)
      const body = await (await call('/api/articles')).json() as { items: { title: string; imageUrl: string }[]; total: number }
      assert.equal(body.total, 2)
      assert.deepEqual(body.items.map((item) => item.title), ['Solar newest', 'Solar oldest'])
      assert.equal(body.items[0]!.imageUrl, image)
      assert.equal('published' in body.items[0]!, false)
    })

    await t.test('the home page gets the newest few per category, drafts excluded', async () => {
      await seed('Solar third', 'solar', new Date('2026-10-01T00:00:00Z'))
      await seed('Wind latest', 'wind', new Date('2026-12-02T00:00:00Z'))
      const body = await (await call('/api/articles/recent?perCategory=2')).json() as { categories: Record<string, { title: string }[]> }
      assert.deepEqual(body.categories.solar!.map((item) => item.title), ['Solar newest', 'Solar oldest'])
      assert.deepEqual(body.categories.wind!.map((item) => item.title), ['Wind latest'])
      assert.deepEqual(body.categories.bess, [])
    })

    await t.test('the list filters by category and pages', async () => {
      const solar = await (await call('/api/articles?category=solar&pageSize=2&page=2')).json() as { items: { title: string }[]; total: number }
      assert.equal(solar.total, 3)
      assert.deepEqual(solar.items.map((item) => item.title), ['Solar third'])
      assert.equal((await call('/api/articles?category=unknown')).status, 400)
    })

    await t.test('admins and editors can write; anonymous visitors cannot', async () => {
      assert.equal((await call('/api/admin/articles', { body: { title: 'x', description: 'y', category: 'solar', imageUrl: image, published: false } })).status, 401)
      const created = await call('/api/admin/articles', {
        method: 'POST',
        body: { title: 'Editor story', description: 'Written by an editor', category: 'lighting', imageUrl: image, published: false },
        cookie: editorSession.cookie,
        csrf: editorSession.csrf,
      })
      assert.equal(created.status, 201)
    })

    await t.test('validation refuses bad images, links, categories and empty edits', async () => {
      const base = { title: 'Story', description: 'Text', category: 'solar', imageUrl: image, published: true }
      assert.equal((await adminCall('/api/admin/articles', { method: 'POST', body: { ...base, imageUrl: 'javascript:alert(1)' } })).status, 400)
      assert.equal((await adminCall('/api/admin/articles', { method: 'POST', body: { ...base, sourceUrl: 'not a link' } })).status, 400)
      assert.equal((await adminCall('/api/admin/articles', { method: 'POST', body: { ...base, category: 'politics' } })).status, 400)
      assert.equal((await adminCall('/api/admin/articles', { method: 'POST', body: { ...base, title: '   ' } })).status, 400)
      const [row] = await db.select().from(newsArticles).limit(1)
      assert.equal((await adminCall(`/api/admin/articles/${row!.id}`, { method: 'PATCH', body: {} })).status, 400)
    })

    await t.test('publishing stamps the time, unpublishing clears it, and edits are audited', async () => {
      const created = await adminCall('/api/admin/articles', {
        method: 'POST',
        body: { title: 'Draft then live', description: 'Starts as draft', category: 'electrical', imageUrl: image, sourceUrl: 'https://news.example.test/a', published: false },
      })
      const row = await created.json() as { id: string; publishedAt: string | null; sourceUrl: string }
      assert.equal(row.publishedAt, null)
      const live = await (await adminCall(`/api/admin/articles/${row.id}`, { method: 'PATCH', body: { published: true } })).json() as { publishedAt: string | null }
      assert.ok(live.publishedAt)
      const publicList = await (await call('/api/articles?category=electrical')).json() as { items: { title: string }[] }
      assert.deepEqual(publicList.items.map((item) => item.title), ['Draft then live'])
      const hidden = await (await adminCall(`/api/admin/articles/${row.id}`, { method: 'PATCH', body: { published: false, sourceUrl: '' } })).json() as { publishedAt: string | null; sourceUrl: string | null }
      assert.equal(hidden.publishedAt, null)
      assert.equal(hidden.sourceUrl, null)
      const audit = await (await adminCall('/api/admin/audit?q=article')).json() as { items: { action: string }[] }
      assert.ok(audit.items.some((item) => item.action === 'article.update'))
    })

    await t.test('admins can see drafts in the list; the public cannot', async () => {
      const drafts = await (await adminCall('/api/admin/articles?status=draft')).json() as { items: { published: boolean }[] }
      assert.ok(drafts.items.length >= 1)
      assert.ok(drafts.items.every((item) => !item.published))
      assert.equal((await call('/api/admin/articles?status=bogus', { cookie: opsSession.cookie, csrf: opsSession.csrf })).status, 400)
    })
  } finally {
    server.close()
    await client.close()
  }
})

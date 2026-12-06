import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { eq } from 'drizzle-orm'
import { cmsBlocks, customerAccounts, serviceRequests } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createAdminStore } = await import('../src/admin/store.js')
const { createAdminRouter } = await import('../src/admin/router.js')
const { contentDefaults } = await import('../src/cms/catalog.js')
const { testDatabase } = await import('./database.js')

const admin = { email: 'admin@solvix.test', password: 'Admin-only-password-123', displayName: 'Admin' }
const editor = { email: 'editor@solvix.test', password: 'Editor-only-password-123', displayName: 'Editor' }
const credentials = (user: { email: string; password: string }) => ({ email: user.email, password: user.password })

test('admin panel: sign-in, role separation, CSRF, audit, exports and content publishing', async (t) => {
  const { db, client } = await testDatabase()
  const store = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const app = express().use(express.json()).use('/api/admin', createAdminRouter(store))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`
  let cookie = ''
  let csrf = ''

  const send = (path: string, options: { method?: string; body?: unknown; headers?: Record<string, string>; cookie?: string; csrf?: string } = {}) => fetch(`${base}${path}`, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers: {
      'Content-Type': 'application/json',
      Cookie: options.cookie ?? cookie,
      'X-CSRF-Token': options.csrf ?? csrf,
      ...options.headers,
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const signIn = async (user: { email: string; password: string }) => {
    const response = await send('/login', { body: credentials(user), cookie: '', csrf: '' })
    assert.equal(response.status, 200)
    const body = await response.json() as { csrfToken: string }
    return { cookie: response.headers.getSetCookie()[0]!.split(';')[0]!, csrf: body.csrfToken }
  }
  const firstServiceId = async () => (await db.select({ id: serviceRequests.id }).from(serviceRequests).limit(1))[0]!.id

  try {
    await store.createUser({ ...admin, role: 'admin' })
    await store.createUser({ ...editor, role: 'editor' })

    await t.test('unauthenticated requests are refused and bad sign-ins reveal nothing', async () => {
      assert.equal((await send('/submissions/service', { cookie: '' })).status, 401)
      assert.equal((await send('/login', { body: { email: admin.email, password: 'wrong-password-1234' }, cookie: '', csrf: '' })).status, 401)
      assert.equal((await send('/login', { body: { email: 'nobody@solvix.test', password: 'wrong-password-1234' }, cookie: '', csrf: '' })).status, 401)
      assert.equal((await send('/login', { body: credentials(admin), headers: { Origin: 'https://evil.example' }, cookie: '', csrf: '' })).status, 403)
      assert.equal((await send('/login', { body: credentials(admin), headers: { 'Content-Type': 'text/plain' }, cookie: '', csrf: '' })).status, 415)
    })

    await t.test('sign-in sets an HttpOnly, SameSite=Strict cookie and never returns secrets', async () => {
      const login = await send('/login', { body: credentials(admin), cookie: '', csrf: '' })
      const cookieHeader = login.headers.getSetCookie().join(';')
      assert.match(cookieHeader, /HttpOnly/)
      assert.match(cookieHeader, /SameSite=Strict/)
      const body = await login.json() as { user: { role: string } }
      assert.equal(body.user.role, 'admin')
      assert.equal(JSON.stringify(body).includes('scrypt'), false)
      const session = await signIn(admin)
      cookie = session.cookie
      csrf = session.csrf
      assert.equal((await send('/session')).status, 200)
    })

    await t.test('admin sees personal data in submission lists and can search it', async () => {
      const response = await send('/submissions/service?q=Aarav')
      assert.equal(response.status, 200)
      const body = await response.json() as { items: Record<string, unknown>[]; total: number }
      assert.equal(body.total, 1)
      assert.equal(body.items[0]!.name, 'Aarav Mehta')
      assert.equal(body.items[0]!.phone, '+91 98765 43210')
    })

    await t.test('editor sees no personal data, cannot search it, and cannot reach admin-only endpoints', async () => {
      const session = await signIn(editor)
      const list = await (await send('/submissions/service?pageSize=5', { cookie: session.cookie, csrf: session.csrf })).json() as { items: Record<string, unknown>[]; pageSize: number; total: number }
      assert.equal(list.pageSize, 5)
      assert.equal(list.items.length, 5)
      assert.equal(list.total, 23)
      for (const field of ['name', 'phone', 'address', 'message', 'details', 'userAgent']) {
        assert.equal(field in list.items[0]!, false, field)
      }
      const byName = await (await send('/submissions/service?q=Aarav', { cookie: session.cookie, csrf: session.csrf })).json() as { total: number }
      assert.equal(byName.total, 0)
      const byRef = await (await send('/submissions/service?q=SVX-TEST-001', { cookie: session.cookie, csrf: session.csrf })).json() as { total: number }
      assert.equal(byRef.total, 1)
      assert.equal((await send('/customers?q=anyone', { cookie: session.cookie, csrf: session.csrf })).status, 403)
      assert.equal((await send('/users', { cookie: session.cookie, csrf: session.csrf })).status, 403)
      assert.equal((await send('/audit', { cookie: session.cookie, csrf: session.csrf })).status, 403)
      assert.equal((await send('/exports/service.csv', { cookie: session.cookie, csrf: session.csrf })).status, 403)
      assert.equal((await send('/customers/00000000-0000-4000-8000-000000000000', { method: 'PATCH', body: { credits: 1 }, cookie: session.cookie, csrf: session.csrf })).status, 403)
    })

    await t.test('writes need the session CSRF token, JSON and an allowed origin', async () => {
      const id = await firstServiceId()
      assert.equal((await send(`/submissions/service/${id}`, { method: 'PATCH', body: { status: 'contacted' }, csrf: 'bad' })).status, 403)
      assert.equal((await send(`/submissions/service/${id}`, { method: 'PATCH', body: { status: 'contacted' }, headers: { Origin: 'https://evil.example' } })).status, 403)
      assert.equal((await send(`/submissions/service/${id}`, { method: 'PATCH', body: { status: 'contacted' }, headers: { 'Content-Type': 'text/plain' } })).status, 415)
      assert.equal((await send(`/submissions/service/${id}`, { method: 'PATCH', body: { status: 'exploded' } })).status, 400)
    })

    await t.test('status changes are applied and audited without personal values', async () => {
      const id = await firstServiceId()
      const response = await send(`/submissions/service/${id}`, { method: 'PATCH', body: { status: 'scheduled' } })
      assert.equal(response.status, 200)
      const audit = await (await send('/audit?q=submission.status')).json() as { items: { action: string; data: Record<string, unknown> }[] }
      const event = audit.items.find((item) => item.action === 'submission.status')!
      assert.deepEqual(event.data, { from: 'new', to: 'scheduled' })
      assert.equal(JSON.stringify(event).includes('Aarav'), false)
    })

    await t.test('customer account changes are admin-only, validated and audited', async () => {
      const [customer] = await db.insert(customerAccounts).values({ email: 'cust@example.test', displayName: 'Cust Name', credits: 20 }).returning({ id: customerAccounts.id })
      const id = customer!.id
      assert.equal((await send(`/customers/${id}`, { method: 'PATCH', body: { credits: -1 } })).status, 400)
      assert.equal((await send(`/customers/${id}`, { method: 'PATCH', body: {} })).status, 400)
      const response = await send(`/customers/${id}`, { method: 'PATCH', body: { credits: 50 } })
      assert.equal(response.status, 200)
      assert.equal((await response.json() as { credits: number }).credits, 50)
      const listed = await (await send('/customers?q=cust@')).json() as { items: { email: string; passwordHash?: string }[] }
      assert.equal(listed.items[0]!.email, 'cust@example.test')
      assert.equal('passwordHash' in listed.items[0]!, false)
      const audit = await (await send('/audit?q=customer.update')).json() as { items: { data: { after: unknown } }[] }
      assert.deepEqual(audit.items[0]!.data.after, { credits: 50, trialEndsAt: null })
    })

    await t.test('exports are admin-only, audited and neutralise spreadsheet formulas', async () => {
      await db.insert(serviceRequests).values({ ref: 'SVX-EVIL-1', service: 'solar', name: '=HYPERLINK("http://x.test")', phone: '+91 98765 00000' })
      const response = await send('/exports/service.csv?q=SVX-EVIL')
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-type') ?? '', /text\/csv/)
      assert.match(response.headers.get('content-disposition') ?? '', /attachment; filename="service.csv"/)
      const csvText = await response.text()
      assert.match(csvText, /,ref,/)
      assert.match(csvText, /'=HYPERLINK/)
      assert.equal(csvText.includes(',=HYPERLINK'), false)
      assert.equal((await send('/exports/unknown.csv')).status, 404)
      const audit = await (await send('/audit?q=export')).json() as { items: { data: { rows: number } }[] }
      assert.ok(audit.items.some((item) => item.data.rows === 1))
    })

    await t.test('content blocks validate strictly and publish only when asked', async () => {
      const key = 'site.settings'
      const invalid = await send(`/cms-blocks/${key}`, { method: 'PUT', body: { value: { bogus: true }, publish: true } })
      assert.equal(invalid.status, 400)
      const draft = await send(`/cms-blocks/${key}`, { method: 'PUT', body: { value: contentDefaults[key], publish: false } })
      assert.equal(draft.status, 200)
      const [draftRow] = await db.select().from(cmsBlocks).where(eq(cmsBlocks.key, key))
      assert.equal(draftRow!.published, false)
      assert.equal(draftRow!.publishedValue, null)
      const published = await send(`/cms-blocks/${key}`, { method: 'PUT', body: { value: contentDefaults[key], publish: true } })
      assert.equal(published.status, 200)
      const [publishedRow] = await db.select().from(cmsBlocks).where(eq(cmsBlocks.key, key))
      assert.equal(publishedRow!.published, true)
      assert.deepEqual(publishedRow!.publishedValue, contentDefaults[key])
      assert.equal((await send('/cms-blocks/panel.settings')).status, 404)
      assert.equal((await send('/cms-blocks/unknown.block', { method: 'PUT', body: { value: {}, publish: true } })).status, 404)
    })

    await t.test('admins manage users: deactivation ends sessions and self-lockout is refused', async () => {
      const editorSession = await signIn(editor)
      const list = await (await send('/users?q=editor')).json() as { items: { id: string; email: string }[] }
      const target = list.items.find((item) => item.email === editor.email)!
      assert.equal((await send(`/users/${target.id}`, { method: 'PATCH', body: { active: false } })).status, 200)
      assert.equal((await send('/session', { cookie: editorSession.cookie, csrf: editorSession.csrf })).status, 401)
      assert.equal((await send('/login', { body: credentials(editor), cookie: '', csrf: '' })).status, 401)
      const self = (await (await send('/session')).json() as { user: { id: string } }).user.id
      assert.equal((await send(`/users/${self}`, { method: 'PATCH', body: { active: false } })).status, 409)
      assert.equal((await send(`/users/${self}`, { method: 'PATCH', body: { role: 'editor' } })).status, 409)
      const created = await send('/users', { body: { email: 'new@solvix.test', displayName: 'New', role: 'editor', password: 'Another-password-123' } })
      assert.equal(created.status, 201)
      assert.equal(JSON.stringify(await created.json()).includes('passwordHash'), false)
      assert.equal((await send('/users', { body: { email: 'new@solvix.test', displayName: 'New', role: 'editor', password: 'Another-password-123' } })).status, 409)
    })

    await t.test('summary counts work and sign-out ends the session', async () => {
      const summary = await (await send('/summary')).json() as { submissions: Record<string, Record<string, number>> }
      assert.equal(summary.submissions.service!.new! > 0, true)
      assert.equal((await send('/logout', { body: {} })).status, 204)
      assert.equal((await send('/session')).status, 401)
    })
  } finally {
    server.close()
    await client.close()
  }
})

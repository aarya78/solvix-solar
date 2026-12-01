import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import { eq } from 'drizzle-orm'
import { adminAuditEvents, panelJobs } from '../src/db/schema.js'
import { panelJobInput } from '../src/panels/validation.js'
import { DEFAULT_PANEL_DATA } from '../../frontend/src/lib/panelJobs.ts'
import { calcPanel } from '../../frontend/src/lib/panelDesigner.ts'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
const { createApp } = await import('../src/app.js')
const { createAdminStore } = await import('../src/admin/store.js')
const { testDatabase } = await import('./database.js')

test('admin panel creation, publication, client projection, updates and privacy', async () => {
  const { db, client } = await testDatabase()
  const store = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const server = createApp(undefined, store).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`
  let cookie = '', csrf = ''
  const send = (path: string, method = 'GET', body?: unknown, headers?: Record<string, string>) =>
    fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-CSRF-Token': csrf, ...headers },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  const input = { name: 'Wall distribution panel', data: DEFAULT_PANEL_DATA, published: false }
  const login = async (email: string) => {
    const response = await send('/admin/login', 'POST', { email, password: 'Test-only-password-123!' })
    assert.equal(response.status, 200)
    cookie = response.headers.get('set-cookie')!.split(';')[0]!
    csrf = (await response.json()).csrfToken
  }
  try {
    assert.equal((await send('/admin/resources/panels', 'POST', input)).status, 401)
    await login('editor@example.test')
    assert.equal((await send('/admin/resources/panels', 'POST', input)).status, 403)
    await login('admin@example.test')
    assert.equal((await send('/admin/resources/panels', 'POST', input, { 'X-CSRF-Token': '' })).status, 403)
    assert.equal((await send('/admin/resources/panels', 'POST', input, { Origin: 'https://untrusted.example' })).status, 403)
    for (const invalid of [
      { ...input, name: '' },
      { ...input, data: {} },
      { ...input, data: { ...DEFAULT_PANEL_DATA, H: -1 } },
      { ...input, data: { ...DEFAULT_PANEL_DATA, material: 'steel' } },
      { ...input, data: { ...DEFAULT_PANEL_DATA, feeders: [{ type: 'unknown' }] } },
      { ...input, data: { ...DEFAULT_PANEL_DATA, costs: { ...DEFAULT_PANEL_DATA.costs, labour: -1 } } },
      { ...input, sessionId: 'must-not-be-client-controlled' },
      { ...input, publicId: 'must-be-generated' },
    ]) assert.equal((await send('/admin/resources/panels', 'POST', invalid)).status, 400)

    assert.equal((await send('/admin/resources/panels', 'POST', input)).status, 201)
    let record = (await (await send('/admin/resources/panels')).json()).items[0]
    assert.match(record.publicId, /^[a-f0-9]{16}$/)
    assert.equal(record.published, false)
    assert.equal((await (await send('/panel-jobs')).json()).items.length, 0)
    const endpoint = `/admin/resources/panels/${record.id}`
    assert.equal((await send(endpoint, 'PATCH', { ...input, published: true })).status, 400)
    const publication = { ...input, published: true, expectedVersion: record.version }
    assert.equal((await send(endpoint, 'PATCH', publication)).status, 200)
    assert.equal((await send(endpoint, 'PATCH', publication)).status, 409)
    await db.insert(panelJobs).values({ publicId: 'legacy-private', name: 'Private client', data: { secret: true }, sessionId: 'private-session' })
    await db.insert(panelJobs).values({ publicId: 'malformed-public', name: 'Legacy incompatible', data: {}, published: true })

    const response = await fetch(`${base}/panel-jobs`)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    const publicItems = (await response.json()).items
    assert.equal(publicItems.length, 1)
    assert.deepEqual(Object.keys(publicItems[0]).sort(), ['data', 'name', 'publicId'])
    assert.equal(publicItems[0].name, input.name)
    assert.deepEqual(publicItems[0].data, DEFAULT_PANEL_DATA)
    const result = calcPanel({ name: publicItems[0].name, ...publicItems[0].data })
    assert.equal(result.sizeOk, true)
    assert.ok(Number.isFinite(result.total) && result.total > 0)
    record = (await (await send('/admin/resources/panels')).json()).items.find((row: { id: string }) => row.id === record.id)
    assert.equal((await send(endpoint, 'PATCH', { ...input, expectedVersion: record.version })).status, 200)
    assert.equal((await (await send('/panel-jobs')).json()).items.length, 0)
    const audit = await db.select().from(adminAuditEvents).where(eq(adminAuditEvents.action, 'panel.saved'))
    assert.equal(audit.length, 3)
    assert.ok(audit.every((event) => event.actor === 'admin@example.test'))
    await login('editor@example.test')
    assert.equal((await send(endpoint, 'PATCH', publication)).status, 403)
    assert.equal((await send('/panel-jobs', 'POST', input)).status, 404)
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
    await client.close()
  }
})

test('panel publication schema rejects non-finite numbers and excessive input', () => {
  const input = { name: 'Example', data: DEFAULT_PANEL_DATA, published: true }
  assert.ok(panelJobInput.safeParse(input).success)
  for (const data of [
    { ...DEFAULT_PANEL_DATA, H: Infinity },
    { ...DEFAULT_PANEL_DATA, diversity: 0 },
    { ...DEFAULT_PANEL_DATA, feeders: Array(101).fill(DEFAULT_PANEL_DATA.feeders[0]) },
    { ...DEFAULT_PANEL_DATA, doors: 1.5 },
  ]) assert.equal(panelJobInput.safeParse({ ...input, data }).success, false)
})

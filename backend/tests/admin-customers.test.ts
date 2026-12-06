import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { eq } from 'drizzle-orm'
import { creditSubmissions, customerAccounts, serviceRequests } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createAdminStore } = await import('../src/admin/store.js')
const { createAdminRouter } = await import('../src/admin/router.js')
const { createAccountStore } = await import('../src/account/store.js')
const { createAccountRouter } = await import('../src/account/router.js')
const { hashPassword } = await import('../src/account/password.js')
const { testDatabase } = await import('./database.js')

const password = 'Customer-only-password-123'
const ops = { email: 'ops@solvix.test', password: 'Ops-only-password-123' }
const staff = { email: 'staff@solvix.test', password: 'Staff-only-password-123' }

test('registered customers: filters, sorting, detail, enable/disable and export', async (t) => {
  const { db, client } = await testDatabase()
  const admin = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const accounts = createAccountStore(db as unknown as Parameters<typeof createAccountStore>[0])
  const app = express().use(express.json())
    .use('/api/admin', createAdminRouter(admin))
    .use('/api/account', createAccountRouter(accounts))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`

  const call = (path: string, options: { method?: string; body?: unknown; cookie?: string; csrf?: string } = {}) => fetch(base + path, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers: { 'Content-Type': 'application/json', Cookie: options.cookie ?? '', 'X-CSRF-Token': options.csrf ?? '' },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const signIn = async (path: string, user: { email: string; password: string }) => {
    const response = await call(path, { body: user })
    const body = await response.json() as { csrfToken?: string }
    return { status: response.status, cookie: response.headers.getSetCookie()[0]?.split(';')[0] ?? '', csrf: body.csrfToken ?? '' }
  }

  const [a] = await db.insert(customerAccounts).values({
    email: 'asha@example.test', displayName: 'Asha Verma', mobile: '+919876500001', passwordHash: await hashPassword(password),
    credits: 15, createdAt: new Date('2026-01-10T10:00:00Z'), lastLoginAt: new Date('2026-06-01T09:00:00Z'),
  }).returning({ id: customerAccounts.id })
  const [b] = await db.insert(customerAccounts).values({
    email: 'bina@example.test', displayName: 'Bina Rao', mobile: '+919876500002', passwordHash: await hashPassword(password),
    credits: 0, createdAt: new Date('2026-03-01T10:00:00Z'), disabledAt: new Date('2026-04-01T10:00:00Z'),
  }).returning({ id: customerAccounts.id })
  const [c] = await db.insert(customerAccounts).values({
    email: 'chirag@example.test', displayName: 'Chirag Shah', mobile: '+919876500003', passwordHash: await hashPassword(password),
    credits: 20, createdAt: new Date('2026-03-05T10:00:00Z'),
  }).returning({ id: customerAccounts.id })
  for (let index = 0; index < 2; index += 1) {
    await db.insert(creditSubmissions).values({ id: randomUUID(), userId: a!.id, tool: 'solar', inputs: {}, results: {}, cost: 5 })
  }
  await db.insert(serviceRequests).values({ ref: 'SVX-MATCH-1', service: 'solar', name: 'Asha Verma', phone: '+91 98765 00001' })

  await admin.createUser({ ...ops, displayName: 'Ops', role: 'admin' })
  await admin.createUser({ ...staff, displayName: 'Staff', role: 'editor' })
  const opsSession = await signIn('/admin/login', ops)
  const staffSession = await signIn('/admin/login', staff)
  const adminCall = (path: string, options: Parameters<typeof call>[1] = {}) => call(path, { cookie: opsSession.cookie, csrf: opsSession.csrf, ...options })
  const staffCall = (path: string, options: Parameters<typeof call>[1] = {}) => call(path, { cookie: staffSession.cookie, csrf: staffSession.csrf, ...options })

  try {
    await t.test('admin list shows every field with the registration date default sort', async () => {
      const body = await (await adminCall('/admin/customers')).json() as { items: Record<string, unknown>[]; total: number }
      assert.equal(body.total, 3)
      assert.equal(body.items[0]!.email, 'chirag@example.test')
      const asha = body.items.find((item) => item.email === 'asha@example.test')!
      assert.equal(asha.mobile, '+919876500001')
      assert.equal(asha.calculations, 2)
      assert.equal(asha.credits, 15)
      assert.equal(asha.status, 'active')
      assert.equal('passwordHash' in asha, false)
      assert.equal(body.items.find((item) => item.email === 'bina@example.test')!.status, 'disabled')
    })

    await t.test('status and registration date filters narrow the list', async () => {
      const disabled = await (await adminCall('/admin/customers?status=disabled')).json() as { items: { email: string }[] }
      assert.deepEqual(disabled.items.map((item) => item.email), ['bina@example.test'])
      const onDay = await (await adminCall('/admin/customers?from=2026-03-01&to=2026-03-01')).json() as { items: { email: string }[] }
      assert.deepEqual(onDay.items.map((item) => item.email), ['bina@example.test'])
      const since = await (await adminCall('/admin/customers?from=2026-03-02')).json() as { items: { email: string }[] }
      assert.deepEqual(since.items.map((item) => item.email), ['chirag@example.test'])
      assert.equal((await adminCall('/admin/customers?from=03-01-2026')).status, 400)
    })

    await t.test('sorting works on server-side columns and rejects unknown keys', async () => {
      const byCalculations = await (await adminCall('/admin/customers?sort=calculations&dir=desc')).json() as { items: { email: string }[] }
      assert.equal(byCalculations.items[0]!.email, 'asha@example.test')
      const byCredits = await (await adminCall('/admin/customers?sort=credits&dir=asc')).json() as { items: { email: string }[] }
      assert.equal(byCredits.items[0]!.email, 'bina@example.test')
      const byName = await (await adminCall('/admin/customers?sort=name&dir=asc')).json() as { items: { email: string }[] }
      assert.equal(byName.items[0]!.email, 'asha@example.test')
      assert.equal((await adminCall('/admin/customers?sort=password')).status, 400)
    })

    await t.test('editors see no personal data and cannot search, open detail or export it', async () => {
      const body = await (await staffCall('/admin/customers')).json() as { items: Record<string, unknown>[] }
      for (const field of ['email', 'displayName', 'mobile']) assert.equal(field in body.items[0]!, false, field)
      assert.equal(body.items[0]!.calculations !== undefined, true)
      assert.equal((await staffCall('/admin/customers?q=asha')).status, 403)
      assert.equal((await staffCall(`/admin/customers/${a!.id}`)).status, 403)
      assert.equal((await staffCall('/admin/exports/customers.csv')).status, 403)
    })

    await t.test('detail shows profile, calculations and matched requests', async () => {
      const response = await adminCall(`/admin/customers/${a!.id}`)
      assert.equal(response.status, 200)
      const body = await response.json() as { profile: { email: string; calculations: number }; calculations: { tool: string }[]; requests: { ref: string; kind: string }[]; panelDesigns: unknown[] }
      assert.equal(body.profile.email, 'asha@example.test')
      assert.equal(body.profile.calculations, 2)
      assert.equal(body.calculations.length, 2)
      assert.deepEqual(body.requests.map((item) => [item.kind, item.ref]), [['service', 'SVX-MATCH-1']])
      assert.deepEqual(body.panelDesigns, [])
      assert.equal((await adminCall(`/admin/customers/${randomUUID()}`)).status, 404)
    })

    await t.test('disabling ends sessions and blocks sign-in; enabling restores access', async () => {
      const customer = await signIn('/account/login', { email: 'asha@example.test', password })
      assert.equal(customer.status, 200)
      assert.equal((await call('/account/session', { cookie: customer.cookie })).status, 200)

      const disabled = await adminCall(`/admin/customers/${a!.id}`, { method: 'PATCH', body: { status: 'disabled' } })
      assert.equal(disabled.status, 200)
      assert.equal((await disabled.json() as { status: string }).status, 'disabled')
      assert.equal((await call('/account/session', { cookie: customer.cookie })).status, 401)
      assert.equal((await signIn('/account/login', { email: 'asha@example.test', password })).status, 403)

      const enabled = await adminCall(`/admin/customers/${a!.id}`, { method: 'PATCH', body: { status: 'active' } })
      assert.equal((await enabled.json() as { status: string }).status, 'active')
      assert.equal((await signIn('/account/login', { email: 'asha@example.test', password })).status, 200)
    })

    await t.test('credit edits are validated and status changes are audited', async () => {
      assert.equal((await adminCall(`/admin/customers/${c!.id}`, { method: 'PATCH', body: {} })).status, 400)
      assert.equal((await adminCall(`/admin/customers/${c!.id}`, { method: 'PATCH', body: { status: 'deleted' } })).status, 400)
      const credited = await adminCall(`/admin/customers/${c!.id}`, { method: 'PATCH', body: { credits: 7 } })
      assert.equal((await credited.json() as { credits: number }).credits, 7)
      const audit = await (await adminCall('/admin/audit?q=customer.status')).json() as { items: { data: { from: string; to: string } }[] }
      assert.ok(audit.items.some((item) => item.data.from === 'active' && item.data.to === 'disabled'))
    })

    await t.test('export respects filters, includes new columns and is logged', async () => {
      const response = await adminCall('/admin/exports/customers.csv?status=disabled')
      assert.equal(response.status, 200)
      const csvText = await response.text()
      assert.match(csvText, /lastLoginAt/)
      assert.match(csvText, /calculations/)
      assert.match(csvText, /bina@example\.test/)
      assert.equal(csvText.includes('asha@example.test'), false)
      const audit = await (await adminCall('/admin/audit?q=export')).json() as { items: { entity: string; data: { rows: number; status: string } }[] }
      assert.ok(audit.items.some((item) => item.entity === 'customers' && item.data.rows === 1 && item.data.status === 'disabled'))
    })

    await t.test('accounts are never deleted', async () => {
      const response = await adminCall(`/admin/customers/${b!.id}`, { method: 'DELETE' })
      assert.notEqual(response.status, 200)
      const [still] = await db.select({ id: customerAccounts.id }).from(customerAccounts).where(eq(customerAccounts.id, b!.id))
      assert.ok(still)
    })
  } finally {
    server.close()
    await client.close()
  }
})

import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { contactEnquiries, customerAccounts, pageViews, visitorLinks } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createAdminStore } = await import('../src/admin/store.js')
const { createAdminRouter } = await import('../src/admin/router.js')
const { createLeadStore } = await import('../src/admin/leads.js')
const { createVisitorStore } = await import('../src/admin/visitors.js')
const { testDatabase } = await import('./database.js')

const ops = { email: 'visitors-ops@solvix.test', password: 'Ops-only-password-123' }
const staff = { email: 'visitors-staff@solvix.test', password: 'Staff-only-password-123' }
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000)
const visitA = '00000000-0000-4000-8000-0000000000a1'
const visitB = '00000000-0000-4000-8000-0000000000b1'
const visitC = '00000000-0000-4000-8000-0000000000c1'
const visitD = '00000000-0000-4000-8000-0000000000d1'

test('admin visitors: list filters, visits and pages, identity rules, timeline and customer history', async (t) => {
  const { db, client } = await testDatabase()
  const admin = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const leads = createLeadStore(db as unknown as Parameters<typeof createLeadStore>[0])
  const visitors = createVisitorStore(db as unknown as Parameters<typeof createVisitorStore>[0])
  const app = express().use(express.json()).use('/api/admin', createAdminRouter(admin, leads, visitors))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`

  const call = (path: string, options: { method?: string; body?: unknown; cookie?: string; csrf?: string } = {}) => fetch(base + path, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json', Cookie: options.cookie ?? '', 'X-CSRF-Token': options.csrf ?? '' },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const signIn = async (user: { email: string; password: string }) => {
    const response = await call('/login', { method: 'POST', body: user })
    const body = await response.json() as { csrfToken: string }
    return { cookie: response.headers.getSetCookie()[0]!.split(';')[0]!, csrf: body.csrfToken }
  }

  // Visitor A: signed up ten days ago, then two visits and a third a day later.
  const [account] = await db.insert(customerAccounts).values({ email: 'asha.v@example.test', displayName: 'Asha V', createdAt: hoursAgo(240) }).returning({ id: customerAccounts.id })
  await db.insert(visitorLinks).values({ visitorId: visitA, subjectKind: 'customer_account', subjectRef: account!.id, emailNormalized: 'asha.v@example.test', linkedAt: new Date(hoursAgo(240).getTime() + 1000) })
  await db.insert(pageViews).values([
    { visitorId: visitA, path: '/', utmSource: 'google', deviceType: 'desktop', createdAt: hoursAgo(240) },
    { visitorId: visitA, path: '/tools', utmSource: 'google', deviceType: 'desktop', createdAt: hoursAgo(50) },
    { visitorId: visitA, path: '/contact', deviceType: 'desktop', createdAt: new Date(hoursAgo(50).getTime() + 180_000) },
    { visitorId: visitA, path: '/panel-designer', referrerHost: 'www.example.org', deviceType: 'mobile', createdAt: hoursAgo(24) },
  ])
  // Visitor B: anonymous, arrived from a newsletter.
  await db.insert(pageViews).values({ visitorId: visitB, path: '/', utmSource: 'newsletter', deviceType: 'mobile', createdAt: hoursAgo(20) })
  // Visitor C: submitted a contact enquiry with an email; arrived from Bing.
  await db.insert(contactEnquiries).values({ ref: 'ENQ-C', name: 'Chirag V', phone: '+91 98765 77777', interest: 'LED / solar lighting', email: 'c.v@example.test', emailNormalized: 'c.v@example.test' })
  await db.insert(visitorLinks).values({ visitorId: visitC, subjectKind: 'contact_enquiry', subjectRef: 'ENQ-C', emailNormalized: 'c.v@example.test', linkedAt: hoursAgo(2) })
  await db.insert(pageViews).values({ visitorId: visitC, path: '/services', referrerHost: 'www.bing.com', deviceType: 'desktop', createdAt: hoursAgo(3) })
  // Visitor D: only a page view from a bot-free browser today; no links, so anonymous.
  await db.insert(pageViews).values({ visitorId: visitD, path: '/tools', deviceType: 'tablet', createdAt: hoursAgo(1) })

  await admin.createUser({ ...ops, displayName: 'Ops', role: 'admin' })
  await admin.createUser({ ...staff, displayName: 'Staff', role: 'editor' })
  const opsSession = await signIn(ops)
  const staffSession = await signIn(staff)
  const adminCall = (path: string) => call(path, { cookie: opsSession.cookie, csrf: opsSession.csrf })

  try {
    await t.test('the list shows known and anonymous visitors with first and last seen, visits, pages and source', async () => {
      const body = await (await adminCall('/visitors')).json() as { items: { visitorId: string; email: string | null; known: boolean }[]; total: number }
      assert.equal(body.total, 4)
      const a = body.items.find((item) => item.visitorId === visitA)!
      assert.equal(a.email, 'asha.v@example.test')
      assert.equal(a.known, true)
      assert.equal(body.items.find((item) => item.visitorId === visitB)!.email, null)
    })

    await t.test('visits are sessions split by a 30 minute gap; pages count every view; source is first touch', async () => {
      const body = await (await adminCall('/visitors')).json() as { items: { visitorId: string; visits: number; pages: number; source: string }[] }
      const a = body.items.find((item) => item.visitorId === visitA)!
      assert.equal(a.visits, 3)
      assert.equal(a.pages, 4)
      assert.equal(a.source, 'google')
    })

    await t.test('known and anonymous filters, source filter and pagination work on the server', async () => {
      const known = await (await adminCall('/visitors?status=known')).json() as { items: { visitorId: string }[] }
      assert.deepEqual(known.items.map((item) => item.visitorId).sort(), [visitA, visitC].sort())
      const anonymous = await (await adminCall('/visitors?status=anonymous')).json() as { items: { visitorId: string }[] }
      assert.deepEqual(anonymous.items.map((item) => item.visitorId).sort(), [visitB, visitD].sort())
      const newsletter = await (await adminCall('/visitors?source=newsletter')).json() as { items: { visitorId: string }[] }
      assert.deepEqual(newsletter.items.map((item) => item.visitorId), [visitB])
      const bing = await (await adminCall('/visitors?source=www.bing.com')).json() as { items: { visitorId: string; email: string }[] }
      assert.deepEqual(bing.items.map((item) => [item.visitorId, item.email]), [[visitC, 'c.v@example.test']])
      const page = await (await adminCall('/visitors?pageSize=1&page=2')).json() as { items: unknown[]; total: number }
      assert.equal(page.items.length, 1)
      assert.equal(page.total, 4)
    })

    await t.test('the date filter counts only activity in the range', async () => {
      const from = new Date(hoursAgo(24)).toISOString().slice(0, 10)
      const body = await (await adminCall(`/visitors?from=${from}`)).json() as { items: { visitorId: string; visits: number; pages: number }[] }
      const a = body.items.find((item) => item.visitorId === visitA)!
      assert.equal(a.visits, 1)
      assert.equal(a.pages, 1)
    })

    await t.test('detail timeline lists views, the sign-up and the submission, newest first, paginated', async () => {
      const body = await (await adminCall(`/visitors/${visitA}?pageSize=3`)).json() as { events: { type: string; at: string }[]; total: number; known: boolean }
      assert.equal(body.total, 5)
      assert.equal(body.known, true)
      assert.equal(body.events.length, 3)
      assert.ok(body.events.every((event, index) => index === 0 || event.at <= body.events[index - 1]!.at))
      const all = await (await adminCall(`/visitors/${visitA}?pageSize=100`)).json() as { events: { type: string }[] }
      assert.equal(all.events.filter((event) => event.type === 'view').length, 4)
      assert.equal(all.events.filter((event) => event.type === 'signup').length, 1)
      const second = await (await adminCall(`/visitors/${visitA}?pageSize=3&page=2`)).json() as { events: unknown[] }
      assert.equal(second.events.length, 2)
    })

    await t.test('a submission shows up on the timeline with its reference', async () => {
      const body = await (await adminCall(`/visitors/${visitC}`)).json() as { events: { type: string; ref?: string }[] }
      assert.deepEqual(body.events.filter((event) => event.type === 'submission').map((event) => event.ref), ['ENQ-C'])
    })

    await t.test('unknown visitors are not found; malformed filters are refused', async () => {
      assert.equal((await adminCall('/visitors/00000000-0000-4000-8000-00000000ffff')).status, 404)
      assert.equal((await adminCall('/visitors?source=%3Cscript%3E')).status, 400)
      assert.equal((await adminCall('/visitors?status=everyone')).status, 400)
    })

    await t.test('a customer’s visit history spans the visitor IDs linked to the account', async () => {
      const body = await (await adminCall(`/customers/${account!.id}/visits?pageSize=100`)).json() as { visitorIds: number; events: { type: string }[]; total: number }
      assert.equal(body.visitorIds, 1)
      assert.equal(body.total, 5)
      const [bare] = await db.insert(customerAccounts).values({ email: 'no.visits@example.test', displayName: 'No Visits' }).returning({ id: customerAccounts.id })
      const empty = await (await adminCall(`/customers/${bare!.id}/visits`)).json() as { total: number }
      assert.equal(empty.total, 0)
    })

    await t.test('editors cannot see visitor data at all', async () => {
      assert.equal((await call('/visitors', { cookie: staffSession.cookie, csrf: staffSession.csrf })).status, 403)
      assert.equal((await call(`/visitors/${visitA}`, { cookie: staffSession.cookie, csrf: staffSession.csrf })).status, 403)
      assert.equal((await call(`/customers/${account!.id}/visits`, { cookie: staffSession.cookie, csrf: staffSession.csrf })).status, 403)
    })
  } finally {
    server.close()
    await client.close()
  }
})

import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { eq } from 'drizzle-orm'
import { pageViews, visitorLinks } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createTrackingStore } = await import('../src/tracking/store.js')
const { createTrackingRouter } = await import('../src/tracking/router.js')
const { visitorHooks } = await import('../src/tracking/hooks.js')
const { createAccountStore } = await import('../src/account/store.js')
const { createAccountRouter } = await import('../src/account/router.js')
const { createSubmissionStore } = await import('../src/forms/store.js')
const { createFormsRouter } = await import('../src/forms/router.js')
const { retentionMonths } = await import('../src/tracking/policy.js')
const { pageViews: viewTable } = await import('../src/db/schema.js')
const { testDatabase } = await import('./database.js')

const browser = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
const account = { name: 'Tracked Visitor', email: 'Tracked.Visitor+site@Gmail.com', mobile: '+919876500010', password: 'Tracking-only-password-123' }

test('visitor tracking: consent gating, sanitising, bots, privacy signals, linking, withdrawal, retention and limits', async (t) => {
  const { db, client } = await testDatabase()
  const tracking = createTrackingStore(db as unknown as Parameters<typeof createTrackingStore>[0])
  const hooks = visitorHooks(tracking)
  const accounts = createAccountStore(db as unknown as Parameters<typeof createAccountStore>[0])
  const submissions = createSubmissionStore(db as unknown as Parameters<typeof createSubmissionStore>[0])
  const app = express().use(express.json())
    .use('/api/tracking', createTrackingRouter(tracking))
    .use('/api/account', createAccountRouter(accounts, hooks))
    .use('/api', createFormsRouter(submissions, 50, hooks))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`

  const call = (path: string, options: { method?: string; body?: unknown; cookie?: string; headers?: Record<string, string> } = {}) => fetch(base + path, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers: { 'Content-Type': 'application/json', 'User-Agent': browser, Cookie: options.cookie ?? '', ...options.headers },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const cookieFrom = (response: Response, name: string) => response.headers.getSetCookie().find((item) => item.startsWith(`${name}=`))
  const valueOf = (setCookie: string | undefined) => setCookie?.split(';')[0]?.split('=').slice(1).join('=') ?? ''
  const views = async () => (await db.select().from(pageViews)).length
  const links = async () => (await db.select().from(visitorLinks)).length
  const view = { path: '/tools', referrer: 'https://www.google.com/search?q=solar+bhilai', utm: { utm_source: 'google', utm_medium: 'cpc', bogus: 'drop' }, device: 'mobile' }

  try {
    let visitorCookie = ''

    await t.test('nothing is recorded before consent, and rejecting keeps it that way', async () => {
      assert.equal((await (await call('/tracking/consent')).json() as { decision: unknown }).decision, null)
      assert.equal((await call('/tracking/pageview', { body: view })).status, 204)
      assert.equal(await views(), 0)
      const rejected = await call('/tracking/consent', { body: { decision: 'reject' } })
      assert.equal(rejected.status, 200)
      assert.match(cookieFrom(rejected, 'svx_consent')!, /svx_consent=rejected/)
      assert.match(cookieFrom(rejected, 'svx_visitor') ?? '', /Expires=Thu, 01 Jan 1970/)
      assert.equal((await call('/tracking/pageview', { body: view, cookie: 'svx_consent=rejected' })).status, 204)
      assert.equal(await views(), 0)
    })

    await t.test('accepting issues a random, HttpOnly, first-party visitor ID', async () => {
      const accepted = await call('/tracking/consent', { body: { decision: 'accept' } })
      const visitor = cookieFrom(accepted, 'svx_visitor')!
      assert.match(visitor, /HttpOnly/)
      assert.match(visitor, /SameSite=Lax/)
      visitorCookie = valueOf(visitor)
      assert.match(visitorCookie, /^[0-9a-f-]{36}$/)
      assert.match(cookieFrom(accepted, 'svx_consent')!, /svx_consent=accepted/)
      assert.equal((await (await call('/tracking/consent', { cookie: `svx_consent=accepted; svx_visitor=${visitorCookie}` })).json() as { decision: string }).decision, 'accepted')
    })

    const cookies = () => `svx_consent=accepted; svx_visitor=${visitorCookie}`

    await t.test('page views keep path, host-only referrer, whitelisted UTM and coarse device type', async () => {
      assert.equal((await call('/tracking/pageview', { body: view, cookie: cookies() })).status, 204)
      const [row] = await db.select().from(pageViews)
      assert.equal(row!.path, '/tools')
      assert.equal(row!.referrerHost, 'www.google.com')
      assert.equal(row!.utmSource, 'google')
      assert.equal(row!.utmMedium, 'cpc')
      assert.equal(row!.deviceType, 'mobile')
    })

    await t.test('paths with queries, emails or phone-like digits and odd UTM values are dropped', async () => {
      const before = await views()
      assert.equal((await call('/tracking/pageview', { body: { ...view, path: '/tools?email=asha@example.test' }, cookie: cookies() })).status, 204)
      assert.equal((await call('/tracking/pageview', { body: { ...view, path: '/contact/9876543210' }, cookie: cookies() })).status, 204)
      assert.equal((await call('/tracking/pageview', { body: { ...view, path: '/contact', utm: { utm_source: 'a@b.test' } }, cookie: cookies() })).status, 204)
      assert.equal(await views(), before + 1)
      const [latest] = await db.select().from(pageViews).orderBy(pageViews.createdAt).limit(10)
      const rows = await db.select().from(pageViews)
      assert.ok(rows.every((row) => !row.path.includes('?') && !row.path.includes('@')))
      assert.equal(latest !== undefined, true)
    })

    await t.test('bots and do-not-track or GPC visitors are never recorded', async () => {
      const before = await views()
      assert.equal((await call('/tracking/pageview', { body: view, cookie: cookies(), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' } })).status, 204)
      assert.equal((await call('/tracking/pageview', { body: view, cookie: cookies(), headers: { DNT: '1' } })).status, 204)
      assert.equal((await call('/tracking/pageview', { body: view, cookie: cookies(), headers: { 'Sec-GPC': '1' } })).status, 204)
      assert.equal(await views(), before)
    })

    await t.test('the stored shape has no IP address, user agent or fingerprint field', () => {
      const keys = Object.keys(viewTable).join(' ').toLowerCase()
      assert.equal(/ip|agent|fingerprint|keystroke/.test(keys), false)
    })

    await t.test('registration and sign-in with an email link the visitor, as unverified; logout issues a new ID', async () => {
      const registered = await call('/account/register', { body: account, cookie: cookies() })
      assert.equal(registered.status, 201)
      const { csrfToken } = await registered.clone().json() as { csrfToken: string }
      const [link] = await db.select().from(visitorLinks)
      assert.equal(link!.visitorId, visitorCookie)
      assert.equal(link!.subjectKind, 'customer_account')
      assert.equal(link!.emailNormalized, 'trackedvisitor@gmail.com')
      assert.equal(link!.emailStatus, 'unverified')

      const session = valueOf(cookieFrom(registered, 'svx_customer'))
      const logout = await call('/account/logout', { method: 'POST', cookie: `svx_customer=${session}; ${cookies()}`, headers: { 'X-CSRF-Token': csrfToken } })
      assert.equal(logout.status, 204)
      const rotated = valueOf(cookieFrom(logout, 'svx_visitor'))
      assert.match(rotated, /^[0-9a-f-]{36}$/)
      assert.notEqual(rotated, visitorCookie)
      await call('/tracking/pageview', { body: view, cookie: `svx_consent=accepted; svx_visitor=${rotated}` })
      assert.equal((await db.select().from(pageViews).where(eq(pageViews.visitorId, rotated))).length, 1)
    })

    await t.test('a form submission with an email links the visitor; one without does not', async () => {
      const enquiry = { name: 'Tracked Visitor', phone: '+91 98765 40000', interest: 'Electrical panels' }
      const before = await links()
      assert.equal((await call('/enquiries', { body: { ...enquiry, email: 'Bad Email' }, cookie: cookies() })).status, 400)
      assert.equal((await call('/enquiries', { body: enquiry, cookie: cookies() })).status, 201)
      assert.equal(await links(), before)
      assert.equal((await call('/enquiries', { body: { ...enquiry, email: 'visitor@example.test' }, cookie: cookies() })).status, 201)
      const [latest] = (await db.select().from(visitorLinks).where(eq(visitorLinks.emailNormalized, 'visitor@example.test')))
      assert.equal(latest!.subjectKind, 'contact_enquiry')
      assert.equal(latest!.emailStatus, 'unverified')
    })

    await t.test('visitors who never accepted are not linked', async () => {
      const before = await links()
      assert.equal((await call('/account/login', { body: { email: account.email, password: account.password } })).status, 200)
      assert.equal(await links(), before)
    })

    await t.test('withdrawal erases the visitor’s activity and stops further recording', async () => {
      assert.ok(await views() > 0)
      const withdrawn = await call('/tracking/withdraw', { method: 'POST', cookie: cookies() })
      assert.equal(withdrawn.status, 200)
      assert.match(cookieFrom(withdrawn, 'svx_consent')!, /svx_consent=rejected/)
      assert.equal((await db.select().from(pageViews).where(eq(pageViews.visitorId, visitorCookie))).length, 0)
      assert.equal((await db.select().from(visitorLinks).where(eq(visitorLinks.visitorId, visitorCookie))).length, 0)
      assert.equal((await call('/tracking/pageview', { body: view, cookie: cookies() })).status, 204)
      assert.equal((await db.select().from(pageViews).where(eq(pageViews.visitorId, visitorCookie))).length, 0)
    })

    await t.test('retention purges records older than the configured period and keeps recent ones', async () => {
      assert.equal(retentionMonths, 12)
      const old = new Date()
      old.setMonth(old.getMonth() - 13)
      await db.insert(pageViews).values({ visitorId: '00000000-0000-4000-8000-000000000042', path: '/old', deviceType: 'desktop', createdAt: old })
      await db.insert(pageViews).values({ visitorId: '00000000-0000-4000-8000-000000000043', path: '/recent', deviceType: 'desktop' })
      const cutoff = new Date()
      cutoff.setMonth(cutoff.getMonth() - retentionMonths)
      const removed = await tracking.purgeBefore(cutoff)
      assert.ok(removed.pageViews >= 1)
      const remaining = await db.select().from(pageViews)
      assert.equal(remaining.some((row) => row.path === '/old'), false)
      assert.equal(remaining.some((row) => row.path === '/recent'), true)
    })

    await t.test('consent and page view endpoints are rate limited and reject malformed requests', async () => {
      assert.equal((await call('/tracking/consent', { body: { decision: 'maybe' } })).status, 400)
      assert.equal((await call('/tracking/consent', { body: { decision: 'accept' }, headers: { 'Content-Type': 'text/plain' } })).status, 415)
      const limited = Array.from({ length: 62 }, () => call('/tracking/pageview', { body: view, cookie: cookies() }))
      const statuses = (await Promise.all(limited)).map((response) => response.status)
      assert.ok(statuses.includes(429))
    })
  } finally {
    server.close()
    await client.close()
  }
})

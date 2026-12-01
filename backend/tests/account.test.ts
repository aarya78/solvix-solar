import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { eq } from 'drizzle-orm'
import { customerAccounts, customerSessions, creditSubmissions } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
const { createAccountStore } = await import('../src/account/store.js')
const { createAccountRouter } = await import('../src/account/router.js')
const { toolSubmission } = await import('../src/account/validation.js')
const { testDatabase } = await import('./database.js')
const sha = (s: string) => createHash('sha256').update(s).digest('hex')
const profile = { email: 'Trial@Example.test', name: 'Trial User', mobile: '+919876543210', password: 'Test-only-password-123!' }
const solar = { mode: 'bill', propertyType: 'home', mount: 'ground', bill: 3000, tariff: 6.5, area: 1, unit: 'acre', stateCode: 'CG', includeBess: true }
const wind = { propertyType: 'home', mode: 'bill', bill: 3000, size: 3, speed: 4.5, tariff: 6.5, includeBess: true }
const battery = { load: 100, hours: 8, loadPct: 100, daytimeHours: 8, source: 'solar', windSpeed: 5, windShare: 30, chemistry: 'lfp' }
const panel = { name: 'Trial panel', qty: 1, H: 800, W: 600, D: 250, t: 1.6, doors: 1, mount: 'wall', wastage: 1.3, fabRate: 180, diversity: 0.7, material: 'al', feeders: [], costs: { busbar: 0, wiring: 0, switchgear: 0, accessories: 0, labour: 0 }, profitPct: 15, gstPct: 18 }

test('Customer registration/login, CSRF, persistent credits, all tools, retries and exhaustion', async (t) => {
  const { db, client } = await testDatabase()
  const store = createAccountStore(db as unknown as Parameters<typeof createAccountStore>[0])
  const app = express().use(express.json()).use('/api/account', createAccountRouter(store))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/account`
  let cookie = '', csrf = '', userId = ''
  const send = (path: string, body?: unknown, headers: Record<string, string> = {}) => fetch(`${base}${path}`, {
    redirect: 'manual', method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-CSRF-Token': csrf, ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  try {
    await t.test('registration validates input, stores a password hash, and starts a protected session', async () => {
      assert.equal((await send('/session')).status, 401)
      assert.equal((await send('/submit', {})).status, 401)
      assert.equal((await send('/register', { ...profile, mobile: 'bad' })).status, 400)
      assert.equal((await send('/register', { ...profile, password: 'short' })).status, 400)
      assert.equal((await send('/register', { ...profile, name: ' ' })).status, 400)
      assert.equal((await send('/register', { ...profile, credits: 999 })).status, 400)
      assert.equal((await send('/register', profile, { Origin: 'https://evil.example' })).status, 403)
      assert.equal((await send('/login', profile, { 'Content-Type': 'text/plain' })).status, 415)
      const response = await send('/register', { ...profile, mobile: '+91 (98765) 43210' })
      assert.equal(response.status, 201, await response.clone().text())
      cookie = response.headers.getSetCookie().find((s) => s.startsWith('svx_customer='))!.split(';')[0]!
      assert.match(response.headers.getSetCookie().join(';'), /HttpOnly/)
      assert.match(response.headers.getSetCookie().join(';'), /SameSite=Lax/)
      const { decodeJwt } = await import('jose')
      const jwt = decodeJwt(cookie.split('=')[1]!)
      assert.equal(jwt.exp! - jwt.iat!, 12 * 60 * 60)
      assert.equal(jwt.email, undefined)
      assert.equal(jwt.password, undefined)
      const session = await (await send('/session')).json()
      csrf = session.csrfToken; userId = session.user.id
      assert.equal(session.user.email, 'trial@example.test')
      assert.equal(session.user.credits, 20)
      assert.equal(session.user.displayName, profile.name)
      assert.equal(session.user.mobile, profile.mobile)
      assert.equal(session.user.passwordHash, undefined)
      assert.equal(session.user.password, undefined)
      assert.equal(Date.parse(session.expiresAt), jwt.exp! * 1000)
      const [account] = await db.select().from(customerAccounts)
      assert.match(account!.passwordHash!, /^scrypt-v1:/)
      assert.notEqual(account!.passwordHash, profile.password)
      const { verifyPassword } = await import('../src/admin/password.js')
      assert.ok(await verifyPassword(profile.password, account!.passwordHash!))
      const [stored] = await db.select().from(customerSessions)
      assert.equal(stored!.tokenHash, sha(cookie.split('=')[1]!))
    })
    await t.test('CSRF, origin, malformed input and client-supplied balances cannot charge', async () => {
      const body = { id: randomUUID(), tool: 'solar', inputs: solar }
      assert.equal((await send('/submit', body, { 'X-CSRF-Token': '' })).status, 403)
      assert.equal((await send('/submit', body, { Origin: 'https://evil.example' })).status, 403)
      assert.equal((await send('/submit', { ...body, credits: 1000 })).status, 400)
      assert.equal((await send('/submit', { ...body, inputs: { ...solar, tariff: 0 } })).status, 400)
      assert.equal((await send('/submit', { id: randomUUID(), tool: 'panel', inputs: { ...panel, H: 0 } })).status, 400)
      assert.equal((await (await send('/session')).json()).user.credits, 20)
    })
    await t.test('four tool submissions debit 5 each; last result is returned and retry is free', async () => {
      for (const [index, [tool, inputs]] of Object.entries({ solar, wind, battery, panel }).entries()) {
        const body = { id: randomUUID(), tool, inputs }
        const response = await send('/submit', body)
        assert.equal(response.status, 200, await response.clone().text())
        const data = await response.json()
        assert.equal(data.user.credits, 15 - index * 5)
        assert.ok(Object.keys(data.results).length)
        const retry = await send('/submit', body)
        assert.equal(retry.status, 200)
        assert.deepEqual((await retry.json()).results, data.results)
        assert.equal((await send('/submit', { ...body, tool: tool === 'solar' ? 'wind' : 'solar', inputs: tool === 'solar' ? wind : solar })).status, 409)
      }
      assert.equal((await db.select().from(creditSubmissions)).length, 4)
      assert.equal((await send('/submit', { id: randomUUID(), tool: 'solar', inputs: solar })).status, 402)
      assert.equal((await (await send('/session')).json()).user.credits, 0)
    })
    await t.test('login checks passwords, rotates sessions and never regrants credits', async () => {
      assert.equal((await send('/register', { ...profile, email: 'TRIAL@example.test' })).status, 409)
      const wrong = await send('/login', { email: profile.email, password: 'incorrect-password' })
      assert.equal(wrong.status, 401)
      const missing = await send('/login', { email: 'missing@example.test', password: profile.password })
      assert.equal(missing.status, 401)
      assert.deepEqual(await missing.json(), await wrong.json())
      const oldCookie = cookie
      const login = await send('/login', { email: 'TRIAL@example.test', password: profile.password })
      assert.equal(login.status, 200)
      const data = await login.json()
      assert.equal(data.user.credits, 0)
      assert.equal(data.user.passwordHash, undefined)
      cookie = login.headers.getSetCookie()[0]!.split(';')[0]!
      csrf = data.csrfToken
      assert.notEqual(cookie, oldCookie)
      assert.equal((await send('/session', undefined, { Cookie: oldCookie })).status, 401)
      assert.equal((await db.select().from(customerAccounts)).length, 1)
    })
    await t.test('expired trials reject submissions and simultaneous requests cannot overspend', async () => {
      const user = await store.register({ ...profile, email: 'other@example.test', name: 'Other' }, 7)
      assert.ok(user.trialEndsAt)
      await db.update(customerAccounts).set({ trialEndsAt: new Date(Date.now() - 1000) }).where(eq(customerAccounts.id, user.id))
      await assert.rejects(store.submit(user.id, toolSubmission.parse({ id: randomUUID(), tool: 'solar', inputs: solar })), /trial has ended/)
      await db.update(customerAccounts).set({ trialEndsAt: null, credits: 5 }).where(eq(customerAccounts.id, user.id))
      const outcomes = await Promise.allSettled(Array.from({ length: 3 }, () => store.submit(user.id, toolSubmission.parse({ id: randomUUID(), tool: 'solar', inputs: solar }))))
      assert.equal(outcomes.filter((r) => r.status === 'fulfilled').length, 1)
      const [updated] = await db.select().from(customerAccounts).where(eq(customerAccounts.id, user.id))
      assert.equal(updated!.credits, 0)
    })
    await t.test('logout revokes the session; expired sessions are rejected', async () => {
      assert.equal((await send('/logout', {})).status, 204)
      assert.equal((await send('/session')).status, 401)
      await store.createSession(userId, sha('a'.repeat(64)), 'b'.repeat(64), new Date(Date.now() - 1000))
      assert.equal((await send('/session', undefined, { Cookie: `svx_customer=${'a'.repeat(64)}` })).status, 401)
    })
    await t.test('legacy accounts cannot be claimed through duplicate registration', async () => {
      await db.insert(customerAccounts).values({ email: 'legacy@example.test', displayName: 'Existing customer', credits: 10 })
      await assert.rejects(store.signIn('legacy@example.test', profile.password), /Email or password is incorrect/)
      await assert.rejects(store.register({ ...profile, email: 'legacy@example.test' }, 0), /already registered/)
      const [legacy] = await db.select().from(customerAccounts).where(eq(customerAccounts.email, 'legacy@example.test'))
      assert.equal(legacy!.credits, 10)
      assert.equal(legacy!.passwordHash, null)
    })
    await t.test('registration and login share a rate limit', async () => {
      let status = 0
      for (let i = 0; i < 21 && status !== 429; i++) status = (await send(i % 2 ? '/register' : '/login', {})).status
      assert.equal(status, 429)
      assert.equal((await send('/register', profile)).status, 429)
    })
  } finally { await new Promise<void>((resolve) => server.close(() => resolve())); await client.close() }
})

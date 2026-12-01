import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { eq } from 'drizzle-orm'
import { SignJWT, decodeJwt } from 'jose'
import { customerAccounts, customerSessions } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
const { createAccountStore } = await import('../src/account/store.js')
const { createAccountRouter } = await import('../src/account/router.js')
const { issueCustomerToken, verifyCustomerToken } = await import('../src/account/session.js')
const { testDatabase } = await import('./database.js')
const sha = (token: string) => createHash('sha256').update(token).digest('hex')
const profile = { name: 'Aarya', email: 'aarya@example.test', mobile: '+919876543210', password: 'Test-only-password-123!' }

test('JWT signature and fixed 12-hour expiry are enforced', async (t) => {
  const { token, expiresAt } = await issueCustomerToken('test-user')
  const payload = decodeJwt(token)
  assert.equal(payload.exp! - payload.iat!, 43200)
  assert.equal(expiresAt.getTime(), payload.exp! * 1000)
  assert.equal(await verifyCustomerToken(token), 'test-user')
  const forged = await new SignJWT({}).setProtectedHeader({ alg: 'HS256' }).setSubject('test-user')
    .setIssuer('solvix-api').setAudience('solvix-customer').setIssuedAt().setJti(randomUUID()).setExpirationTime('12h')
    .sign(new TextEncoder().encode('wrong-signing-secret-with-32-characters'))
  assert.equal(await verifyCustomerToken(forged), undefined)
  assert.equal(await verifyCustomerToken('not-a-jwt'), undefined)
  t.mock.timers.enable({ apis: ['Date'], now: expiresAt.getTime() })
  try { assert.equal(await verifyCustomerToken(token), undefined) }
  finally { t.mock.timers.reset() }
})

test('profile edits protect credentials, preserve trials and revoke other devices', async (t) => {
  const { db, client } = await testDatabase()
  const store = createAccountStore(db as unknown as Parameters<typeof createAccountStore>[0])
  const user = await store.register(profile, 7)
  const other = await store.register({ ...profile, name: 'Other', email: 'other@example.test' }, 0)
  const app = express().use(express.json()).use('/api/account', createAccountRouter(store))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/account`
  let cookie = '', csrf = ''
  const send = (path: string, body?: unknown, headers: Record<string, string> = {}) => fetch(`${base}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie, 'X-CSRF-Token': csrf, ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const edit = { name: 'Aarya Sharma', email: profile.email, mobile: '+919876543211', currentPassword: profile.password }
  try {
    assert.equal((await send('/profile', edit)).status, 401)
    const login = await send('/login', { email: profile.email, password: profile.password })
    assert.equal(login.status, 200)
    cookie = login.headers.getSetCookie()[0]!.split(';')[0]!
    const session = await login.json()
    csrf = session.csrfToken
    const secondLogin = await send('/login', { email: profile.email, password: profile.password }, { Cookie: '' })
    const otherDeviceCookie = secondLogin.headers.getSetCookie()[0]!.split(';')[0]!

    await t.test('CSRF, input validation and current password protect updates', async () => {
      assert.equal((await send('/profile', edit, { 'X-CSRF-Token': '' })).status, 403)
      assert.equal((await send('/profile', edit, { Origin: 'https://evil.example' })).status, 403)
      assert.equal((await send('/profile', { ...edit, credits: 1000 })).status, 400)
      assert.equal((await send('/profile', { ...edit, newPassword: 'short' })).status, 400)
      assert.equal((await send('/profile', { ...edit, currentPassword: 'incorrect' })).status, 403)
      assert.equal((await send('/profile', { ...edit, email: other.email })).status, 409)
      const [unchanged] = await db.select().from(customerAccounts).where(eq(customerAccounts.id, user.id))
      assert.equal(unchanged!.displayName, profile.name)
    })
    await t.test('name and mobile persist without resetting credits, trial or session expiry', async () => {
      const response = await send('/profile', edit)
      assert.equal(response.status, 200, await response.clone().text())
      const data = await response.json()
      assert.equal(data.reauthenticate, false)
      assert.equal(data.user.displayName, edit.name)
      assert.equal(data.user.mobile, edit.mobile)
      assert.equal(data.user.passwordHash, undefined)
      assert.equal(data.user.credits, 20)
      assert.equal(data.user.trialEndsAt, user.trialEndsAt!.toISOString())
      assert.equal((await (await send('/session')).json()).expiresAt, session.expiresAt)
    })
    await t.test('JWT expiry is rejected even when its database session has time left', async () => {
      const { token, expiresAt } = await issueCustomerToken(user.id)
      await store.createSession(user.id, sha(token), 'b'.repeat(64), new Date(expiresAt.getTime() + 86400000))
      assert.equal((await send('/session', undefined, { Cookie: `svx_customer=${token}` })).status, 200)
      t.mock.timers.enable({ apis: ['Date'], now: expiresAt.getTime() })
      try { assert.equal((await send('/session', undefined, { Cookie: `svx_customer=${token}` })).status, 401) }
      finally { t.mock.timers.reset() }
    })
    await t.test('email/password changes revoke all JWT sessions and require the new credentials', async () => {
      const response = await send('/profile', { ...edit, email: 'aarya.updated@example.test', newPassword: 'Updated-password-123!' })
      assert.equal(response.status, 200)
      assert.equal((await response.json()).reauthenticate, true)
      assert.match(response.headers.getSetCookie()[0]!, /Expires=Thu, 01 Jan 1970/)
      assert.equal((await send('/session')).status, 401)
      assert.equal((await send('/session', undefined, { Cookie: otherDeviceCookie })).status, 401)
      assert.equal((await db.select().from(customerSessions).where(eq(customerSessions.userId, user.id))).length, 0)
      await assert.rejects(store.signIn(profile.email, profile.password))
      await assert.rejects(store.signIn('aarya.updated@example.test', profile.password))
      const updated = await store.signIn('aarya.updated@example.test', 'Updated-password-123!')
      assert.equal(updated.id, user.id)
      assert.equal(updated.credits, 20)
    })
    await t.test('logout revokes the JWT rather than only clearing the browser cookie', async () => {
      const login = await send('/login', { email: 'aarya.updated@example.test', password: 'Updated-password-123!' })
      cookie = login.headers.getSetCookie()[0]!.split(';')[0]!
      csrf = (await login.json()).csrfToken
      assert.equal((await send('/logout', {})).status, 204)
      assert.equal((await send('/session')).status, 401)
    })
  } finally { await new Promise<void>((resolve) => server.close(() => resolve())); await client.close() }
})

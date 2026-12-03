import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import { eq } from 'drizzle-orm'
import { adminAuditEvents, adminSessions, adminUsers } from '../src/db/schema.js'
import { verifyPassword } from '../src/admin/password.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
const { createApp } = await import('../src/app.js')
const { createAdminStore } = await import('../src/admin/store.js')
const { testDatabase } = await import('./database.js')

test('admin API against disposable PostgreSQL: auth, permissions, queries, edits, audit and history', async (t) => {
  const { db, client } = await testDatabase()
  const store = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const server = createApp(undefined, store).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`
  const credentials = { email: 'admin@example.test', password: 'Test-only-password-123!' }
  let cookie = '',
    csrf = ''
  const send = (path: string, method = 'GET', body?: unknown, headers?: Record<string, string>) =>
    fetch(`${base}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
        'X-CSRF-Token': csrf,
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  try {
    await t.test('unauthenticated read and write endpoints are protected', async () => {
      for (const path of ['/session', '/overview', '/requests', '/content', '/resources/team']) {
        assert.equal((await send(path)).status, 401)
      }
      assert.equal(
        (await send('/requests/service/00000000-0000-4000-8000-000000000000', 'PATCH', {})).status,
        401,
      )
    })
    await t.test(
      'login rejects wrong passwords/origins, issues a hashed server session',
      async () => {
        assert.equal(
          (await send('/login', 'POST', { ...credentials, password: 'incorrect' })).status,
          401,
        )
        assert.equal(
          (await send('/login', 'POST', credentials, { Origin: 'https://untrusted.example' }))
            .status,
          403,
        )
        const response = await send('/login', 'POST', credentials)
        assert.equal(response.status, 200)
        assert.match(response.headers.get('set-cookie')!, /HttpOnly/)
        assert.match(response.headers.get('set-cookie')!, /SameSite=Lax/)
        cookie = response.headers.get('set-cookie')!.split(';')[0]!
        const data = await response.json()
        csrf = data.csrfToken
        assert.equal(data.user.passwordHash, undefined)
        assert.match(csrf, /^[a-f0-9]{64}$/)
        const sessions = await db.select().from(adminSessions)
        assert.equal(sessions.length, 1)
        assert.notEqual(sessions[0]!.tokenHash, cookie.split('=')[1])
        assert.equal((await send('/session')).status, 200)
      },
    )
    await t.test('overview aggregates and union inbox queries execute correctly', async () => {
      const response = await send('/overview')
      assert.equal(response.status, 200)
      const data = await response.json()
      assert.equal(data.totals.total, 25)
      assert.equal(data.totals.new, 23)
      assert.equal(data.totals.active, 2)
      assert.equal(data.totals.urgent, 1)
      assert.equal(data.daily.length, 14)
      assert.equal(
        data.daily.reduce((sum: number, day: { count: number }) => sum + day.count, 0),
        25,
      )
      const list = await (await send('/requests')).json()
      assert.equal(list.items.length, 20)
      assert.equal(list.total, 25)
      const page2 = await (await send('/requests?page=2')).json()
      assert.equal(page2.items.length, 5)
      assert.equal((await (await send('/requests?kind=investor&status=contacted')).json()).total, 1)
      assert.equal((await (await send('/requests?view=active')).json()).total, 2)
      assert.equal((await (await send('/requests?view=urgent')).json()).total, 1)
      assert.equal((await (await send('/requests?view=today')).json()).total, 25)
      assert.equal((await (await send('/requests?search=Aarav')).json()).total, 1)
      assert.equal((await (await send('/requests?search=%25')).json()).total, 0)
      assert.equal((await (await send('/requests?search=%27%20OR%201%3D1--')).json()).total, 0)
      assert.equal((await send('/requests?pageSize=10000')).status, 400)
    })
    await t.test('CSRF, optimistic concurrency, and transactional status audit', async () => {
      const item = (await (await send('/requests?search=Aarav')).json()).items[0]
      const path = `/requests/service/${item.id}`
      const body = { status: 'scheduled', expectedStatus: 'new' }
      assert.equal((await send(path, 'PATCH', body, { 'X-CSRF-Token': '' })).status, 403)
      assert.equal(
        (await send(path, 'PATCH', body, { 'X-CSRF-Token': 'é'.repeat(64) })).status,
        403,
      )
      assert.equal((await send(path, 'PATCH', body)).status, 200)
      assert.equal((await send(path, 'PATCH', body)).status, 409)
      assert.equal(
        (await (await send('/requests?search=Aarav')).json()).items[0].status,
        'scheduled',
      )
      const events = await db.select().from(adminAuditEvents)
      assert.equal(events.length, 1)
      assert.equal(events[0]!.actor, credentials.email)
      assert.deepEqual(events[0]!.data, { from: 'new', to: 'scheduled' })
    })
    await t.test('content saves keep revisions and reject stale updates', async () => {
      const initial = {
        value: { title: 'First version' },
        published: false,
        expectedUpdatedAt: null,
      }
      assert.equal((await send('/content/hero.title', 'PUT', initial)).status, 200)
      assert.equal((await send('/content/hero.title', 'PUT', initial)).status, 409)
      const block = (await (await send('/content')).json()).items[0]
      assert.equal(
        (
          await send('/content/hero.title', 'PUT', {
            ...initial,
            value: { title: 'Second version' },
            published: false,
            expectedUpdatedAt: block.updatedAt,
          })
        ).status,
        200,
      )
      const history = await (await send('/content/hero.title/revisions')).json()
      assert.deepEqual(history.items[0].value, initial.value)
      assert.equal(
        (
          await send('/content/hero.title', 'PUT', {
            ...initial,
            expectedUpdatedAt: '2000-01-01T00:00:00Z',
          })
        ).status,
        409,
      )
    })
    await t.test(
      'administrators can create accounts without exposing secrets or replacing existing users',
      async () => {
        const input = {
          displayName: '  New Administrator  ',
          email: 'NEW.ADMIN@example.test',
          password: 'New-admin-test-password!',
        }
        assert.equal((await send('/users', 'POST', input, { Cookie: '' })).status, 401)
        assert.equal((await send('/users', 'POST', input, { 'X-CSRF-Token': '' })).status, 403)
        for (const invalid of [
          { ...input, displayName: ' ' },
          { ...input, email: 'invalid' },
          { ...input, password: 'short' },
          { ...input, role: 'admin' },
        ])
          assert.equal((await send('/users', 'POST', invalid)).status, 400)
        const response = await send('/users', 'POST', input)
        assert.equal(response.status, 201)
        const body = await response.json()
        assert.equal(body.user.email, 'new.admin@example.test')
        assert.equal(body.user.displayName, 'New Administrator')
        assert.equal(body.user.role, 'admin')
        assert.doesNotMatch(JSON.stringify(body), /password|hash|csrf|token/i)
        assert.equal(
          (await send('/users', 'POST', { ...input, email: 'new.admin@example.test' })).status,
          409,
        )
        const [saved] = await db
          .select()
          .from(adminUsers)
          .where(eq(adminUsers.email, 'new.admin@example.test'))
        assert.equal(await verifyPassword(input.password, saved!.passwordHash), true)
        const events = await db
          .select()
          .from(adminAuditEvents)
          .where(eq(adminAuditEvents.action, 'admin.user_created'))
        assert.equal(events.length, 1)
        assert.equal(events[0]!.actor, credentials.email)
        assert.equal(events[0]!.entity, 'new.admin@example.test')
        assert.deepEqual(events[0]!.data, { role: 'admin' })
        const login = await send(
          '/login',
          'POST',
          { email: 'new.admin@example.test', password: input.password },
          { Cookie: '' },
        )
        assert.equal(login.status, 200)
        const newCookie = login.headers.get('set-cookie')!.split(';')[0]!
        const newCsrf = (await login.json()).csrfToken
        assert.equal((await send('/overview', 'GET', undefined, { Cookie: newCookie })).status, 200)
        await send('/logout', 'POST', {}, { Cookie: newCookie, 'X-CSRF-Token': newCsrf })
      },
    )
    await t.test(
      'news records support validated creation, updates, duplicates, and stale-edit protection',
      async () => {
        const input = {
          topic: 'solar',
          title: 'A test energy headline',
          url: 'https://example.test/news/solar',
          source: 'Test Publisher',
          summary: 'Test summary',
          publishedAt: '2026-11-29T10:30:00.000Z',
          active: true,
          sortOrder: 0,
        }
        assert.equal((await send('/resources/news', 'POST', input, { Cookie: '' })).status, 401)
        assert.equal(
          (await send('/resources/news', 'POST', input, { 'X-CSRF-Token': '' })).status,
          403,
        )
        for (const invalid of [
          { ...input, title: ' ' },
          { ...input, url: 'javascript:alert(1)' },
          { ...input, publishedAt: 'invalid' },
          { ...input, sortOrder: -1 },
          { ...input, id: 'forged' },
        ]) {
          assert.equal((await send('/resources/news', 'POST', invalid)).status, 400)
        }
        assert.equal((await send('/resources/news', 'POST', input)).status, 201)
        assert.equal((await send('/resources/news', 'POST', input)).status, 409)
        const original = (await (await send('/resources/news')).json()).items[0]
        assert.match(original.version, /^[a-f0-9]{32}$/)
        const update = {
          ...input,
          topic: 'policy',
          title: 'Updated headline',
          active: false,
          expectedVersion: original.version,
        }
        assert.equal((await send(`/resources/news/${original.id}`, 'PATCH', input)).status, 400)
        assert.equal((await send(`/resources/news/${original.id}`, 'PATCH', update)).status, 200)
        assert.equal((await send(`/resources/news/${original.id}`, 'PATCH', update)).status, 409)
        const updated = (await (await send('/resources/news')).json()).items[0]
        assert.equal(updated.title, 'Updated headline')
        assert.equal(updated.topic, 'policy')
        assert.equal(updated.active, false)
        assert.equal(updated.publishedAt, input.publishedAt)
        assert.equal(updated.fetchedAt, original.fetchedAt)
        const other = { ...input, url: 'https://example.test/news/other' }
        assert.equal((await send('/resources/news', 'POST', other)).status, 201)
        const second = (await (await send('/resources/news')).json()).items.find(
          (row: { url: string }) => row.url === other.url,
        )
        assert.equal(
          (
            await send(`/resources/news/${second.id}`, 'PATCH', {
              ...input,
              expectedVersion: second.version,
            })
          ).status,
          409,
        )
        const events = await db
          .select()
          .from(adminAuditEvents)
          .where(eq(adminAuditEvents.action, 'news.saved'))
        assert.equal(events.length, 3)
        assert.equal(events[0]!.actor, credentials.email)
      },
    )
    await t.test(
      'calculator snapshots support object validation and version-checked updates',
      async () => {
        const input = {
          kind: 'solar',
          inputs: { bill: 3000, tariff: 8 },
          results: { kw: 3.5 },
          sessionId: null,
        }
        for (const invalid of [
          { ...input, inputs: [] },
          { ...input, results: null },
          { ...input, kind: 'invalid' },
          { ...input, sessionId: 'a'.repeat(65) },
          { ...input, createdAt: 'forged' },
        ]) {
          assert.equal((await send('/resources/calculator', 'POST', invalid)).status, 400)
        }
        assert.equal((await send('/resources/calculator', 'POST', input)).status, 201)
        const original = (await (await send('/resources/calculator')).json()).items[0]
        assert.deepEqual(original.inputs, input.inputs)
        const update = {
          kind: 'battery',
          inputs: { loadKw: 2, hours: 4 },
          results: { capacityKwh: 10 },
          sessionId: 'manual-entry',
          expectedVersion: original.version,
        }
        assert.equal(
          (await send(`/resources/calculator/${original.id}`, 'PATCH', update)).status,
          200,
        )
        assert.equal(
          (await send(`/resources/calculator/${original.id}`, 'PATCH', update)).status,
          409,
        )
        assert.equal(
          (
            await send(
              '/resources/calculator/00000000-0000-4000-8000-000000000000',
              'PATCH',
              update,
            )
          ).status,
          409,
        )
        const updated = (await (await send('/resources/calculator')).json()).items[0]
        assert.equal(updated.kind, 'battery')
        assert.deepEqual(updated.results, update.results)
        assert.equal(updated.createdAt, original.createdAt)
        const events = await db
          .select()
          .from(adminAuditEvents)
          .where(eq(adminAuditEvents.action, 'calculator.saved'))
        assert.equal(events.length, 2)
      },
    )
    await t.test('safe resource projections and editor permissions', async () => {
      const team = await (await send('/resources/team')).json()
      assert.equal(team.items.length, 3)
      assert.doesNotMatch(JSON.stringify(team), /passwordHash|password_hash|csrfToken|tokenHash/)
      for (const kind of ['news', 'calculator', 'panels'])
        assert.equal((await send(`/resources/${kind}`)).status, 200)
      const login = await send('/login', 'POST', { ...credentials, email: 'editor@example.test' })
      const editorCookie = login.headers.get('set-cookie')!.split(';')[0]!
      const editorCsrf = (await login.json()).csrfToken
      const headers = { Cookie: editorCookie, 'X-CSRF-Token': editorCsrf }
      assert.equal((await send('/requests', 'GET', undefined, headers)).status, 200)
      assert.equal((await send('/resources/team', 'GET', undefined, headers)).status, 403)
      for (const kind of ['news', 'calculator']) {
        assert.equal((await send(`/resources/${kind}`, 'POST', {}, headers)).status, 403)
        assert.equal(
          (
            await send(
              `/resources/${kind}/00000000-0000-4000-8000-000000000000`,
              'PATCH',
              {},
              headers,
            )
          ).status,
          403,
        )
      }
      assert.equal(
        (
          await send(
            '/users',
            'POST',
            {
              displayName: 'Not allowed',
              email: 'blocked@example.test',
              password: 'Test-password-123!',
            },
            headers,
          )
        ).status,
        403,
      )
      assert.equal(
        (
          await send(
            '/content/test',
            'PUT',
            { value: {}, published: false, expectedUpdatedAt: null },
            headers,
          )
        ).status,
        403,
      )
      assert.equal((await send('/logout', 'POST', {}, headers)).status, 204)
      assert.equal((await send('/session', 'GET', undefined, headers)).status, 401)
    })
    await t.test('expired sessions cannot read admin records', async () => {
      await db
        .update(adminSessions)
        .set({ expiresAt: new Date('2000-01-01') })
        .where(eq(adminSessions.csrfToken, csrf))
      assert.equal((await send('/requests')).status, 401)
    })
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    )
    await client.close()
  }
})

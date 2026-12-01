import assert from 'node:assert/strict'
import test from 'node:test'
import { eq } from 'drizzle-orm'
import { adminConfigSchema } from '../src/admin/config.js'
import { adminSessions, adminUsers } from '../src/db/schema.js'
import { verifyPassword } from '../src/admin/password.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
const { syncEnvironmentAdmin } = await import('../src/admin/bootstrap.js')
const { testDatabase } = await import('./database.js')

test('environment admin configuration requires a complete, valid credential pair', () => {
  assert.equal(adminConfigSchema.safeParse({}).success, true)
  assert.equal(adminConfigSchema.safeParse({ ADMIN_EMAIL: '', ADMIN_PASSWORD: '' }).success, true)
  assert.equal(adminConfigSchema.safeParse({ ADMIN_EMAIL: 'owner@example.test' }).success, false)
  assert.equal(
    adminConfigSchema.safeParse({ ADMIN_PASSWORD: 'Valid-test-password!' }).success,
    false,
  )
  assert.equal(
    adminConfigSchema.safeParse({ ADMIN_EMAIL: 'invalid', ADMIN_PASSWORD: 'Valid-test-password!' })
      .success,
    false,
  )
  assert.equal(
    adminConfigSchema.safeParse({ ADMIN_EMAIL: 'owner@example.test', ADMIN_PASSWORD: 'short' })
      .success,
    false,
  )
})

test('environment admin creation, repeat startup, password rotation, and session revocation', async () => {
  const { db, client } = await testDatabase()
  const database = db as unknown as Parameters<typeof syncEnvironmentAdmin>[1]
  const config = {
    ADMIN_EMAIL: 'OWNER@example.test',
    ADMIN_PASSWORD: 'Original-test-password!',
    ADMIN_NAME: 'Site Owner',
  }
  const account = async () =>
    (await db.select().from(adminUsers).where(eq(adminUsers.email, 'owner@example.test')))[0]!
  try {
    assert.equal(await syncEnvironmentAdmin({}, database), 'skipped')
    assert.equal(await syncEnvironmentAdmin(config, database), 'created')
    const original = await account()
    assert.equal(original.role, 'admin')
    assert.equal(original.displayName, 'Site Owner')
    assert.notEqual(original.passwordHash, config.ADMIN_PASSWORD)
    assert.equal(await verifyPassword(config.ADMIN_PASSWORD, original.passwordHash), true)
    await db
      .insert(adminSessions)
      .values({
        userId: original.id,
        tokenHash: 'a'.repeat(64),
        csrfToken: 'b'.repeat(64),
        expiresAt: new Date(Date.now() + 60000),
      })

    assert.equal(await syncEnvironmentAdmin(config, database), 'unchanged')
    assert.equal((await account()).passwordHash, original.passwordHash)
    assert.equal((await db.select().from(adminSessions)).length, 1)
    assert.equal(
      await syncEnvironmentAdmin({ ...config, ADMIN_NAME: 'Updated Owner' }, database),
      'updated',
    )
    assert.equal((await db.select().from(adminSessions)).length, 1)

    const newPassword = 'Replacement-test-password!'
    assert.equal(
      await syncEnvironmentAdmin({ ...config, ADMIN_PASSWORD: newPassword }, database),
      'updated',
    )
    const updated = await account()
    assert.equal(updated.id, original.id)
    assert.equal(await verifyPassword(config.ADMIN_PASSWORD, updated.passwordHash), false)
    assert.equal(await verifyPassword(newPassword, updated.passwordHash), true)
    assert.equal((await db.select().from(adminSessions)).length, 0)
    assert.equal((await db.select().from(adminUsers)).length, 3)
    await assert.rejects(syncEnvironmentAdmin({ ADMIN_EMAIL: 'owner@example.test' }, database))
    assert.equal((await account()).passwordHash, updated.passwordHash)

    const [editor] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, 'editor@example.test'))
    await db
      .insert(adminSessions)
      .values({
        userId: editor!.id,
        tokenHash: 'c'.repeat(64),
        csrfToken: 'd'.repeat(64),
        expiresAt: new Date(Date.now() + 60000),
      })
    assert.equal(
      await syncEnvironmentAdmin(
        { ADMIN_EMAIL: 'editor@example.test', ADMIN_PASSWORD: 'Test-only-password-123!' },
        database,
      ),
      'updated',
    )
    assert.equal(
      (await db.select().from(adminUsers).where(eq(adminUsers.id, editor!.id)))[0]!.role,
      'admin',
    )
    assert.equal((await db.select().from(adminSessions)).length, 0)
  } finally {
    await client.close()
  }
})

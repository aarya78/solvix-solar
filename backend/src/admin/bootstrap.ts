import { eq } from 'drizzle-orm'
import { db as productionDb } from '../db/index.js'
import { adminSessions, adminUsers } from '../db/schema.js'
import { adminConfigSchema } from './config.js'
import { hashPassword, verifyPassword } from './password.js'

/** Synchronize only the account explicitly selected by the server environment. */
export async function syncEnvironmentAdmin(config: unknown, db = productionDb) {
  const {
    ADMIN_EMAIL: email,
    ADMIN_PASSWORD: password,
    ADMIN_NAME: displayName,
  } = adminConfigSchema.parse(config)
  if (!email || !password) return 'skipped'

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .for('update')
    if (!existing) {
      const inserted = await tx
        .insert(adminUsers)
        .values({
          email,
          displayName,
          role: 'admin',
          passwordHash: await hashPassword(password),
        })
        .onConflictDoNothing()
        .returning({ id: adminUsers.id })
      if (!inserted.length) throw new Error('Concurrent admin setup detected. Restart the backend.')
      return 'created'
    }

    const passwordChanged = !(await verifyPassword(password, existing.passwordHash))
    const roleChanged = existing.role !== 'admin'
    if (!passwordChanged && !roleChanged && existing.displayName === displayName) return 'unchanged'

    await tx
      .update(adminUsers)
      .set({
        displayName,
        role: 'admin',
        ...(passwordChanged ? { passwordHash: await hashPassword(password) } : {}),
      })
      .where(eq(adminUsers.id, existing.id))
    if (passwordChanged || roleChanged) {
      await tx.delete(adminSessions).where(eq(adminSessions.userId, existing.id))
    }
    return 'updated'
  })
}

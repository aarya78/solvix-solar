import { z } from 'zod'
import { db, pool } from '../db/index.js'
import { adminUsers } from '../db/schema.js'
import { hashPassword } from './password.js'

const input = z
  .object({
    ADMIN_EMAIL: z
      .email()
      .max(200)
      .transform((s) => s.toLowerCase()),
    ADMIN_PASSWORD: z.string().min(12).max(256),
    ADMIN_NAME: z.string().trim().min(1).max(160).default('Solvix Admin'),
    ADMIN_ROLE: z.enum(['admin', 'editor']).default('admin'),
  })
  .safeParse(process.env)

try {
  if (!input.success)
    throw new Error(
      'Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters). Optional: ADMIN_NAME, ADMIN_ROLE.',
    )
  const {
    ADMIN_EMAIL: email,
    ADMIN_PASSWORD: password,
    ADMIN_NAME: displayName,
    ADMIN_ROLE: role,
  } = input.data
  const rows = await db
    .insert(adminUsers)
    .values({ email, passwordHash: await hashPassword(password), displayName, role })
    .onConflictDoNothing()
    .returning({ id: adminUsers.id })
  if (!rows.length) throw new Error('This admin email already exists. No account was overwritten.')
  console.log(`Created ${role} account for ${email}. No password was logged.`)
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unable to create account.')
  process.exitCode = 1
} finally {
  await pool.end()
}

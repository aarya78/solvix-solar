import { db, pool } from '../db/index.js'
import { adminUsers } from '../db/schema.js'
import { hashPassword } from '../account/password.js'
import { roles, type Role } from './policy.js'

/**
 * Creates or updates an admin user from ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME and ADMIN_ROLE.
 * Run with: npm run admin:create. The password is never printed.
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD ?? ''
  const displayName = process.env.ADMIN_NAME?.trim() || 'Solvix Admin'
  const role = (process.env.ADMIN_ROLE ?? 'admin') as Role
  if (!email || !email.includes('@')) throw new Error('Set ADMIN_EMAIL to the admin email address.')
  if (password.length < 12) throw new Error('Set ADMIN_PASSWORD to at least 12 characters.')
  if (!roles.includes(role)) throw new Error(`ADMIN_ROLE must be one of: ${roles.join(', ')}.`)

  const passwordHash = await hashPassword(password)
  await db.insert(adminUsers).values({ email, displayName, role, passwordHash, active: true })
    .onConflictDoUpdate({ target: adminUsers.email, set: { displayName, role, passwordHash, active: true } })
  console.log(`Admin user ready: ${email} (${role}).`)
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Could not create the admin user.')
    process.exitCode = 1
  })
  .finally(() => pool.end())

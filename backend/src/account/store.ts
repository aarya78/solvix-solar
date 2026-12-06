import { and, eq, gt, isNull, sql } from 'drizzle-orm'
import { db as productionDb } from '../db/index.js'
import { customerAccounts as accounts, customerSessions as sessions, creditSubmissions as submissions } from '../db/schema.js'
import { calculate, type ToolSubmission } from './validation.js'
import { hashPassword, verifyPassword } from './password.js'

const dummyHash = hashPassword('customer-timing-placeholder')
export class AccountError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

export function createAccountStore(db: typeof productionDb = productionDb) {
  return {
    async register(profile: { email: string; name: string; mobile: string; password: string }, trialDays: number) {
      const email = profile.email.toLowerCase()
      const [user] = await db.insert(accounts).values({
        email, displayName: profile.name, mobile: profile.mobile, passwordHash: await hashPassword(profile.password),
        trialEndsAt: trialDays ? new Date(Date.now() + trialDays * 86400000) : null,
      }).onConflictDoNothing().returning()
      if (!user) throw new AccountError(409, 'This email is already registered. Log in or contact Solvix support.')
      return user
    },
    async signIn(email: string, password: string) {
      const [user] = await db.select().from(accounts).where(eq(accounts.email, email.toLowerCase()))
      const valid = await verifyPassword(password, user?.passwordHash ?? await dummyHash)
      if (!user?.passwordHash || !valid) throw new AccountError(401, 'Email or password is incorrect.')
      if (user.disabledAt) throw new AccountError(403, 'This account is disabled. Contact Solvix support.')
      return user
    },
    async createSession(userId: string, tokenHash: string, csrfToken: string, expiresAt: Date) {
      await db.delete(sessions).where(sql`${sessions.expiresAt} <= now()`)
      await db.insert(sessions).values({ userId, tokenHash, csrfToken, expiresAt })
      await db.update(accounts).set({ lastLoginAt: new Date() }).where(eq(accounts.id, userId))
    },
    async session(tokenHash: string) {
      const [row] = await db.select({ user: accounts, csrfToken: sessions.csrfToken, expiresAt: sessions.expiresAt }).from(sessions)
        .innerJoin(accounts, eq(accounts.id, sessions.userId))
        .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date()), isNull(accounts.disabledAt)))
      return row
    },
    async logout(tokenHash: string) { await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash)) },
    async updateProfile(userId: string, input: { name: string; email: string; mobile: string; currentPassword: string; newPassword?: string }) {
      try {
        return await db.transaction(async (tx) => {
          const [existing] = await tx.select().from(accounts).where(eq(accounts.id, userId)).for('update')
          if (!existing?.passwordHash || !await verifyPassword(input.currentPassword, existing.passwordHash)) {
            throw new AccountError(403, 'Your current password is incorrect.')
          }
          const reauthenticate = input.email !== existing.email || !!input.newPassword
          const [user] = await tx.update(accounts).set({ displayName: input.name, email: input.email, mobile: input.mobile,
            ...(input.newPassword ? { passwordHash: await hashPassword(input.newPassword) } : {}),
          }).where(eq(accounts.id, userId)).returning()
          // Changed credentials invalidate every device, including the current JWT.
          if (reauthenticate) await tx.delete(sessions).where(eq(sessions.userId, userId))
          return { user: user!, reauthenticate }
        })
      } catch (error) {
        const databaseError = error as { code?: string; cause?: { code?: string } }
        if (databaseError.code === '23505' || databaseError.cause?.code === '23505') {
          throw new AccountError(409, 'This email is already registered. Use another email.')
        }
        throw error
      }
    },
    async submit(userId: string, submission: ToolSubmission) {
      return db.transaction(async (tx) => {
        const [user] = await tx.select().from(accounts).where(eq(accounts.id, userId)).for('update')
        if (!user) throw new AccountError(401, 'Sign in again to continue.')
        const [previous] = await tx.select().from(submissions).where(eq(submissions.id, submission.id))
        if (previous) {
          const [same] = await tx.select({ id: submissions.id }).from(submissions).where(and(
            eq(submissions.id, submission.id), eq(submissions.userId, userId), eq(submissions.tool, submission.tool),
            sql`${submissions.inputs} = ${JSON.stringify(submission.inputs)}::jsonb`,
          ))
          if (!same) throw new AccountError(409, 'Submission reference already used. Submit again with a new reference.')
          return { user, results: previous.results }
        }
        if (user.trialEndsAt && user.trialEndsAt <= new Date()) throw new AccountError(402, 'Your free trial has ended. Subscribe to get Premium.')
        if (user.credits < 5) throw new AccountError(402, 'Your free trial credits have ended. Subscribe to get Premium.')
        const results = calculate(submission)
        await tx.insert(submissions).values({ ...submission, userId, results })
        const [updated] = await tx.update(accounts).set({ credits: sql`${accounts.credits} - 5` })
          .where(eq(accounts.id, userId)).returning()
        return { user: updated!, results }
      })
    },
  }
}
export type AccountStore = ReturnType<typeof createAccountStore>
export const accountStore = createAccountStore()

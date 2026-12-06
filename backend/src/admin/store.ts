import { and, asc, count, desc, eq, gt, gte, ilike, isNotNull, isNull, lt, or, sql, type SQL } from 'drizzle-orm'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { db as productionDb } from '../db/index.js'
import * as s from '../db/schema.js'
import { blockKeys, contentDefaults, isPublicBlock, validateBlock, type BlockKey } from '../cms/catalog.js'
import { hashPassword, verifyPassword } from '../account/password.js'
import { editorSubmissionFields, exportLimit, pick, submissionKinds, type CustomerQuery, type ListQuery, type Role, type SubmissionKind } from './policy.js'

export class AdminError extends Error {
  constructor(public status: number, message: string) { super(message) }
}

type RequestStatus = (typeof s.requestStatus.enumValues)[number]
type SubmissionTable = typeof s.serviceRequests
type Page = Pick<ListQuery, 'page' | 'pageSize'>

const dummyHash = hashPassword('admin-timing-placeholder')
const pattern = (q: string) => `%${q.replace(/[\\%_]/g, '\\$&')}%`
const pageWindow = (query: Page) => ({ limit: query.pageSize, offset: (query.page - 1) * query.pageSize })
const pageResult = <T>(items: T[], total: number, query: Page) => ({ items, total, page: query.page, pageSize: query.pageSize })

const submissionTables: Record<SubmissionKind, SubmissionTable> = {
  service: s.serviceRequests,
  investor: s.investorRequests as unknown as SubmissionTable,
  enquiry: s.contactEnquiries as unknown as SubmissionTable,
}

/** Personal columns are searched by admins only. Editors can search the reference alone. */
function searchColumns(kind: SubmissionKind, role: Role, q: string): SQL[] {
  const value = pattern(q)
  const ref = submissionTables[kind].ref
  if (role !== 'admin') return [ilike(ref, value)]
  switch (kind) {
    case 'service': {
      const t = s.serviceRequests
      return [ilike(t.ref, value), ilike(t.name, value), ilike(t.phone, value), ilike(t.address, value)]
    }
    case 'investor': {
      const t = s.investorRequests
      return [ilike(t.ref, value), ilike(t.name, value), ilike(t.phone, value), ilike(t.email, value), ilike(t.organisation, value)]
    }
    case 'enquiry': {
      const t = s.contactEnquiries
      return [ilike(t.ref, value), ilike(t.name, value), ilike(t.phone, value)]
    }
  }
}

function submissionWhere(kind: SubmissionKind, role: Role, query: Partial<ListQuery>) {
  const table = submissionTables[kind]
  const search = query.q ? or(...searchColumns(kind, role, query.q)) : undefined
  return and(search, query.status ? eq(table.status, query.status) : undefined)
}

const calculationCount = sql<number>`(select count(*)::int from "credit_submissions" as cs where cs."user_id" = "customer_accounts"."id")`
const customerSortColumns = {
  registered: s.customerAccounts.createdAt,
  lastLogin: s.customerAccounts.lastLoginAt,
  name: s.customerAccounts.displayName,
  email: s.customerAccounts.email,
  credits: s.customerAccounts.credits,
  calculations: calculationCount,
  status: s.customerAccounts.disabledAt,
} as const

function customerWhere(role: Role, query: CustomerQuery) {
  const conditions: SQL[] = []
  const search = query.q && role === 'admin'
    ? or(ilike(s.customerAccounts.email, pattern(query.q)), ilike(s.customerAccounts.displayName, pattern(query.q)), ilike(s.customerAccounts.mobile, pattern(query.q)))
    : undefined
  if (search) conditions.push(search)
  if (query.status === 'active') conditions.push(isNull(s.customerAccounts.disabledAt))
  if (query.status === 'disabled') conditions.push(isNotNull(s.customerAccounts.disabledAt))
  if (query.from) conditions.push(gte(s.customerAccounts.createdAt, new Date(`${query.from}T00:00:00.000Z`)))
  if (query.to) conditions.push(lt(s.customerAccounts.createdAt, new Date(new Date(`${query.to}T00:00:00.000Z`).getTime() + 86400000)))
  return conditions.length ? and(...conditions) : undefined
}

const customerStatus = (disabledAt: Date | null) => (disabledAt ? 'disabled' : 'active')

export function createAdminStore(db: typeof productionDb = productionDb) {
  return {
    async signIn(email: string, password: string) {
      const [user] = await db.select().from(s.adminUsers).where(eq(s.adminUsers.email, email.toLowerCase()))
      const valid = await verifyPassword(password, user?.passwordHash ?? await dummyHash)
      if (!user || !valid || !user.active) throw new AdminError(401, 'Email or password is incorrect.')
      return user
    },
    async touchLogin(userId: string) {
      await db.update(s.adminUsers).set({ lastLoginAt: new Date() }).where(eq(s.adminUsers.id, userId))
    },
    async createSession(userId: string, tokenHash: string, csrfToken: string, expiresAt: Date) {
      await db.delete(s.adminSessions).where(sql`${s.adminSessions.expiresAt} <= now()`)
      await db.insert(s.adminSessions).values({ userId, tokenHash, csrfToken, expiresAt })
    },
    async session(tokenHash: string) {
      const [row] = await db.select({
        id: s.adminUsers.id, email: s.adminUsers.email, displayName: s.adminUsers.displayName, role: s.adminUsers.role,
        csrfToken: s.adminSessions.csrfToken, expiresAt: s.adminSessions.expiresAt,
      }).from(s.adminSessions)
        .innerJoin(s.adminUsers, eq(s.adminUsers.id, s.adminSessions.userId))
        .where(and(eq(s.adminSessions.tokenHash, tokenHash), gt(s.adminSessions.expiresAt, new Date()), eq(s.adminUsers.active, true)))
      return row
    },
    async logout(tokenHash: string) {
      await db.delete(s.adminSessions).where(eq(s.adminSessions.tokenHash, tokenHash))
    },

    async audit(actor: string, action: string, entity: string, data: Record<string, unknown>) {
      await db.insert(s.adminAuditEvents).values({ actor, action, entity, data })
    },
    async listAudit(query: Page & { q?: string }) {
      const filter = query.q
        ? or(ilike(s.adminAuditEvents.action, pattern(query.q)), ilike(s.adminAuditEvents.actor, pattern(query.q)), ilike(s.adminAuditEvents.entity, pattern(query.q)))
        : undefined
      const { limit, offset } = pageWindow(query)
      const [items, [total]] = await Promise.all([
        db.select().from(s.adminAuditEvents).where(filter).orderBy(desc(s.adminAuditEvents.createdAt)).limit(limit).offset(offset),
        db.select({ total: count() }).from(s.adminAuditEvents).where(filter),
      ])
      return pageResult(items, total?.total ?? 0, query)
    },

    async summary() {
      const counts = await Promise.all(submissionKinds.map(async (kind) => {
        const table = submissionTables[kind]
        const rows = await db.select({ status: table.status, total: count() }).from(table).groupBy(table.status)
        return [kind, Object.fromEntries(rows.map((row) => [row.status, row.total]))] as const
      }))
      return Object.fromEntries(counts)
    },

    async listSubmissions(kind: SubmissionKind, role: Role, query: ListQuery) {
      const table = submissionTables[kind]
      const where = submissionWhere(kind, role, query)
      const { limit, offset } = pageWindow(query)
      const [rows, [total]] = await Promise.all([
        db.select().from(table).where(where).orderBy(desc(table.createdAt)).limit(limit).offset(offset),
        db.select({ total: count() }).from(table).where(where),
      ])
      return pageResult(rows.map((row) => role === 'admin' ? row : pick(row, editorSubmissionFields[kind])), total?.total ?? 0, query)
    },
    async exportSubmissions(kind: SubmissionKind, query: ListQuery) {
      const table = submissionTables[kind]
      return db.select().from(table).where(submissionWhere(kind, 'admin', query)).orderBy(desc(table.createdAt)).limit(exportLimit)
    },
    async updateSubmissionStatus(kind: SubmissionKind, id: string, status: RequestStatus) {
      const table = submissionTables[kind]
      return db.transaction(async (tx) => {
        const [current] = await tx.select({ status: table.status }).from(table).where(eq(table.id, id)).for('update')
        if (!current) throw new AdminError(404, 'Request not found.')
        await tx.update(table).set({ status }).where(eq(table.id, id))
        return { from: current.status, to: status }
      })
    },

    async listCustomers(role: Role, query: CustomerQuery) {
      const where = customerWhere(role, query)
      const sortColumn = customerSortColumns[query.sort]
      const order = query.dir === 'asc' ? asc(sortColumn) : desc(sortColumn)
      const base = {
        id: s.customerAccounts.id, credits: s.customerAccounts.credits, trialEndsAt: s.customerAccounts.trialEndsAt,
        createdAt: s.customerAccounts.createdAt, lastLoginAt: s.customerAccounts.lastLoginAt,
        disabledAt: s.customerAccounts.disabledAt, calculations: calculationCount,
      }
      const columns = role === 'admin'
        ? { ...base, displayName: s.customerAccounts.displayName, email: s.customerAccounts.email, mobile: s.customerAccounts.mobile }
        : base
      const { limit, offset } = pageWindow(query)
      const [rows, [total]] = await Promise.all([
        db.select(columns).from(s.customerAccounts).where(where).orderBy(order, desc(s.customerAccounts.createdAt)).limit(limit).offset(offset),
        db.select({ total: count() }).from(s.customerAccounts).where(where),
      ])
      const items = rows.map(({ disabledAt, ...row }) => ({ ...row, status: customerStatus(disabledAt) }))
      return pageResult(items, total?.total ?? 0, query)
    },
    async exportCustomers(query: CustomerQuery) {
      const rows = await db.select({
        id: s.customerAccounts.id, displayName: s.customerAccounts.displayName, email: s.customerAccounts.email,
        mobile: s.customerAccounts.mobile, credits: s.customerAccounts.credits, trialEndsAt: s.customerAccounts.trialEndsAt,
        createdAt: s.customerAccounts.createdAt, lastLoginAt: s.customerAccounts.lastLoginAt,
        disabledAt: s.customerAccounts.disabledAt, calculations: calculationCount,
      }).from(s.customerAccounts).where(customerWhere('admin', query))
        .orderBy(query.dir === 'asc' ? asc(customerSortColumns[query.sort]) : desc(customerSortColumns[query.sort]), desc(s.customerAccounts.createdAt))
        .limit(exportLimit)
      return rows.map(({ disabledAt, ...row }) => ({ ...row, status: customerStatus(disabledAt) }))
    },
    async customerDetail(id: string) {
      const [row] = await db.select({
        id: s.customerAccounts.id, displayName: s.customerAccounts.displayName, email: s.customerAccounts.email,
        mobile: s.customerAccounts.mobile, credits: s.customerAccounts.credits, trialEndsAt: s.customerAccounts.trialEndsAt,
        createdAt: s.customerAccounts.createdAt, lastLoginAt: s.customerAccounts.lastLoginAt,
        disabledAt: s.customerAccounts.disabledAt, calculations: calculationCount,
      }).from(s.customerAccounts).where(eq(s.customerAccounts.id, id))
      if (!row) throw new AdminError(404, 'Customer not found.')
      const { disabledAt, ...profile } = row
      return { ...profile, status: customerStatus(disabledAt) }
    },
    async customerCalculations(id: string) {
      return db.select({
        id: s.creditSubmissions.id, tool: s.creditSubmissions.tool, cost: s.creditSubmissions.cost, createdAt: s.creditSubmissions.createdAt,
      }).from(s.creditSubmissions).where(eq(s.creditSubmissions.userId, id)).orderBy(desc(s.creditSubmissions.createdAt)).limit(200)
    },
    /** Requests are not linked to accounts in the data model, so they are matched on mobile digits or email. */
    async customerRequests(profile: { mobile: string | null; email: string }) {
      const digits = (profile.mobile ?? '').replace(/\D/g, '').slice(-10)
      const phoneMatches = (column: AnyPgColumn) => digits.length >= 8
        ? sql`regexp_replace(${column}, '[^0-9]', '', 'g') like ${`%${digits}`}`
        : sql`false`
      const email = profile.email.toLowerCase()
      const [services, investors, enquiries] = await Promise.all([
        db.select({ ref: s.serviceRequests.ref, status: s.serviceRequests.status, createdAt: s.serviceRequests.createdAt })
          .from(s.serviceRequests).where(phoneMatches(s.serviceRequests.phone)).orderBy(desc(s.serviceRequests.createdAt)).limit(50),
        db.select({ ref: s.investorRequests.ref, status: s.investorRequests.status, createdAt: s.investorRequests.createdAt })
          .from(s.investorRequests).where(or(phoneMatches(s.investorRequests.phone), sql`lower(${s.investorRequests.email}) = ${email}`))
          .orderBy(desc(s.investorRequests.createdAt)).limit(50),
        db.select({ ref: s.contactEnquiries.ref, status: s.contactEnquiries.status, createdAt: s.contactEnquiries.createdAt })
          .from(s.contactEnquiries).where(phoneMatches(s.contactEnquiries.phone)).orderBy(desc(s.contactEnquiries.createdAt)).limit(50),
      ])
      return [
        ...services.map((row) => ({ kind: 'service' as const, ...row })),
        ...investors.map((row) => ({ kind: 'investor' as const, ...row })),
        ...enquiries.map((row) => ({ kind: 'enquiry' as const, ...row })),
      ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    },
    async setCustomerStatus(id: string, status: 'active' | 'disabled') {
      return db.transaction(async (tx) => {
        const [current] = await tx.select({ disabledAt: s.customerAccounts.disabledAt }).from(s.customerAccounts)
          .where(eq(s.customerAccounts.id, id)).for('update')
        if (!current) throw new AdminError(404, 'Customer not found.')
        await tx.update(s.customerAccounts).set({ disabledAt: status === 'disabled' ? new Date() : null }).where(eq(s.customerAccounts.id, id))
        if (status === 'disabled') await tx.delete(s.customerSessions).where(eq(s.customerSessions.userId, id))
        return { from: customerStatus(current.disabledAt), to: status }
      })
    },
    async updateCustomer(id: string, input: { credits?: number; trialEndsAt?: string | null }) {
      return db.transaction(async (tx) => {
        const [current] = await tx.select().from(s.customerAccounts).where(eq(s.customerAccounts.id, id)).for('update')
        if (!current) throw new AdminError(404, 'Customer not found.')
        const [updated] = await tx.update(s.customerAccounts).set({
          ...(input.credits !== undefined ? { credits: input.credits } : {}),
          ...(input.trialEndsAt !== undefined ? { trialEndsAt: input.trialEndsAt === null ? null : new Date(input.trialEndsAt) } : {}),
        }).where(eq(s.customerAccounts.id, id)).returning()
        return {
          before: { credits: current.credits, trialEndsAt: current.trialEndsAt },
          after: { credits: updated!.credits, trialEndsAt: updated!.trialEndsAt },
        }
      })
    },

    async listUsers(query: ListQuery) {
      const filter = query.q
        ? or(ilike(s.adminUsers.email, pattern(query.q)), ilike(s.adminUsers.displayName, pattern(query.q)))
        : undefined
      const { limit, offset } = pageWindow(query)
      const [items, [total]] = await Promise.all([
        db.select({
          id: s.adminUsers.id, email: s.adminUsers.email, displayName: s.adminUsers.displayName, role: s.adminUsers.role,
          active: s.adminUsers.active, lastLoginAt: s.adminUsers.lastLoginAt, createdAt: s.adminUsers.createdAt,
        }).from(s.adminUsers).where(filter).orderBy(asc(s.adminUsers.email)).limit(limit).offset(offset),
        db.select({ total: count() }).from(s.adminUsers).where(filter),
      ])
      return pageResult(items, total?.total ?? 0, query)
    },
    async createUser(input: { email: string; displayName: string; role: Role; password: string }) {
      const [user] = await db.insert(s.adminUsers).values({
        email: input.email, displayName: input.displayName, role: input.role, passwordHash: await hashPassword(input.password),
      }).onConflictDoNothing().returning({ id: s.adminUsers.id, email: s.adminUsers.email, role: s.adminUsers.role })
      if (!user) throw new AdminError(409, 'An admin user with this email already exists.')
      return user
    },
    async updateUser(id: string, input: { displayName?: string; role?: Role; active?: boolean; password?: string }, actorId: string) {
      if (id === actorId && (input.active === false || (input.role !== undefined && input.role !== 'admin'))) {
        throw new AdminError(409, 'You cannot remove your own admin access.')
      }
      return db.transaction(async (tx) => {
        const [user] = await tx.update(s.adminUsers).set({
          ...(input.displayName !== undefined ? { displayName: input.displayName } : {}),
          ...(input.role !== undefined ? { role: input.role } : {}),
          ...(input.active !== undefined ? { active: input.active } : {}),
          ...(input.password !== undefined ? { passwordHash: await hashPassword(input.password) } : {}),
        }).where(eq(s.adminUsers.id, id)).returning({
          id: s.adminUsers.id, email: s.adminUsers.email, role: s.adminUsers.role, active: s.adminUsers.active,
        })
        if (!user) throw new AdminError(404, 'User not found.')
        if (input.active === false || input.password !== undefined) {
          await tx.delete(s.adminSessions).where(eq(s.adminSessions.userId, id))
        }
        return user
      })
    },

    async listCmsBlocks(query: ListQuery) {
      const rows = await db.select({
        key: s.cmsBlocks.key, published: s.cmsBlocks.published, publishedAt: s.cmsBlocks.publishedAt,
        updatedAt: s.cmsBlocks.updatedAt, updatedBy: s.cmsBlocks.updatedBy,
      }).from(s.cmsBlocks)
      const byKey = new Map(rows.map((row) => [row.key, row]))
      const keys = blockKeys.filter(isPublicBlock).filter((key) => !query.q || key.toLowerCase().includes(query.q.toLowerCase()))
      const { limit, offset } = pageWindow(query)
      const items = keys.slice(offset, offset + limit).map((key) => {
        const row = byKey.get(key)
        return {
          key, published: row?.published ?? false, publishedAt: row?.publishedAt ?? null,
          updatedAt: row?.updatedAt ?? null, updatedBy: row?.updatedBy ?? null,
        }
      })
      return pageResult(items, keys.length, query)
    },
    async cmsBlock(key: BlockKey) {
      const [row] = await db.select().from(s.cmsBlocks).where(eq(s.cmsBlocks.key, key))
      return {
        key,
        draft: row?.value ?? contentDefaults[key],
        published: row?.published ? (row.publishedValue ?? null) : null,
        publishedAt: row?.publishedAt ?? null,
        updatedAt: row?.updatedAt ?? null,
        updatedBy: row?.updatedBy ?? null,
      }
    },
    async saveCmsBlock(key: BlockKey, value: unknown, publish: boolean, actor: string) {
      const parsed = validateBlock(key, value)
      if (!parsed.success) throw new AdminError(400, parsed.error.issues[0]?.message ?? 'Check the content fields.')
      const normalized = parsed.data
      return db.transaction(async (tx) => {
        const [previous] = await tx.select().from(s.cmsBlocks).where(eq(s.cmsBlocks.key, key)).for('update')
        const now = new Date()
        if (previous) {
          await tx.insert(s.cmsRevisions).values({ key, value: previous.value, updatedBy: previous.updatedBy })
          await tx.update(s.cmsBlocks).set({
            value: normalized, updatedBy: actor, updatedAt: now,
            ...(publish ? { published: true, publishedValue: normalized, publishedAt: now } : {}),
          }).where(eq(s.cmsBlocks.key, key))
        } else {
          await tx.insert(s.cmsBlocks).values({
            key, value: normalized, updatedBy: actor, updatedAt: now, published: publish,
            publishedValue: publish ? normalized : null, publishedAt: publish ? now : null,
          })
        }
        return { publish }
      })
    },
  }
}

export type AdminStore = ReturnType<typeof createAdminStore>
export const adminStore = createAdminStore()

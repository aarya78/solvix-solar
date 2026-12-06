import { and, count, desc, eq, ilike, inArray, isNull, or, sql, type SQL } from 'drizzle-orm'
import type { AnyPgColumn } from 'drizzle-orm/pg-core'
import { db as productionDb } from '../db/index.js'
import * as s from '../db/schema.js'
import { AdminError } from './store.js'
import { exportLimit, submissionKinds, type LeadQuery, type SubmissionKind } from './policy.js'

type LeadTable = typeof s.serviceRequests
type RequestStatus = (typeof s.requestStatus.enumValues)[number]
type LeadUpdate = { status?: RequestStatus; assigneeId?: string | null; internalNotes?: string | null; scheduledAt?: Date | null }
type LeadSet = {
  status?: RequestStatus; assigneeId?: string | null; internalNotes?: string | null
  scheduledAt?: Date | null; reminderSentAt?: Date | null; closedAt?: Date | null
}

const tables: Record<SubmissionKind, LeadTable> = {
  service: s.serviceRequests,
  investor: s.investorRequests as unknown as LeadTable,
  enquiry: s.contactEnquiries as unknown as LeadTable,
}

const pattern = (q: string) => `%${q.replace(/[\\%_]/g, '\\$&')}%`
/** Requests with the same normalised email form one group. Rows without email are their own group. */
const groupKey = (t: LeadTable) => sql<string>`coalesce(${t.emailNormalized}, 'id:' || ${t.id}::text)`
const phoneDigits = (value: string | null) => (value ?? '').replace(/\D/g, '').slice(-10)
const phoneMatches = (column: AnyPgColumn, digits: string) => sql`regexp_replace(${column}, '[^0-9]', '', 'g') like ${`%${digits}`}`

function leadWhere(kind: SubmissionKind, query: Pick<LeadQuery, 'q' | 'status' | 'assignee'>) {
  const t = tables[kind]
  const conditions: SQL[] = []
  if (query.q) {
    const value = pattern(query.q)
    const search = or(ilike(t.ref, value), ilike(t.name, value), ilike(t.phone, value), ilike(t.email, value))
    if (search) conditions.push(search)
  }
  if (query.status) conditions.push(eq(t.status, query.status))
  if (query.assignee === 'unassigned') conditions.push(isNull(t.assigneeId))
  else if (query.assignee) conditions.push(eq(t.assigneeId, query.assignee))
  return conditions.length ? and(...conditions) : undefined
}

export function createLeadStore(db: typeof productionDb = productionDb) {
  async function withAssignee<T extends { assigneeId: string | null }>(rows: T[]) {
    const ids = [...new Set(rows.map((row) => row.assigneeId).filter((id): id is string => Boolean(id)))]
    const emails = new Map<string, string>()
    if (ids.length) {
      const staff = await db.select({ id: s.adminUsers.id, email: s.adminUsers.email }).from(s.adminUsers).where(inArray(s.adminUsers.id, ids))
      for (const member of staff) emails.set(member.id, member.email)
    }
    return rows.map((row) => ({ ...row, assigneeEmail: row.assigneeId ? emails.get(row.assigneeId) ?? null : null }))
  }

  async function related(kind: SubmissionKind, id: string, where: (table: LeadTable) => SQL | undefined) {
    const found = []
    for (const other of submissionKinds) {
      const table = tables[other]
      const self = other === kind ? sql`${table.id} <> ${id}` : undefined
      const matches = await db.select({ id: table.id, ref: table.ref, status: table.status, createdAt: table.createdAt, name: table.name })
        .from(table).where(and(where(table), self)).orderBy(desc(table.createdAt)).limit(20)
      found.push(...matches.map((match) => ({ kind: other, ...match })))
    }
    return found
  }

  return {
    async listGroups(kind: SubmissionKind, query: LeadQuery) {
      const t = tables[kind]
      const key = groupKey(t)
      const where = leadWhere(kind, query)
      const lastAt = sql<Date>`max(${t.createdAt})`
      const limit = query.pageSize
      const offset = (query.page - 1) * query.pageSize
      const groups = await db.select({ key, total: count(), lastAt }).from(t).where(where)
        .groupBy(key).orderBy(desc(lastAt), key).limit(limit).offset(offset)
      const [totals] = await db.select({ total: sql<number>`count(distinct ${key})::int` }).from(t).where(where)
      const keys = groups.map((group) => group.key)
      const rows = keys.length
        ? await db.select().from(t).where(and(where, inArray(key, keys))).orderBy(desc(t.createdAt))
        : []
      const enriched = await withAssignee(rows)
      const items = groups.map((group) => {
        const members = enriched.filter((row) => (row.emailNormalized ?? `id:${row.id}`) === group.key)
        const first = members[0]
        return {
          key: group.key,
          email: first?.emailNormalized ? first.email : null,
          total: Number(group.total),
          lastAt: new Date(group.lastAt).toISOString(),
          rows: members,
        }
      })
      return { items, total: Number(totals?.total ?? 0), page: query.page, pageSize: query.pageSize }
    },

    async exportLeads(kind: SubmissionKind, query: LeadQuery) {
      const t = tables[kind]
      const rows = await db.select().from(t).where(leadWhere(kind, query)).orderBy(desc(t.createdAt)).limit(exportLimit)
      return withAssignee(rows)
    },

    async detail(kind: SubmissionKind, id: string) {
      const t = tables[kind]
      const [row] = await db.select().from(t).where(eq(t.id, id))
      if (!row) throw new AdminError(404, 'Request not found.')
      const [detailRow] = await withAssignee([row])
      const sameEmail = row.emailNormalized ? await related(kind, id, (table) => eq(table.emailNormalized, row.emailNormalized!)) : []
      const digits = phoneDigits(row.phone)
      // Phone matches are suggestions only. Rows with an email are never merged on phone.
      const phoneSuggestions = !row.emailNormalized && digits.length >= 8
        ? await related(kind, id, (table) => phoneMatches(table.phone, digits) as SQL)
        : []
      return { row: detailRow!, sameEmail, phoneSuggestions }
    },

    async update(kind: SubmissionKind, id: string, input: LeadUpdate) {
      const t = tables[kind]
      return db.transaction(async (tx) => {
        const [current] = await tx.select({
          status: t.status, assigneeId: t.assigneeId, internalNotes: t.internalNotes, scheduledAt: t.scheduledAt,
        }).from(t).where(eq(t.id, id)).for('update')
        if (!current) throw new AdminError(404, 'Request not found.')
        if (input.assigneeId) {
          const [staff] = await tx.select({ id: s.adminUsers.id }).from(s.adminUsers)
            .where(and(eq(s.adminUsers.id, input.assigneeId), eq(s.adminUsers.active, true)))
          if (!staff) throw new AdminError(400, 'Choose an active staff member.')
        }
        const nextStatus = input.status ?? current.status
        const set: LeadSet = {}
        if (input.status !== undefined) set.status = input.status
        if (input.assigneeId !== undefined) set.assigneeId = input.assigneeId
        if (input.internalNotes !== undefined) set.internalNotes = input.internalNotes
        if (input.status !== undefined) set.closedAt = input.status === 'closed' ? new Date() : null
        if (input.scheduledAt !== undefined) {
          set.scheduledAt = input.scheduledAt
          // A new time means the reminder has not gone out for it yet.
          set.reminderSentAt = null
        }
        await tx.update(t).set(set).where(eq(t.id, id))
        return {
          from: { status: current.status, assigneeId: current.assigneeId },
          to: { status: nextStatus, assigneeId: input.assigneeId !== undefined ? input.assigneeId : current.assigneeId },
          notesChanged: input.internalNotes !== undefined && input.internalNotes !== current.internalNotes,
          scheduledAt: input.scheduledAt !== undefined ? input.scheduledAt : current.scheduledAt,
        }
      })
    },
  }
}

export type LeadStore = ReturnType<typeof createLeadStore>
export const leadStore = createLeadStore()

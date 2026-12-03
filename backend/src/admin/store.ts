import { and, desc, eq, getTableColumns, gt, isNull, lt, sql } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'
import { db as productionDb } from '../db/index.js'
import {
  adminAuditEvents,
  adminSessions,
  adminUsers,
  calculatorRuns,
  cmsBlocks,
  cmsRevisions,
  contactEnquiries,
  investorRequests,
  newsItems,
  panelJobs,
  serviceRequests,
} from '../db/schema.js'
import type { AdminStore, RequestFilters } from './types.js'
import { panelData } from '../panels/validation.js'
import { createMediaStore } from '../cms/media.js'
import { safeUrl } from '../cms/catalog.js'

const tables = { service: serviceRequests, investor: investorRequests, enquiry: contactEnquiries }
const userFields = {
  id: adminUsers.id,
  email: adminUsers.email,
  displayName: adminUsers.displayName,
  role: adminUsers.role,
}

function duplicateNewsUrl(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  if (
    'code' in error &&
    error.code === '23505' &&
    'constraint' in error &&
    error.constraint === 'news_items_url_idx'
  )
    return true
  return 'cause' in error && duplicateNewsUrl(error.cause)
}
const requests = sql`
  SELECT id, ref, name, phone, status, created_at AS "createdAt", 'service' AS kind,
    service::text AS subject, urgency, to_jsonb(s) AS data FROM ${serviceRequests} s
  UNION ALL
  SELECT id, ref, name, phone, status, created_at AS "createdAt", 'investor' AS kind,
    COALESCE(area_of_interest, 'Meeting request') AS subject, NULL AS urgency, to_jsonb(i) AS data FROM ${investorRequests} i
  UNION ALL
  SELECT id, ref, name, phone, status, created_at AS "createdAt", 'enquiry' AS kind,
    COALESCE(interest, 'Contact enquiry') AS subject, NULL AS urgency, to_jsonb(e) AS data FROM ${contactEnquiries} e
`

export function createAdminStore(db: typeof productionDb = productionDb): AdminStore {
  async function listRequests(filters: RequestFilters) {
    const conditions = [sql`TRUE`]
    if (filters.kind) conditions.push(sql`kind = ${filters.kind}`)
    if (filters.status) conditions.push(sql`status = ${filters.status}`)
    if (filters.view === 'active') conditions.push(sql`status IN ('contacted', 'scheduled')`)
    if (filters.view === 'today')
      conditions.push(
        sql`"createdAt" >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'`,
      )
    if (filters.view === 'urgent')
      conditions.push(
        sql`kind = 'service' AND urgency != 'Normal (within 3 days)' AND status IN ('new','contacted','scheduled')`,
      )
    if (filters.search) {
      const search = `%${filters.search.replace(/[\\%_]/g, '\\$&')}%`
      conditions.push(
        sql`(name ILIKE ${search} OR ref ILIKE ${search} OR phone ILIKE ${search} OR subject ILIKE ${search})`,
      )
    }
    const where = sql.join(conditions, sql` AND `)
    const [items, count] = await Promise.all([
      db.execute(sql`WITH inbox AS (${requests}) SELECT * FROM inbox WHERE ${where}
      ORDER BY "createdAt" DESC, kind, id LIMIT ${filters.pageSize} OFFSET ${(filters.page - 1) * filters.pageSize}`),
      db.execute<{ total: number }>(
        sql`WITH inbox AS (${requests}) SELECT count(*)::int AS total FROM inbox WHERE ${where}`,
      ),
    ])
    return {
      items: items.rows,
      total: count.rows[0]?.total ?? 0,
      page: filters.page,
      pageSize: filters.pageSize,
    }
  }

  return {
    media: createMediaStore(db),
    async createUser(data, actor) {
      return db.transaction(async (tx) => {
        const [user] = await tx
          .insert(adminUsers)
          .values({ ...data, role: 'admin' })
          .onConflictDoNothing({ target: adminUsers.email })
          .returning(userFields)
        if (!user) return undefined
        await tx.insert(adminAuditEvents).values({
          actor,
          action: 'admin.user_created',
          entity: user.email,
          data: { role: 'admin' },
        })
        return user
      })
    },
    async findUser(email) {
      const [user] = await db
        .select({ ...userFields, passwordHash: adminUsers.passwordHash })
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1)
      return user
    },
    async createSession(userId, tokenHash, csrfToken, expiresAt) {
      await db.transaction(async (tx) => {
        await tx.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()))
        await tx.insert(adminSessions).values({ userId, tokenHash, csrfToken, expiresAt })
        await tx
          .update(adminUsers)
          .set({ lastLoginAt: new Date() })
          .where(eq(adminUsers.id, userId))
      })
    },
    async getSession(tokenHash) {
      const [session] = await db
        .select({ user: userFields, csrfToken: adminSessions.csrfToken })
        .from(adminSessions)
        .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
        .where(and(eq(adminSessions.tokenHash, tokenHash), gt(adminSessions.expiresAt, new Date())))
        .limit(1)
      return session
    },
    async deleteSession(tokenHash) {
      await db.delete(adminSessions).where(eq(adminSessions.tokenHash, tokenHash))
    },
    requests: listRequests,
    async overview() {
      const [totals, byKind, daily, recent, activity] = await Promise.all([
        db.execute(sql`WITH inbox AS (${requests}) SELECT count(*)::int AS total,
        count(*) FILTER (WHERE status = 'new')::int AS new,
        count(*) FILTER (WHERE status IN ('contacted', 'scheduled'))::int AS active,
        count(*) FILTER (WHERE status = 'closed')::int AS closed,
        count(*) FILTER (WHERE "createdAt" >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')::int AS today,
        count(*) FILTER (WHERE kind = 'service' AND urgency != 'Normal (within 3 days)' AND status IN ('new','contacted','scheduled'))::int AS urgent
        FROM inbox`),
        db.execute(sql`WITH inbox AS (${requests}) SELECT kind, count(*)::int AS total,
        count(*) FILTER (WHERE status='new')::int AS new FROM inbox GROUP BY kind`),
        db.execute(sql`WITH inbox AS (${requests}), days AS (
        SELECT generate_series((now() AT TIME ZONE 'UTC')::date - 13, (now() AT TIME ZONE 'UTC')::date, interval '1 day')::date AS day
      ) SELECT to_char(day, 'YYYY-MM-DD') AS date, count(inbox.id)::int AS count
        FROM days LEFT JOIN inbox ON (inbox."createdAt" AT TIME ZONE 'UTC')::date = days.day GROUP BY day ORDER BY day`),
        listRequests({ page: 1, pageSize: 6, search: '' }),
        db.select().from(adminAuditEvents).orderBy(desc(adminAuditEvents.createdAt)).limit(8),
      ])
      return {
        totals: totals.rows[0],
        byKind: byKind.rows,
        daily: daily.rows,
        recent: recent.items,
        activity,
      }
    },
    async updateStatus(kind, id, status, expectedStatus, actor) {
      const table = tables[kind]
      return db.transaction(async (tx) => {
        const [row] = await tx
          .update(table)
          .set({ status })
          .where(and(eq(table.id, id), eq(table.status, expectedStatus)))
          .returning({ ref: table.ref })
        if (!row) return false
        await tx.insert(adminAuditEvents).values({
          actor,
          action: 'request.status_changed',
          entity: row.ref,
          data: { from: expectedStatus, to: status },
        })
        return true
      })
    },
    async content() {
      return { items: await db.select().from(cmsBlocks).orderBy(cmsBlocks.key) }
    },
    async revisions(key) {
      return {
        items: await db
          .select()
          .from(cmsRevisions)
          .where(eq(cmsRevisions.key, key))
          .orderBy(desc(cmsRevisions.createdAt))
          .limit(100),
      }
    },
    async saveContent(key, value, published, expectedUpdatedAt, actor) {
      return db.transaction(async (tx) => {
        const [existing] = await tx
          .select()
          .from(cmsBlocks)
          .where(eq(cmsBlocks.key, key))
          .for('update')
        if (existing) {
          if (
            existing.deletedAt || !expectedUpdatedAt ||
            existing.updatedAt.toISOString() !== new Date(expectedUpdatedAt).toISOString()
          )
            return false
          await tx.insert(cmsRevisions).values({ key, value: existing.value, updatedBy: existing.updatedBy })
          await tx
            .update(cmsBlocks)
            .set({ value, ...(published ? { published: true, publishedValue: value, publishedAt: new Date() } : {}), updatedBy: actor, updatedAt: new Date(Math.max(Date.now(), existing.updatedAt.getTime() + 1)) })
            .where(eq(cmsBlocks.id, existing.id))
        } else {
          if (expectedUpdatedAt) return false
          const added = await tx
            .insert(cmsBlocks)
            .values({ key, value, published, publishedValue: published ? value : null, publishedAt: published ? new Date() : null, updatedBy: actor })
            .onConflictDoNothing()
            .returning({ id: cmsBlocks.id })
          if (!added.length) return false
        }
        await tx
          .insert(adminAuditEvents)
          .values({ actor, action: 'content.saved', entity: key, data: { published } })
        return true
      })
    },
    async publishedContent() {
      return db.select({ key: cmsBlocks.key, value: cmsBlocks.publishedValue }).from(cmsBlocks)
        .where(and(eq(cmsBlocks.published, true), isNull(cmsBlocks.deletedAt)))
    },
    async publishedNews(topic) {
      const rows=await db.select({title:newsItems.title,link:newsItems.url,publishedAt:newsItems.publishedAt,source:newsItems.source}).from(newsItems)
        .where(and(eq(newsItems.topic,topic),eq(newsItems.active,true))).orderBy(newsItems.sortOrder,desc(newsItems.publishedAt)).limit(50)
      return rows.filter(r=>safeUrl(r.link)&&/^https?:/.test(r.link)).map(r=>({title:r.title,link:r.link,date:r.publishedAt?.toISOString()??'',source:r.source??''}))
    },
    async contentAction(key, action, expectedUpdatedAt, actor, revisionId) {
      return db.transaction(async tx => {
        const [existing] = await tx.select().from(cmsBlocks).where(eq(cmsBlocks.key, key)).for('update')
        if (!existing || existing.updatedAt.toISOString() !== new Date(expectedUpdatedAt).toISOString()) return false
        if (existing.deletedAt && action !== 'restore') return false
        let value = existing.value
        if (action === 'restore' && revisionId) {
          const [revision] = await tx.select().from(cmsRevisions).where(and(eq(cmsRevisions.key, key), eq(cmsRevisions.id, revisionId)))
          if (!revision) return false
          value = revision.value
        }
        await tx.insert(cmsRevisions).values({ key, value: existing.value, updatedBy: existing.updatedBy })
        await tx.update(cmsBlocks).set({
          value, updatedBy: actor, updatedAt: new Date(Math.max(Date.now(), existing.updatedAt.getTime() + 1)),
          ...(action === 'delete' ? { deletedAt: new Date(), published: false, publishedValue: null, publishedAt: null } : {}),
          ...(action === 'unpublish' ? { published: false, publishedValue: null, publishedAt: null } : {}),
          ...(action === 'publish' ? { published: true, publishedValue: value, publishedAt: new Date() } : {}),
          ...(action === 'restore' ? { deletedAt: null } : {}),
        }).where(eq(cmsBlocks.id, existing.id))
        await tx.insert(adminAuditEvents).values({ actor, action: `content.${action}`, entity: key, data: { revisionId: revisionId ?? null } })
        return true
      })
    },
    async resources(kind) {
      if (kind === 'team')
        return {
          items: await db
            .select({
              ...userFields,
              lastLoginAt: adminUsers.lastLoginAt,
              createdAt: adminUsers.createdAt,
            })
            .from(adminUsers)
            .orderBy(adminUsers.email),
        }
      if (kind === 'news')
        return {
          items: await db
            .select({
              ...getTableColumns(newsItems),
              version: sql<string>`md5(to_jsonb(${newsItems})::text)`,
            })
            .from(newsItems)
            .orderBy(desc(newsItems.fetchedAt))
            .limit(100),
        }
      if (kind === 'calculator')
        return {
          items: await db
            .select({
              ...getTableColumns(calculatorRuns),
              version: sql<string>`md5(to_jsonb(${calculatorRuns})::text)`,
            })
            .from(calculatorRuns)
            .orderBy(desc(calculatorRuns.createdAt))
            .limit(100),
        }
      return {
        items: await db.select({
          ...getTableColumns(panelJobs),
          version: sql<string>`md5(to_jsonb(${panelJobs})::text)`,
        }).from(panelJobs).orderBy(desc(panelJobs.updatedAt)).limit(100),
      }
    },
    async publishedPanels() {
      const rows = await db.select({ publicId: panelJobs.publicId, name: panelJobs.name, data: panelJobs.data })
        .from(panelJobs).where(eq(panelJobs.published, true)).orderBy(desc(panelJobs.updatedAt)).limit(100)
      return rows.flatMap((row) => {
        const parsed = panelData.safeParse(row.data)
        return parsed.success ? [{ ...row, data: parsed.data }] : []
      })
    },
    async savePanel(id, data, expectedVersion, actor) {
      return db.transaction(async (tx) => {
        const rows = id
          ? await tx.update(panelJobs).set({ ...data, updatedAt: new Date() })
              .where(and(eq(panelJobs.id, id), sql`md5(to_jsonb(${panelJobs})::text) = ${expectedVersion}`))
              .returning({ id: panelJobs.id })
          : await tx.insert(panelJobs).values({ ...data, publicId: randomBytes(8).toString('hex') })
              .returning({ id: panelJobs.id })
        if (!rows[0]) return 'conflict'
        await tx.insert(adminAuditEvents).values({
          actor, action: 'panel.saved', entity: rows[0].id,
          data: { operation: id ? 'updated' : 'created', published: data.published },
        })
        return 'saved'
      })
    },
    async saveNews(id, data, expectedVersion, actor) {
      try {
        return await db.transaction(async (tx) => {
          const rows = id
            ? await tx
                .update(newsItems)
                .set({ ...data, publishedAt: data.publishedAt ? new Date(data.publishedAt) : null })
                .where(
                  and(
                    eq(newsItems.id, id),
                    sql`md5(to_jsonb(${newsItems})::text) = ${expectedVersion}`,
                  ),
                )
                .returning({ id: newsItems.id })
            : await tx
                .insert(newsItems)
                .values({
                  ...data,
                  publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
                })
                .onConflictDoNothing({ target: newsItems.url })
                .returning({ id: newsItems.id })
          if (!rows[0]) return id ? 'conflict' : 'duplicate'
          await tx
            .insert(adminAuditEvents)
            .values({
              actor,
              action: 'news.saved',
              entity: rows[0].id,
              data: { operation: id ? 'updated' : 'created' },
            })
          return 'saved'
        })
      } catch (error) {
        if (duplicateNewsUrl(error)) return 'duplicate'
        throw error
      }
    },
    async saveCalculator(id, data, expectedVersion, actor) {
      return db.transaction(async (tx) => {
        const rows = id
          ? await tx
              .update(calculatorRuns)
              .set(data)
              .where(
                and(
                  eq(calculatorRuns.id, id),
                  sql`md5(to_jsonb(${calculatorRuns})::text) = ${expectedVersion}`,
                ),
              )
              .returning({ id: calculatorRuns.id })
          : await tx.insert(calculatorRuns).values(data).returning({ id: calculatorRuns.id })
        if (!rows[0]) return 'conflict'
        await tx
          .insert(adminAuditEvents)
          .values({
            actor,
            action: 'calculator.saved',
            entity: rows[0].id,
            data: { operation: id ? 'updated' : 'created' },
          })
        return 'saved'
      })
    },
  }
}

export const adminStore = createAdminStore()

import { and, eq, inArray, sql } from 'drizzle-orm'
import { z } from 'zod'
import { db as productionDb } from '../db/index.js'
import * as s from '../db/schema.js'
import { AdminError } from './store.js'

/** A visit is a run of page views with no gap longer than this. */
const visitGap = '30 minutes'
const eventCap = 1000

export const visitorQuery = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['all', 'known', 'anonymous']).default('all'),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  source: z.string().trim().min(1).max(100).regex(/^[A-Za-z0-9 .:_/-]+$/).optional(),
})
export type VisitorQuery = z.infer<typeof visitorQuery>

export const timelineQuery = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
})

export type TimelineEvent =
  | { type: 'view'; at: string; path: string; source: string; device: string }
  | { type: 'signup'; at: string; email: string | null }
  | { type: 'signin'; at: string; email: string | null }
  | { type: 'submission'; at: string; kind: string; ref: string }

type Identity = { known: boolean; email: string | null }

const submissionLabel: Record<string, string> = {
  service_request: 'service request',
  investor_request: 'meeting request',
  contact_enquiry: 'contact enquiry',
}

function rowsOf<T>(result: unknown): T[] {
  return (Array.isArray(result) ? result : (result as { rows: unknown[] }).rows) as T[]
}

function window(page: number, pageSize: number) {
  return { limit: pageSize, offset: (page - 1) * pageSize }
}

export function createVisitorStore(db: typeof productionDb = productionDb) {
  /** Views inside the optional date range, with each view's previous view for the same visitor. */
  function viewsSql(range: { from?: string; to?: string; visitorId?: string }) {
    const from = range.from ? sql`and pv.created_at >= ${new Date(`${range.from}T00:00:00.000Z`)}` : sql``
    const to = range.to ? sql`and pv.created_at < ${new Date(new Date(`${range.to}T00:00:00.000Z`).getTime() + 86400000)}` : sql``
    const visitor = range.visitorId ? sql`and pv.visitor_id = ${range.visitorId}` : sql``
    return sql`
      select pv.visitor_id, pv.created_at, pv.path, pv.device_type,
        coalesce(pv.utm_source, pv.referrer_host, 'direct') as source,
        lag(pv.created_at) over (partition by pv.visitor_id order by pv.created_at) as prev_at
      from page_views pv
      where true ${from} ${to} ${visitor}`
  }

  /** Visitors with at least one linked account or form. */
  const knownSql = sql`exists (select 1 from visitor_links vl where vl.visitor_id = summary.visitor_id)`

  function summarySql(range: { from?: string; to?: string; status: 'all' | 'known' | 'anonymous'; source?: string; visitorId?: string }) {
    const status = range.status === 'known' ? sql`and ${knownSql}` : range.status === 'anonymous' ? sql`and not ${knownSql}` : sql``
    const source = range.source ? sql`and summary.source = ${range.source}` : sql``
    return sql`
      with views as (${viewsSql(range)}),
      summary as (
        select visitor_id,
          min(created_at) as first_seen,
          max(created_at) as last_seen,
          count(*) filter (where prev_at is null or created_at - prev_at > interval '${sql.raw(visitGap)}')::int as visits,
          count(*)::int as pages,
          (array_agg(source order by created_at))[1] as source
        from views group by visitor_id
      )
      select summary.* from summary where true ${status} ${source}`
  }

  async function identify(visitorIds: string[]): Promise<Map<string, Identity>> {
    const result = new Map<string, Identity>()
    if (visitorIds.length === 0) return result
    const links = await db.select().from(s.visitorLinks).where(inArray(s.visitorLinks.visitorId, visitorIds))
      .orderBy(sql`${s.visitorLinks.linkedAt} desc`)
    const accountRefs = links.filter((link) => link.subjectKind === 'customer_account').map((link) => link.subjectRef)
    const accounts = accountRefs.length
      ? await db.select({ id: s.customerAccounts.id, email: s.customerAccounts.email }).from(s.customerAccounts).where(inArray(s.customerAccounts.id, accountRefs))
      : []
    const emailByAccount = new Map(accounts.map((account) => [account.id, account.email]))
    const formEmails = new Map<string, string>()
    for (const [kind, table] of [
      ['service_request', s.serviceRequests], ['investor_request', s.investorRequests], ['contact_enquiry', s.contactEnquiries],
    ] as const) {
      const refs = links.filter((link) => link.subjectKind === kind).map((link) => link.subjectRef)
      if (refs.length === 0) continue
      const rows = await db.select({ ref: table.ref, email: table.email }).from(table).where(inArray(table.ref, refs))
      for (const row of rows) if (row.email) formEmails.set(`${kind}:${row.ref}`, row.email)
    }
    for (const link of links) {
      if (result.get(link.visitorId)?.email) continue
      const email = link.subjectKind === 'customer_account'
        ? emailByAccount.get(link.subjectRef) ?? null
        : formEmails.get(`${link.subjectKind}:${link.subjectRef}`) ?? null
      result.set(link.visitorId, { known: true, email: email ?? result.get(link.visitorId)?.email ?? null })
    }
    for (const id of visitorIds) if (!result.has(id)) result.set(id, { known: false, email: null })
    return result
  }

  async function timelineFor(visitorIds: string[], identities: Map<string, Identity>): Promise<TimelineEvent[]> {
    if (visitorIds.length === 0) return []
    const views = await db.select({ visitorId: s.pageViews.visitorId, at: s.pageViews.createdAt, path: s.pageViews.path, device: s.pageViews.deviceType, source: s.pageViews.utmSource, referrer: s.pageViews.referrerHost })
      .from(s.pageViews).where(inArray(s.pageViews.visitorId, visitorIds)).orderBy(sql`${s.pageViews.createdAt} desc`).limit(eventCap)
    const links = await db.select().from(s.visitorLinks).where(inArray(s.visitorLinks.visitorId, visitorIds))
    const events: (TimelineEvent & { sortAt: number })[] = []
    for (const view of views) {
      events.push({ type: 'view', at: view.at.toISOString(), path: view.path, source: view.source ?? view.referrer ?? 'direct', device: view.device, sortAt: view.at.getTime() })
    }
    const accountIds = links.filter((link) => link.subjectKind === 'customer_account').map((link) => link.subjectRef)
    const accountCreated = new Map<string, Date>()
    if (accountIds.length) {
      const accounts = await db.select({ id: s.customerAccounts.id, createdAt: s.customerAccounts.createdAt }).from(s.customerAccounts).where(inArray(s.customerAccounts.id, accountIds))
      for (const account of accounts) accountCreated.set(account.id, account.createdAt)
    }
    for (const link of links) {
      const email = identities.get(link.visitorId)?.email ?? null
      if (link.subjectKind === 'customer_account') {
        const created = accountCreated.get(link.subjectRef)
        const isSignup = created ? Math.abs(created.getTime() - link.linkedAt.getTime()) < 120_000 : false
        events.push({ type: isSignup ? 'signup' : 'signin', at: link.linkedAt.toISOString(), email, sortAt: link.linkedAt.getTime() })
      } else {
        events.push({ type: 'submission', at: link.linkedAt.toISOString(), kind: submissionLabel[link.subjectKind] ?? 'request', ref: link.subjectRef, sortAt: link.linkedAt.getTime() })
      }
    }
    return events.sort((a, b) => b.sortAt - a.sortAt).map(({ sortAt: _sortAt, ...event }) => event as TimelineEvent)
  }

  return {
    async list(query: VisitorQuery) {
      const { limit, offset } = window(query.page, query.pageSize)
      const base = summarySql({ from: query.from, to: query.to, status: query.status, source: query.source })
      const rows = rowsOf<{ visitor_id: string; first_seen: Date; last_seen: Date; visits: number; pages: number; source: string }>(
        await db.execute(sql`${base} order by last_seen desc limit ${limit} offset ${offset}`),
      )
      const totals = rowsOf<{ total: number }>(await db.execute(sql`select count(*)::int as total from (${base}) counted`))
      const identities = await identify(rows.map((row) => row.visitor_id))
      return {
        items: rows.map((row) => {
          const identity = identities.get(row.visitor_id)!
          return {
            visitorId: row.visitor_id,
            known: identity.known,
            email: identity.email,
            firstSeen: new Date(row.first_seen).toISOString(),
            lastSeen: new Date(row.last_seen).toISOString(),
            visits: Number(row.visits),
            pages: Number(row.pages),
            source: row.source,
          }
        }),
        total: Number(totals[0]?.total ?? 0),
        page: query.page,
        pageSize: query.pageSize,
      }
    },

    async detail(visitorId: string, page: number, pageSize: number) {
      const summary = rowsOf<{ first_seen: Date; last_seen: Date; visits: number; pages: number; source: string }>(
        await db.execute(sql`${summarySql({ status: 'all', visitorId })} limit 1`),
      )[0]
      const identity = (await identify([visitorId])).get(visitorId)!
      if (!summary && !identity.known) throw new AdminError(404, 'Visitor not found.')
      const events = await timelineFor([visitorId], new Map([[visitorId, identity]]))
      const { limit, offset } = window(page, pageSize)
      return {
        visitorId,
        known: identity.known,
        email: identity.email,
        firstSeen: summary ? new Date(summary.first_seen).toISOString() : null,
        lastSeen: summary ? new Date(summary.last_seen).toISOString() : null,
        visits: summary ? Number(summary.visits) : 0,
        pages: summary ? Number(summary.pages) : 0,
        source: summary?.source ?? null,
        events: events.slice(offset, offset + limit),
        total: events.length,
        page,
        pageSize,
      }
    },

    /** Visit history for a registered customer, across every visitor ID linked to the account. */
    async customerHistory(accountId: string, page: number, pageSize: number) {
      const links = await db.select({ visitorId: s.visitorLinks.visitorId }).from(s.visitorLinks)
        .where(and(eq(s.visitorLinks.subjectKind, 'customer_account'), eq(s.visitorLinks.subjectRef, accountId)))
      const visitorIds = [...new Set(links.map((link) => link.visitorId))]
      const identities = await identify(visitorIds)
      const events = await timelineFor(visitorIds, identities)
      const { limit, offset } = window(page, pageSize)
      return { visitorIds: visitorIds.length, events: events.slice(offset, offset + limit), total: events.length, page, pageSize }
    },
  }
}

export type VisitorStore = ReturnType<typeof createVisitorStore>
export const visitorStore = createVisitorStore()

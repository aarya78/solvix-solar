import { sql } from 'drizzle-orm'
import { db as productionDb } from '../db/index.js'
import { istMonthBounds } from './time.js'

export const reportStatuses = ['contacted', 'scheduled', 'skipped', 'closed'] as const
export type ReportStatus = (typeof reportStatuses)[number]
export const reportKinds = ['service', 'investor', 'enquiry'] as const

export type MonthlyRow = { kind: string; status: ReportStatus; total: number }

function rowsOf<T>(result: unknown): T[] {
  return (Array.isArray(result) ? result : (result as { rows: unknown[] }).rows) as T[]
}

export function createReportStore(db: typeof productionDb = productionDb) {
  return {
    /**
     * Requests that moved into each status during the India calendar month. Counted from the
     * admin audit log, one per request, so a request moved twice in a month is counted once per status.
     */
    async monthly(month: string): Promise<MonthlyRow[]> {
      const { start, end } = istMonthBounds(month)
      const rows = rowsOf<{ kind: string; status: ReportStatus; total: number }>(await db.execute(sql`
        select split_part(entity, ':', 2) as kind, data->'status'->>'to' as status, count(distinct entity)::int as total
        from admin_audit_events
        where action = 'lead.update'
          and created_at >= ${start} and created_at < ${end}
          and data->'status'->>'to' in ('contacted', 'scheduled', 'skipped', 'closed')
          and data->'status'->>'from' is distinct from data->'status'->>'to'
        group by 1, 2`))
      return rows.map((row) => ({ kind: row.kind, status: row.status, total: Number(row.total) }))
    },
  }
}

export type ReportStore = ReturnType<typeof createReportStore>
export const reportStore = createReportStore()

/** Totals per status, plus a breakdown per request type. */
export function summarise(rows: MonthlyRow[]) {
  const totals = Object.fromEntries(reportStatuses.map((status) => [status, 0])) as Record<ReportStatus, number>
  const byKind = Object.fromEntries(reportKinds.map((kind) => [kind, Object.fromEntries(reportStatuses.map((status) => [status, 0]))])) as Record<string, Record<ReportStatus, number>>
  for (const row of rows) {
    totals[row.status] += row.total
    if (byKind[row.kind]) byKind[row.kind]![row.status] += row.total
  }
  return { totals, byKind }
}

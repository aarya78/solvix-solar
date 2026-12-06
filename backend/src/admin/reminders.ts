import { Resend } from 'resend'
import { and, eq, gte, isNull, lt } from 'drizzle-orm'
import { db as productionDb } from '../db/index.js'
import * as s from '../db/schema.js'
import { env } from '../env.js'
import { formatIst, istDayBounds } from './time.js'

type LeadTable = typeof s.serviceRequests

const sources = [
  { kind: 'service', label: 'Service request', table: s.serviceRequests },
  { kind: 'investor', label: 'Meeting request', table: s.investorRequests as unknown as LeadTable },
  { kind: 'enquiry', label: 'Contact enquiry', table: s.contactEnquiries as unknown as LeadTable },
] as const

export type ReminderMail = { to: string; subject: string; text: string }
export type Mailer = (mail: ReminderMail) => Promise<void>
export type ReminderResult = { due: number; sent: number; failed: number; skipped?: string }

/** Null when Resend is not configured; reminders then wait until it is. */
export function resendMailer(): Mailer | null {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return null
  const resend = new Resend(env.RESEND_API_KEY)
  return async (mail) => {
    // Resend reports failures in the result instead of throwing, so check it here.
    const { error } = await resend.emails.send({ from: env.MAIL_FROM!, to: mail.to, subject: mail.subject, text: mail.text })
    if (error) throw new Error(`Resend rejected the email: ${error.message}`)
  }
}

function reminderMail(row: Record<string, unknown>, label: string, kind: string, ownerEmail: string, siteUrl?: string): ReminderMail {
  const when = row.scheduledAt instanceof Date ? formatIst(row.scheduledAt) : 'the agreed time'
  const name = String(row.name ?? 'Unknown')
  const lines = [
    `You scheduled this ${label.toLowerCase()} for today, ${when} (IST).`,
    '',
    `Reference: ${String(row.ref)}`,
    `Name: ${name}`,
    `Phone: ${String(row.phone ?? '—')}`,
    `Email: ${String(row.email ?? '—')}`,
    `Interest: ${String(row.interest ?? row.service ?? row.areaOfInterest ?? '—')}`,
  ]
  if (siteUrl) lines.push('', `Open in the admin: ${siteUrl}/admin/users/leads?tab=${kind}`)
  return {
    to: ownerEmail,
    subject: `Scheduled today: ${String(row.ref)} ${name} at ${when}`,
    text: lines.join('\n'),
  }
}

/**
 * Sends one email per scheduled enquiry whose appointment falls on today's India date.
 * Each reminder is claimed before sending and released if the send fails, so a failed
 * send is retried on the next run and two runs never send the same reminder twice.
 */
export async function sendDueReminders(options: {
  db?: typeof productionDb
  now: Date
  mailer: Mailer | null
  ownerEmail?: string
  siteUrl?: string
}): Promise<ReminderResult> {
  const db = options.db ?? productionDb
  if (!options.ownerEmail) return { due: 0, sent: 0, failed: 0, skipped: 'OWNER_EMAIL is not set' }
  if (!options.mailer) return { due: 0, sent: 0, failed: 0, skipped: 'Email is not configured (RESEND_API_KEY and MAIL_FROM)' }
  const { start, end } = istDayBounds(options.now)
  const result: ReminderResult = { due: 0, sent: 0, failed: 0 }
  for (const source of sources) {
    const table = source.table
    const rows = await db.select().from(table).where(and(
      eq(table.status, 'scheduled'), gte(table.scheduledAt, start), lt(table.scheduledAt, end), isNull(table.reminderSentAt),
    ))
    for (const row of rows) {
      result.due += 1
      const [claimed] = await db.update(table).set({ reminderSentAt: options.now })
        .where(and(eq(table.id, row.id), eq(table.status, 'scheduled'), isNull(table.reminderSentAt)))
        .returning({ id: table.id })
      if (!claimed) continue
      try {
        await options.mailer(reminderMail(row, source.label, source.kind, options.ownerEmail, options.siteUrl))
        result.sent += 1
      } catch {
        await db.update(table).set({ reminderSentAt: null }).where(eq(table.id, row.id))
        result.failed += 1
        console.error(`Reminder for ${source.kind} ${row.id} could not be sent; it will be retried.`)
      }
    }
  }
  return result
}

/** Runs the reminder check with the production database and the configured mailer. */
export async function runDueReminders(now = new Date()) {
  const result = await sendDueReminders({
    now,
    mailer: resendMailer(),
    ownerEmail: env.OWNER_EMAIL || undefined,
    siteUrl: env.PUBLIC_SITE_URL || undefined,
  })
  return result
}

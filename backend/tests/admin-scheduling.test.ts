import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { eq } from 'drizzle-orm'
import { adminUsers, contactEnquiries } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createAdminStore } = await import('../src/admin/store.js')
const { createAdminRouter } = await import('../src/admin/router.js')
const { createLeadStore } = await import('../src/admin/leads.js')
const { createVisitorStore } = await import('../src/admin/visitors.js')
const { createReportStore } = await import('../src/admin/reports.js')
const { sendDueReminders } = await import('../src/admin/reminders.js')
const { currentIstMonth } = await import('../src/admin/time.js')
const { testDatabase } = await import('./database.js')

const ops = { email: 'schedule-ops@solvix.test', password: 'Ops-only-password-123' }
const staff = { email: 'schedule-staff@solvix.test', password: 'Staff-only-password-123' }
/** 11:30 IST on 10 Dec 2026. Today in India is 10 Dec. */
const now = new Date('2026-12-10T06:00:00Z')
const todayAt10 = new Date('2026-12-10T04:30:00Z')
const tomorrowAt10 = new Date('2026-12-11T04:30:00Z')

test('scheduling, closing and skipping leads; reminders to the owner; monthly report', async (t) => {
  const { db, client } = await testDatabase()
  const admin = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const leads = createLeadStore(db as unknown as Parameters<typeof createLeadStore>[0])
  const visitors = createVisitorStore(db as unknown as Parameters<typeof createVisitorStore>[0])
  const reports = createReportStore(db as unknown as Parameters<typeof createReportStore>[0])
  const app = express().use(express.json()).use('/api/admin', createAdminRouter(admin, leads, visitors, reports))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`

  const call = (path: string, options: { method?: string; body?: unknown; cookie?: string; csrf?: string } = {}) => fetch(base + path, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json', Cookie: options.cookie ?? '', 'X-CSRF-Token': options.csrf ?? '' },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const signIn = async (user: { email: string; password: string }) => {
    const response = await call('/login', { method: 'POST', body: user })
    const body = await response.json() as { csrfToken: string }
    return { cookie: response.headers.getSetCookie()[0]!.split(';')[0]!, csrf: body.csrfToken }
  }
  const enquiry = async (ref: string, values: Partial<typeof contactEnquiries.$inferInsert> = {}) => {
    const [row] = await db.insert(contactEnquiries).values({ ref, name: `Lead ${ref}`, phone: '+91 98765 55555', interest: 'Electrical panels', ...values }).returning({ id: contactEnquiries.id })
    return row!.id
  }

  await admin.createUser({ ...ops, displayName: 'Ops', role: 'admin' })
  await admin.createUser({ ...staff, displayName: 'Staff', role: 'editor' })
  const opsSession = await signIn(ops)
  const staffSession = await signIn(staff)
  const adminCall = (path: string, options: Parameters<typeof call>[1] = {}) => call(path, { cookie: opsSession.cookie, csrf: opsSession.csrf, ...options })
  const month = currentIstMonth(new Date())
  const reportTotals = async () => (await (await adminCall(`/reports/monthly?month=${month}`)).json() as { totals: Record<string, number> }).totals

  try {
    await t.test('scheduling needs a day and time in the future', async () => {
      const id = await enquiry('ENQ-SCHED-1')
      const url = `/leads/enquiry/${id}`
      assert.equal((await adminCall(url, { method: 'PATCH', body: { status: 'scheduled' } })).status, 400)
      assert.equal((await adminCall(url, { method: 'PATCH', body: { status: 'scheduled', scheduledAt: '2020-01-01T10:00:00Z' } })).status, 400)
      const future = new Date(Date.now() + 2 * 86_400_000).toISOString()
      const saved = await adminCall(url, { method: 'PATCH', body: { status: 'scheduled', scheduledAt: future } })
      assert.equal(saved.status, 200)
      assert.equal((await saved.json() as { scheduledAt: string }).scheduledAt, future)
      const [row] = await db.select().from(contactEnquiries).where(eq(contactEnquiries.id, id))
      assert.equal(row!.status, 'scheduled')
      assert.equal(row!.scheduledAt?.toISOString(), future)
    })

    await t.test('closed stamps the close time; skipped is a status of its own', async () => {
      const id = await enquiry('ENQ-CLOSE-1')
      const url = `/leads/enquiry/${id}`
      assert.equal((await adminCall(url, { method: 'PATCH', body: { status: 'closed' } })).status, 200)
      const [closed] = await db.select().from(contactEnquiries).where(eq(contactEnquiries.id, id))
      assert.equal(closed!.status, 'closed')
      assert.ok(closed!.closedAt instanceof Date)
      assert.equal((await adminCall(url, { method: 'PATCH', body: { status: 'skipped' } })).status, 200)
      const [skipped] = await db.select().from(contactEnquiries).where(eq(contactEnquiries.id, id))
      assert.equal(skipped!.status, 'skipped')
      assert.equal(skipped!.closedAt, null)
    })

    await t.test('reminders go once, on the day, to the owner only', async () => {
      await db.delete(contactEnquiries)
      await enquiry('ENQ-R-TODAY', { status: 'scheduled', scheduledAt: todayAt10 })
      await enquiry('ENQ-R-TOMORROW', { status: 'scheduled', scheduledAt: tomorrowAt10 })
      await enquiry('ENQ-R-CLOSED', { status: 'closed', scheduledAt: todayAt10 })
      const mails: { to: string; subject: string; text: string }[] = []
      const mailer = async (mail: { to: string; subject: string; text: string }) => { mails.push(mail) }

      const first = await sendDueReminders({ db: db as never, now, mailer, ownerEmail: 'owner@solvix.test', siteUrl: 'https://solvixgroup.in' })
      assert.deepEqual([first.due, first.sent, first.failed], [1, 1, 0])
      assert.equal(mails.length, 1)
      assert.equal(mails[0]!.to, 'owner@solvix.test')
      assert.match(mails[0]!.subject, /ENQ-R-TODAY/)
      assert.match(mails[0]!.text, /Phone: \+91 98765 55555/)
      assert.match(mails[0]!.text, /https:\/\/solvixgroup\.in\/admin\/users\/leads\?tab=enquiry/)

      const second = await sendDueReminders({ db: db as never, now, mailer, ownerEmail: 'owner@solvix.test' })
      assert.equal(second.sent, 0)
      assert.equal(mails.length, 1)
    })

    await t.test('the reminder goes to the assignee; unassigned or inactive assignees fall back to the owner', async () => {
      await db.delete(contactEnquiries)
      const [assignee] = await db.insert(adminUsers).values({ email: 'assignee@solvix.test', displayName: 'Assignee', role: 'editor', passwordHash: 'unused' }).returning({ id: adminUsers.id })
      const [inactive] = await db.insert(adminUsers).values({ email: 'left@solvix.test', displayName: 'Left', role: 'editor', passwordHash: 'unused', active: false }).returning({ id: adminUsers.id })
      await enquiry('ENQ-ASSIGNED', { status: 'scheduled', scheduledAt: todayAt10, assigneeId: assignee!.id })
      await enquiry('ENQ-INACTIVE', { status: 'scheduled', scheduledAt: todayAt10, assigneeId: inactive!.id })
      await enquiry('ENQ-UNASSIGNED', { status: 'scheduled', scheduledAt: todayAt10 })
      const mails: { to: string; text: string }[] = []
      const result = await sendDueReminders({ db: db as never, now, mailer: async (mail) => { mails.push(mail) }, ownerEmail: 'owner@solvix.test' })
      assert.deepEqual([result.due, result.sent, result.noRecipient], [3, 3, 0])
      const byRef = (ref: string) => mails.find((mail) => mail.text.includes(`Reference: ${ref}`))!
      assert.equal(byRef('ENQ-ASSIGNED').to, 'assignee@solvix.test')
      assert.match(byRef('ENQ-ASSIGNED').text, /Assigned to: assignee@solvix\.test/)
      assert.equal(byRef('ENQ-INACTIVE').to, 'owner@solvix.test')
      assert.equal(byRef('ENQ-UNASSIGNED').to, 'owner@solvix.test')
    })

    await t.test('without an owner address or assignee, the reminder waits until someone is assigned', async () => {
      await db.delete(contactEnquiries)
      await enquiry('ENQ-NOCFG', { status: 'scheduled', scheduledAt: todayAt10 })
      const noOwner = await sendDueReminders({ db: db as never, now, mailer: async () => undefined })
      assert.deepEqual([noOwner.sent, noOwner.noRecipient], [0, 1])
      const noSmtp = await sendDueReminders({ db: db as never, now, mailer: null, ownerEmail: 'owner@solvix.test' })
      assert.equal(noSmtp.skipped, 'Email is not configured (RESEND_API_KEY and MAIL_FROM)')
      const [row] = await db.select().from(contactEnquiries)
      assert.equal(row!.reminderSentAt, null)
    })

    await t.test('a failed send is released and retried on the next run', async () => {
      await db.delete(contactEnquiries)
      await enquiry('ENQ-RETRY', { status: 'scheduled', scheduledAt: todayAt10 })
      const broken = await sendDueReminders({ db: db as never, now, mailer: async () => { throw new Error('SMTP down') }, ownerEmail: 'owner@solvix.test' })
      assert.deepEqual([broken.sent, broken.failed], [0, 1])
      const sent: string[] = []
      const retry = await sendDueReminders({ db: db as never, now, mailer: async (mail) => { sent.push(mail.subject) }, ownerEmail: 'owner@solvix.test' })
      assert.equal(retry.sent, 1)
      assert.equal(sent.length, 1)
    })

    await t.test('the monthly report counts status changes into each status, per request type', async () => {
      await db.delete(contactEnquiries)
      const before = await reportTotals()
      const a = await enquiry('ENQ-REP-A')
      const b = await enquiry('ENQ-REP-B')
      const c = await enquiry('ENQ-REP-C')
      assert.equal((await adminCall(`/leads/enquiry/${a}`, { method: 'PATCH', body: { status: 'contacted' } })).status, 200)
      assert.equal((await adminCall(`/leads/enquiry/${b}`, { method: 'PATCH', body: { status: 'contacted' } })).status, 200)
      assert.equal((await adminCall(`/leads/enquiry/${c}`, { method: 'PATCH', body: { status: 'skipped' } })).status, 200)
      // Setting the same status again is not a change and must not be counted.
      assert.equal((await adminCall(`/leads/enquiry/${a}`, { method: 'PATCH', body: { status: 'contacted' } })).status, 200)
      const after = await reportTotals()
      assert.equal(after.contacted! - before.contacted!, 2)
      assert.equal(after.skipped! - before.skipped!, 1)
      const body = await (await adminCall(`/reports/monthly?month=${month}`)).json() as { byKind: Record<string, Record<string, number>> }
      assert.ok(body.byKind.enquiry!.contacted! >= 2)
      assert.equal((await adminCall('/reports/monthly?month=2026-13')).status, 400)
    })

    await t.test('the report export is admin-only and logged', async () => {
      const csv = await adminCall(`/reports/monthly/export?month=${month}`)
      assert.equal(csv.status, 200)
      assert.match(csv.headers.get('content-disposition') ?? '', /report-/)
      assert.match(await csv.text(), /^month,kind,status,total/)
      assert.equal((await call(`/reports/monthly?month=${month}`, { cookie: staffSession.cookie, csrf: staffSession.csrf })).status, 403)
      assert.equal((await call(`/reports/monthly/export?month=${month}`, { cookie: staffSession.cookie, csrf: staffSession.csrf })).status, 403)
    })
  } finally {
    server.close()
    await client.close()
  }
})

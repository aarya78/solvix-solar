import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { eq } from 'drizzle-orm'
import { contactEnquiries, serviceRequests } from '../src/db/schema.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
const { createAdminStore } = await import('../src/admin/store.js')
const { createAdminRouter } = await import('../src/admin/router.js')
const { createLeadStore } = await import('../src/admin/leads.js')
const { createSubmissionStore } = await import('../src/forms/store.js')
const { normalizeEmail } = await import('../src/forms/email.js')
const { enquirySubmission, serviceSubmission } = await import('../src/forms/validation.js')
const { testDatabase } = await import('./database.js')

const ops = { email: 'leads-ops@solvix.test', password: 'Ops-only-password-123' }
const staff = { email: 'leads-staff@solvix.test', password: 'Staff-only-password-123' }
const colleague = { email: 'colleague@solvix.test', password: 'Colleague-only-password-123' }

test('email normalisation and optional validation', () => {
  assert.equal(normalizeEmail(' Ravi.Kumar+web@Gmail.com '), 'ravikumar@gmail.com')
  assert.equal(normalizeEmail('ravikumar@googlemail.com'), 'ravikumar@gmail.com')
  assert.equal(normalizeEmail('Ravi.Kumar+web@corp.example'), 'ravi.kumar+web@corp.example')
  assert.equal(normalizeEmail(''), null)
  assert.equal(normalizeEmail(undefined), null)

  const base = { name: 'Asha', phone: '+91 98765 43210', interest: 'Electrical panels' }
  assert.equal(enquirySubmission.safeParse({ ...base, email: 'asha@example.test' }).success, true)
  assert.equal(enquirySubmission.safeParse({ ...base, email: '' }).success, true)
  assert.equal(enquirySubmission.safeParse({ ...base }).success, true)
  assert.equal(enquirySubmission.safeParse({ ...base, email: 'not-an-email' }).success, false)
  const service = { name: 'Asha', phone: '+91 98765 43210', service: 'solar', details: {} }
  assert.equal(serviceSubmission.safeParse({ ...service, email: 'asha@example.test' }).success, true)
  assert.equal(serviceSubmission.safeParse({ ...service, email: 'asha@@example' }).success, false)
})

test('admin leads: grouping by normalised email, suggestions only, assignee, notes, export', async (t) => {
  const { db, client } = await testDatabase()
  const adminStore = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const leads = createLeadStore(db as unknown as Parameters<typeof createLeadStore>[0])
  const forms = createSubmissionStore(db as unknown as Parameters<typeof createSubmissionStore>[0])
  const app = express().use(express.json()).use('/api/admin', createAdminRouter(adminStore, leads))
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`

  const call = (path: string, options: { method?: string; body?: unknown; cookie?: string; csrf?: string } = {}) => fetch(base + path, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers: { 'Content-Type': 'application/json', Cookie: options.cookie ?? '', 'X-CSRF-Token': options.csrf ?? '' },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const signIn = async (user: { email: string; password: string }) => {
    const response = await call('/login', { body: user })
    const body = await response.json() as { csrfToken: string; user: { id: string } }
    return { cookie: response.headers.getSetCookie()[0]!.split(';')[0]!, csrf: body.csrfToken, id: body.user.id }
  }

  // Public form path: the store stores the normalised email used for grouping.
  await forms.enquiry({ ref: 'ENQ-A', name: 'Ravi Kumar', phone: '+91 98765 11111', interest: 'Electrical panels', email: 'Ravi.Kumar+web@gmail.com' } as never)
  await db.insert(contactEnquiries).values({ ref: 'ENQ-B', name: 'Ravi K', phone: '+91 98765 22222', interest: 'LED / solar lighting', email: 'ravikumar@gmail.com', emailNormalized: 'ravikumar@gmail.com' })
  await db.insert(contactEnquiries).values({ ref: 'ENQ-C', name: '=HYPERLINK("http://x.test")', phone: '+91 98765 33333', interest: 'Technical consultancy' })
  await db.insert(contactEnquiries).values({ ref: 'ENQ-D', name: 'Rohan Verma', phone: '+91 98765 44444', interest: 'Technical consultancy' })
  await db.insert(contactEnquiries).values({ ref: 'ENQ-E', name: 'Priya Mail', phone: '+91 98765 44444', interest: 'Technical consultancy', email: 'priya.mail@example.test', emailNormalized: 'priya.mail@example.test' })
  await db.insert(serviceRequests).values({ ref: 'SVX-PHONE-1', service: 'solar', name: 'Rohan', phone: '98765-44444', email: null })

  await adminStore.createUser({ ...ops, displayName: 'Ops', role: 'admin' })
  await adminStore.createUser({ ...staff, displayName: 'Staff', role: 'editor' })
  await adminStore.createUser({ ...colleague, displayName: 'Colleague', role: 'admin' })
  const opsSession = await signIn(ops)
  const staffSession = await signIn(staff)
  const colleagueSession = await signIn(colleague)
  const adminCall = (path: string, options: Parameters<typeof call>[1] = {}) => call(path, { cookie: opsSession.cookie, csrf: opsSession.csrf, ...options })

  try {
    await t.test('editors cannot open leads', async () => {
      assert.equal((await call('/leads/enquiry', { cookie: staffSession.cookie, csrf: staffSession.csrf })).status, 403)
      assert.equal((await call('/leads/enquiry/export', { cookie: staffSession.cookie, csrf: staffSession.csrf })).status, 403)
    })

    await t.test('contact tab groups requests by normalised email; rows without email stand alone', async () => {
      const body = await (await adminCall('/leads/enquiry?pageSize=50')).json() as { items: { email: string | null; total: number; rows: { ref: string }[] }[]; total: number }
      const ravi = body.items.find((group) => group.total === 2)!
      assert.equal(ravi.email, 'ravikumar@gmail.com')
      assert.deepEqual(ravi.rows.map((row) => row.ref).sort(), ['ENQ-A', 'ENQ-B'])
      const noEmail = body.items.filter((group) => group.email === null)
      assert.ok(noEmail.every((group) => group.total === 1))
      assert.equal(body.total, body.items.length)
    })

    await t.test('groups are paginated on the server', async () => {
      const first = await (await adminCall('/leads/enquiry?pageSize=2&page=1')).json() as { items: unknown[]; total: number }
      const second = await (await adminCall('/leads/enquiry?pageSize=2&page=2')).json() as { items: unknown[]; total: number }
      assert.equal(first.items.length, 2)
      assert.ok(second.items.length > 0)
      assert.equal(first.total, second.total)
    })

    await t.test('detail lists same-email requests across tabs and suggests phone matches only without email', async () => {
      const [enquiry] = await db.select({ id: contactEnquiries.id }).from(contactEnquiries).where(eq(contactEnquiries.ref, 'ENQ-A'))
      const withEmail = await (await adminCall(`/leads/enquiry/${enquiry!.id}`)).json() as { sameEmail: { ref: string }[]; phoneSuggestions: unknown[] }
      assert.deepEqual(withEmail.sameEmail.map((item) => item.ref), ['ENQ-B'])
      assert.deepEqual(withEmail.phoneSuggestions, [])

      const [rohan] = await db.select({ id: contactEnquiries.id }).from(contactEnquiries).where(eq(contactEnquiries.ref, 'ENQ-D'))
      const withoutEmail = await (await adminCall(`/leads/enquiry/${rohan!.id}`)).json() as { sameEmail: unknown[]; phoneSuggestions: { ref: string; kind: string }[] }
      assert.deepEqual(withoutEmail.sameEmail, [])
      assert.deepEqual(withoutEmail.phoneSuggestions.map((item) => [item.kind, item.ref]), [['service', 'SVX-PHONE-1'], ['enquiry', 'ENQ-E']])
    })

    await t.test('assignment accepts only active staff; notes and status persist; audit holds no note text', async () => {
      const [row] = await db.select({ id: contactEnquiries.id }).from(contactEnquiries).where(eq(contactEnquiries.ref, 'ENQ-D'))
      const url = `/leads/enquiry/${row!.id}`
      assert.equal((await adminCall(url, { method: 'PATCH', body: { assigneeId: 'not-a-uuid' } })).status, 400)
      assert.equal((await adminCall(url, { method: 'PATCH', body: {} })).status, 400)
      const assigned = await adminCall(url, { method: 'PATCH', body: { assigneeId: colleagueSession.id, status: 'contacted' } })
      assert.equal(assigned.status, 200)
      assert.deepEqual(await assigned.json(), { id: row!.id, status: 'contacted', assigneeId: colleagueSession.id, scheduledAt: null })

      const note = 'Customer wants a site visit next Tuesday, budget confirmed.'
      assert.equal((await adminCall(url, { method: 'PATCH', body: { internalNotes: note } })).status, 200)
      const detail = await (await adminCall(url)).json() as { row: { internalNotes: string; assigneeEmail: string; status: string } }
      assert.equal(detail.row.internalNotes, note)
      assert.equal(detail.row.assigneeEmail, colleague.email)
      assert.equal(detail.row.status, 'contacted')

      const audit = await (await adminCall('/audit?q=lead.update')).json() as { items: { data: unknown }[] }
      assert.ok(audit.items.length >= 2)
      assert.equal(JSON.stringify(audit.items).includes('site visit'), false)

      await adminStore.updateUser(colleagueSession.id, { active: false }, opsSession.id)
      assert.equal((await adminCall(url, { method: 'PATCH', body: { assigneeId: colleagueSession.id } })).status, 400)
      assert.equal((await adminCall(url, { method: 'PATCH', body: { assigneeId: null } })).status, 200)
    })

    await t.test('unassigned filter and status filter narrow the groups', async () => {
      const unassigned = await (await adminCall('/leads/enquiry?assignee=unassigned')).json() as { items: { rows: { ref: string }[] }[] }
      assert.equal(unassigned.items.some((group) => group.rows.some((row) => row.ref === 'ENQ-D')), true)
      const contacted = await (await adminCall('/leads/enquiry?status=contacted')).json() as { items: { rows: { status: string }[] }[] }
      assert.ok(contacted.items.every((group) => group.rows.every((row) => row.status === 'contacted')))
    })

    await t.test('export is admin-only, logged, carries assignee and notes, and neutralises formulas', async () => {
      const response = await adminCall('/leads/enquiry/export?q=HYPERLINK')
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-type') ?? '', /text\/csv/)
      const csvText = await response.text()
      assert.match(csvText, /assigneeEmail/)
      assert.match(csvText, /internalNotes/)
      assert.match(csvText, /'=HYPERLINK/)
      const audit = await (await adminCall('/audit?q=export')).json() as { items: { entity: string }[] }
      assert.ok(audit.items.some((item) => item.entity === 'leads:enquiry'))
    })

    await t.test('unknown tabs are rejected', async () => {
      assert.equal((await adminCall('/leads/unknown')).status, 400)
    })
  } finally {
    server.close()
    await client.close()
  }
})

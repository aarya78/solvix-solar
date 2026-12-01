import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import type { SubmissionStore } from '../src/forms/router.js'

// These tests never connect to Postgres; all writes use an injected store.
process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
const { createApp } = await import('../src/app.js')

const service = {
  name: '  Test Customer  ', phone: '+91 98765 43210', service: 'solar',
  details: { systemSize: '5', inverter: '', issue: 'Low generation' },
  urgency: 'Normal (within 3 days)', customerType: 'New customer', preferredDate: '',
}
const investor = {
  name: 'Test Partner', phone: '9876543210', email: '', organisation: '',
  partyType: 'Strategic partner / company', areaOfInterest: 'Solar EPC', ticketSize: null,
  meetingMode: 'Video call', preferredDate: '', preferredTime: 'Morning (10 am – 1 pm)',
}
const enquiry = { name: 'Test Visitor', phone: '9876543210', interest: 'Electrical panels', message: '' }

async function withApi(run: (post: (path: string, data: unknown) => Promise<Response>, writes: unknown[]) => Promise<void>, fail = false) {
  const writes: unknown[] = []
  const save = async (data: { ref: string }) => {
    if (fail) throw new Error('Database is unavailable (private details)')
    writes.push(data)
    return { ref: data.ref, createdAt: new Date('2026-11-29T12:00:00Z') }
  }
  const store: SubmissionStore = { service: save, investor: save, enquiry: save }
  const server = createApp(store).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo
  const post = (path: string, data: unknown) => fetch(`http://127.0.0.1:${port}/api${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: typeof data === 'string' ? data : JSON.stringify(data),
  })
  try {
    await run(post, writes)
  } finally {
    await new Promise<void>((resolve, reject) => server.close((err) => err ? reject(err) : resolve()))
  }
}

test('all three endpoints persist and return server-generated receipts only', async () => {
  await withApi(async (post, writes) => {
    for (const [path, payload, prefix] of [
      ['/service-requests', service, 'SVX'],
      ['/investor-requests', investor, 'MTG'],
      ['/enquiries', enquiry, 'ENQ'],
    ] as const) {
      const response = await post(path, { ...payload, ref: 'FORGED', status: 'closed', id: 'FORGED' })
      assert.equal(response.status, 201)
      const receipt = await response.json()
      assert.equal(receipt.ok, true)
      assert.match(receipt.ref, new RegExp(`^${prefix}-\\d{6}-[A-F0-9]{10}$`))
      assert.equal(receipt.createdAt, '2026-11-29T12:00:00.000Z')
      assert.equal(receipt.phone, undefined)
      assert.equal(response.headers.get('cache-control'), 'no-store')
    }
    assert.equal(writes.length, 3)
    const saved = writes[0] as Record<string, unknown>
    assert.equal(saved.name, 'Test Customer')
    assert.equal(saved.status, undefined)
    assert.equal(saved.id, undefined)
  })
})

test('each service supports its conditional answers', async () => {
  await withApi(async (post, writes) => {
    for (const [kind, details] of [
      ['solar', { systemSize: '3', inverter: 'Solis', issue: 'Panel cleaning' }],
      ['electrical', { equipment: 'LT / HT panel', issue: 'Frequent tripping', rating: '125 A' }],
      ['electronics', { item: 'LED street light', quantity: '12', issue: 'Not working' }],
      ['bess', { capacity: '10', chemistry: 'Lithium', issue: 'Not charging' }],
      ['wind', { systemSize: '3', issue: 'Low output' }],
    ] as const) {
      assert.equal((await post('/service-requests', { ...service, service: kind, details })).status, 201)
    }
    assert.equal(writes.length, 5)
  })
})

test('rejects invalid fields without writing anything', async () => {
  await withApi(async (post, writes) => {
    const invalid = [
      { ...service, name: '   ' },
      { ...service, phone: 'abc1234567890' },
      { ...service, service: 'unknown' },
      { ...service, preferredDate: '2026-02-30' },
      { ...service, details: { capacity: '10' } },
      { ...service, details: { systemSize: { nested: true } } },
      { ...service, message: 'x'.repeat(5001) },
    ]
    for (const payload of invalid) {
      const response = await post('/service-requests', payload)
      assert.equal(response.status, 400)
      assert.ok((await response.json()).fields.length)
    }
    assert.equal((await post('/investor-requests', { ...investor, email: 'not-an-email' })).status, 400)
    assert.equal((await post('/enquiries', { ...enquiry, phone: '' })).status, 400)
    assert.equal(writes.length, 0)
  })
})

test('a failed write returns 503, not a false success or database details', async () => {
  await withApi(async (post, writes) => {
    for (const [path, payload] of [
      ['/service-requests', service], ['/investor-requests', investor], ['/enquiries', enquiry],
    ] as const) {
      const response = await post(path, payload)
      assert.equal(response.status, 503)
      const body = await response.json()
      assert.equal(body.ref, undefined)
      assert.doesNotMatch(body.error, /private details/)
    }
    assert.equal(writes.length, 0)
  }, true)
})

test('normalizes non-investor ticket size and accepts valid leap dates', async () => {
  await withApi(async (post, writes) => {
    assert.equal((await post('/investor-requests', {
      ...investor, ticketSize: 'Up to ₹50 lakh', preferredDate: '2028-02-29',
    })).status, 201)
    assert.equal((writes[0] as Record<string, unknown>).ticketSize, null)
  })
})

test('rejects malformed JSON and oversized requests', async () => {
  await withApi(async (post, writes) => {
    assert.equal((await post('/enquiries', '{broken')).status, 400)
    assert.equal((await post('/enquiries', { ...enquiry, message: 'x'.repeat(40_000) })).status, 413)
    assert.equal(writes.length, 0)
  })
})

test('rate limit is shared across the three submission endpoints', async () => {
  await withApi(async (post, writes) => {
    for (let i = 0; i < 10; i++) {
      assert.equal((await post('/enquiries', enquiry)).status, 201)
    }
    const response = await post('/service-requests', service)
    assert.equal(response.status, 429)
    assert.ok(response.headers.get('retry-after'))
    assert.equal(writes.length, 10)
  })
})

import { readFile, readdir } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import * as schema from '../src/db/schema.js'
import { hashPassword } from '../src/admin/password.js'

/** Disposable, real PostgreSQL engine. Never reads/writes the production DB. */
export async function testDatabase() {
  const client = new PGlite()
  const migrations = new URL('../drizzle/', import.meta.url)
  for (const file of (await readdir(migrations)).filter((name) => name.endsWith('.sql')).sort()) {
    await client.exec(await readFile(new URL(file, migrations), 'utf8'))
  }
  const db = drizzle(client, { schema })
  const passwordHash = await hashPassword('Test-only-password-123!')
  await db.insert(schema.adminUsers).values([
    { email: 'admin@example.test', displayName: 'Operations Admin', role: 'admin', passwordHash },
    { email: 'editor@example.test', displayName: 'Service Editor', role: 'editor', passwordHash },
  ])
  await db.insert(schema.serviceRequests).values(
    Array.from({ length: 23 }, (_, i) => ({
      ref: `SVX-TEST-${String(i + 1).padStart(3, '0')}`,
      service: 'solar' as const,
      name: i === 0 ? 'Aarav Mehta' : `Service customer ${i + 1}`,
      phone: '+91 98765 43210',
      address: 'Bhilai, Chhattisgarh',
      urgency: i === 0 ? 'Urgent (within 24 hours)' : 'Normal (within 3 days)',
      details: { systemSize: '5', inverter: 'Solis', issue: 'Low generation' },
      message: 'Generation has been lower than usual. Please arrange an inspection.',
    })),
  )
  await db
    .insert(schema.investorRequests)
    .values({
      ref: 'MTG-TEST-001',
      name: 'Priya Sharma',
      phone: '+91 98765 43211',
      email: 'priya@example.test',
      organisation: 'Example Energy Partners',
      partyType: 'Strategic partner / company',
      areaOfInterest: 'Battery storage (BESS)',
      meetingMode: 'Video call',
      status: 'contacted',
    })
  await db
    .insert(schema.contactEnquiries)
    .values({
      ref: 'ENQ-TEST-001',
      name: 'Rohan Verma',
      phone: '+91 98765 43212',
      interest: 'Electrical panels',
      message: 'Please share your LT panel specifications.',
      status: 'scheduled',
    })
  return { db, client }
}

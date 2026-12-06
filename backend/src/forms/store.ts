import { db as productionDb } from '../db/index.js'
import { contactEnquiries, investorRequests, serviceRequests } from '../db/schema.js'
import type { SubmissionStore } from './router.js'
import { normalizeEmail } from './email.js'

export function createSubmissionStore(db: typeof productionDb = productionDb): SubmissionStore {
  return {
    async service(data) {
      const [receipt] = await db
        .insert(serviceRequests)
        .values({ ...data, emailNormalized: normalizeEmail(data.email) })
        .returning({ ref: serviceRequests.ref, createdAt: serviceRequests.createdAt })
      if (!receipt) throw new Error('No service receipt returned')
      return receipt
    },
    async investor(data) {
      const [receipt] = await db
        .insert(investorRequests)
        .values({ ...data, emailNormalized: normalizeEmail(data.email) })
        .returning({ ref: investorRequests.ref, createdAt: investorRequests.createdAt })
      if (!receipt) throw new Error('No investor receipt returned')
      return receipt
    },
    async enquiry(data) {
      const [receipt] = await db
        .insert(contactEnquiries)
        .values({ ...data, emailNormalized: normalizeEmail(data.email) })
        .returning({ ref: contactEnquiries.ref, createdAt: contactEnquiries.createdAt })
      if (!receipt) throw new Error('No enquiry receipt returned')
      return receipt
    },
  }
}

export const submissionStore = createSubmissionStore()

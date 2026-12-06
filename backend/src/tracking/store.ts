import { desc, eq, lt } from 'drizzle-orm'
import { db as productionDb } from '../db/index.js'
import { pageViews, trackingConsents, visitorLinks } from '../db/schema.js'
import { normalizeEmail } from '../forms/email.js'
import { policyVersion, type DeviceType, type Decision } from './policy.js'

export type PageView = {
  visitorId: string
  path: string
  referrerHost: string | null
  utm: Partial<Record<'utm_source' | 'utm_medium' | 'utm_campaign' | 'utm_term' | 'utm_content', string>>
  deviceType: DeviceType
}

export function createTrackingStore(db: typeof productionDb = productionDb) {
  return {
    async recordDecision(decision: Decision, visitorId: string | null) {
      await db.insert(trackingConsents).values({ visitorId, decision, policyVersion })
    },
    /** The server decides, not the cookie: a replayed cookie after withdrawal records nothing. */
    async latestDecision(visitorId: string): Promise<Decision | null> {
      const [row] = await db.select({ decision: trackingConsents.decision }).from(trackingConsents)
        .where(eq(trackingConsents.visitorId, visitorId)).orderBy(desc(trackingConsents.decidedAt)).limit(1)
      return row?.decision === 'accepted' || row?.decision === 'rejected' ? row.decision : null
    },
    async recordView(view: PageView) {
      await db.insert(pageViews).values({
        visitorId: view.visitorId,
        path: view.path,
        referrerHost: view.referrerHost,
        utmSource: view.utm.utm_source,
        utmMedium: view.utm.utm_medium,
        utmCampaign: view.utm.utm_campaign,
        utmTerm: view.utm.utm_term,
        utmContent: view.utm.utm_content,
        deviceType: view.deviceType,
      })
    },
    /** Only a normalised email, a subject reference and "unverified" are stored. Raw form data is not copied. */
    async link(visitorId: string, subject: { kind: string; ref: string; email: string | null | undefined }) {
      const emailNormalized = normalizeEmail(subject.email)
      if (!emailNormalized) return
      await db.insert(visitorLinks).values({
        visitorId, subjectKind: subject.kind, subjectRef: subject.ref, emailNormalized, emailStatus: 'unverified',
      })
    },
    /** Withdrawal erases this visitor's page views and links. Consent records are kept as proof of the decision. */
    async erase(visitorId: string) {
      await db.delete(pageViews).where(eq(pageViews.visitorId, visitorId))
      await db.delete(visitorLinks).where(eq(visitorLinks.visitorId, visitorId))
    },
    async purgeBefore(cutoff: Date) {
      const views = await db.delete(pageViews).where(lt(pageViews.createdAt, cutoff)).returning({ id: pageViews.id })
      const links = await db.delete(visitorLinks).where(lt(visitorLinks.linkedAt, cutoff)).returning({ id: visitorLinks.id })
      const consents = await db.delete(trackingConsents).where(lt(trackingConsents.decidedAt, cutoff)).returning({ id: trackingConsents.id })
      return { pageViews: views.length, visitorLinks: links.length, consents: consents.length }
    },
  }
}

export type TrackingStore = ReturnType<typeof createTrackingStore>
export const trackingStore = createTrackingStore()

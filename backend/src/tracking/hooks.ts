import { randomUUID } from 'node:crypto'
import type { Request, Response } from 'express'
import { cookieMaxAgeMs, cookieOptions, visitorCookie, visitorIdFrom } from './policy.js'
import type { TrackingStore } from './store.js'

export type VisitorHooks = {
  /** Links the visitor to an account or submission. Only runs while the visitor's latest decision is "accepted". */
  link: (req: Request, subject: { kind: string; ref: string; email: string | null | undefined }) => Promise<void>
  /** Issues a fresh visitor ID after logout, so earlier activity cannot be tied to the next session. */
  rotate: (req: Request, res: Response) => Promise<void>
}

export const noVisitorHooks: VisitorHooks = {
  link: async () => undefined,
  rotate: async () => undefined,
}

export function visitorHooks(store: TrackingStore): VisitorHooks {
  return {
    async link(req, subject) {
      const visitorId = visitorIdFrom(req)
      if (!visitorId || !subject.email || await store.latestDecision(visitorId) !== 'accepted') return
      try {
        await store.link(visitorId, subject)
      } catch {
        // A failed link must not fail the sign-in or submission; the record is simply not kept.
        console.error('Visitor link not stored')
      }
    },
    async rotate(req, res) {
      const visitorId = visitorIdFrom(req)
      if (!visitorId || await store.latestDecision(visitorId) !== 'accepted') return
      const fresh = randomUUID()
      await store.recordDecision('accepted', fresh)
      res.cookie(visitorCookie, fresh, { ...cookieOptions, maxAge: cookieMaxAgeMs })
    },
  }
}

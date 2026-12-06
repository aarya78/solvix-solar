import { randomUUID } from 'node:crypto'
import { Router, type Request, type Response } from 'express'
import { rateLimit, ipKeyGenerator } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../env.js'
import {
  cookieMaxAgeMs, consentCookie, consentFrom, cookieOptions, deviceFrom, isBot, policyVersion, privacySignalSet,
  referrerHost, sanitizePath, sanitizeUtm, visitorCookie, visitorIdFrom,
} from './policy.js'
import type { TrackingStore } from './store.js'

const decision = z.object({ decision: z.enum(['accept', 'reject']) }).strict()

function sameOrigin(req: Request) {
  return !req.headers.origin || env.corsOrigins.includes(req.headers.origin)
}

function setDecision(res: Response, value: 'accepted' | 'rejected', visitorId: string | null) {
  res.cookie(consentCookie, value, { ...cookieOptions, maxAge: cookieMaxAgeMs })
  if (visitorId) res.cookie(visitorCookie, visitorId, { ...cookieOptions, maxAge: cookieMaxAgeMs })
  else res.clearCookie(visitorCookie, cookieOptions)
}

export function createTrackingRouter(store: TrackingStore) {
  const router = Router()
  router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() })

  const viewLimit = rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => visitorIdFrom(req) ?? ipKeyGenerator(req.ip ?? 'unknown'),
    message: { error: 'Too many requests.' },
  })
  const decisionLimit = rateLimit({
    windowMs: 15 * 60_000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => ipKeyGenerator(req.ip ?? 'unknown'),
    message: { error: 'Too many requests.' },
  })

  router.get('/consent', (req, res) => {
    res.json({ decision: consentFrom(req), policyVersion })
  })

  router.post('/consent', decisionLimit, async (req, res) => {
    if (!sameOrigin(req)) { res.status(403).json({ error: 'Request origin is not allowed.' }); return }
    if (!req.is('application/json')) { res.status(415).json({ error: 'JSON requests are required.' }); return }
    const input = decision.safeParse(req.body)
    if (!input.success) { res.status(400).json({ error: 'Choose accept or reject.' }); return }
    if (input.data.decision === 'accept') {
      const visitorId = randomUUID()
      await store.recordDecision('accepted', visitorId)
      setDecision(res, 'accepted', visitorId)
      res.json({ decision: 'accepted', policyVersion })
      return
    }
    await store.recordDecision('rejected', null)
    setDecision(res, 'rejected', null)
    res.json({ decision: 'rejected', policyVersion })
  })

  router.post('/withdraw', decisionLimit, async (req, res) => {
    if (!sameOrigin(req)) { res.status(403).json({ error: 'Request origin is not allowed.' }); return }
    const visitorId = visitorIdFrom(req)
    if (visitorId) await store.erase(visitorId)
    await store.recordDecision('rejected', visitorId)
    setDecision(res, 'rejected', null)
    res.json({ decision: 'rejected', policyVersion })
  })

  router.post('/pageview', viewLimit, async (req, res) => {
    // Everything that cannot be recorded is dropped silently so probing reveals nothing.
    const visitorId = visitorIdFrom(req)
    if (!visitorId || isBot(req) || privacySignalSet(req) || !req.is('application/json')) { res.status(204).end(); return }
    if (await store.latestDecision(visitorId) !== 'accepted') { res.status(204).end(); return }
    const body = (req.body ?? {}) as Record<string, unknown>
    const path = sanitizePath(body.path)
    if (!path) { res.status(204).end(); return }
    await store.recordView({
      visitorId,
      path,
      referrerHost: referrerHost(body.referrer),
      utm: sanitizeUtm(body.utm),
      deviceType: deviceFrom(body.device),
    })
    res.status(204).end()
  })

  return router
}

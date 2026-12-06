import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { Router, type Request, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../env.js'
import { AccountError, type AccountStore } from './store.js'
import { toolSubmission } from './validation.js'
import { issueCustomerToken, verifyCustomerToken } from './session.js'
import { noVisitorHooks, type VisitorHooks } from '../tracking/hooks.js'

const hash = (s: string) => createHash('sha256').update(s).digest('hex')
const sessionName = env.isProd ? '__Host-svx_customer' : 'svx_customer'
const cookieOptions = { httpOnly: true, secure: env.isProd, sameSite: 'lax' as const, path: '/' }
function cookie(req: Request, name: string) {
  const value = req.headers.cookie?.split(';').map((s) => s.trim()).find((s) => s.startsWith(`${name}=`))?.slice(name.length + 1) ?? ''
  return value.length <= 2048 && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value) ? value : ''
}
function publicUser(user: Awaited<ReturnType<AccountStore['signIn']>>) {
  return { id: user.id, email: user.email, displayName: user.displayName, mobile: user.mobile, credits: user.credits, trialEndsAt: user.trialEndsAt, createdAt: user.createdAt }
}
const credentials = z.object({ email: z.string().trim().toLowerCase().pipe(z.email().max(254)), password: z.string().min(1).max(256) }).strict()
const registration = credentials.extend({
  name: z.string().trim().min(1).max(160),
  mobile: z.string().max(32).trim().transform((value) => value.replace(/[\s()-]/g, '')).pipe(z.string().regex(/^\+?[1-9]\d{7,14}$/)),
  password: z.string().min(12).max(256),
}).strict()
const profileUpdate = registration.omit({ password: true }).extend({
  currentPassword: z.string().min(1).max(256),
  newPassword: z.string().min(12).max(256).optional(),
}).strict()

export function createAccountRouter(store: AccountStore, hooks: VisitorHooks = noVisitorHooks) {
  const router = Router()
  router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
  const authLimit = rateLimit({ windowMs: 15 * 60000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Too many account attempts. Try again in 15 minutes.' } })
  router.post(['/register', '/login'], authLimit, async (req, res) => {
    if (req.headers.origin && !env.corsOrigins.includes(req.headers.origin)) {
      res.status(403).json({ error: 'Request origin is not allowed.' }); return
    }
    if (!req.is('application/json')) { res.status(415).json({ error: 'JSON requests are required.' }); return }
    const signingUp = req.path === '/register'
    try {
      let user: Awaited<ReturnType<AccountStore['signIn']>>
      if (signingUp) user = await store.register(registration.parse(req.body), env.TRIAL_DAYS)
      else {
        const input = credentials.parse(req.body)
        user = await store.signIn(input.email, input.password)
      }
      const { token, expiresAt } = await issueCustomerToken(user.id)
      const csrfToken = randomBytes(32).toString('hex')
      await store.createSession(user.id, hash(token), csrfToken, expiresAt)
      await hooks.link(req, { kind: 'customer_account', ref: user.id, email: user.email })
      const old = cookie(req, sessionName)
      if (old) await store.logout(hash(old))
      res.cookie(sessionName, token, { ...cookieOptions, maxAge: Math.max(0, expiresAt.getTime() - Date.now()) })
      res.status(signingUp ? 201 : 200).json({ user: publicUser(user), csrfToken, expiresAt })
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: signingUp ? 'Enter your name, valid email, mobile number (8–15 digits), and a password of 12–256 characters.' : 'Enter a valid email and password.' }); return
      }
      if (error instanceof AccountError) { res.status(error.status).json({ error: error.message }); return }
      throw error
    }
  })
  router.use(async (req, res, next) => {
    const token = cookie(req, sessionName)
    const subject = token ? await verifyCustomerToken(token) : undefined
    const session = subject ? await store.session(hash(token)) : undefined
    if (!session || session.user.id !== subject) {
      res.clearCookie(sessionName, cookieOptions)
      res.status(401).json({ error: 'Your session has ended. Please log in again.' }); return
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const csrf = req.get('X-CSRF-Token') ?? ''
      if ((req.headers.origin && !env.corsOrigins.includes(req.headers.origin)) || !/^[a-f0-9]{64}$/.test(csrf) ||
        !timingSafeEqual(Buffer.from(csrf), Buffer.from(session.csrfToken))) {
        res.status(403).json({ error: 'Session verification failed. Reload and try again.' }); return
      }
      if (!req.is('application/json')) { res.status(415).json({ error: 'JSON requests are required.' }); return }
    }
    res.locals.account = session
    next()
  })
  router.get('/session', (_req, res) => res.json({ user: publicUser(res.locals.account.user), csrfToken: res.locals.account.csrfToken, expiresAt: res.locals.account.expiresAt }))
  router.post('/profile', rateLimit({ windowMs: 15 * 60000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Too many profile update attempts. Try again in 15 minutes.' } }), async (req, res) => {
    const input = profileUpdate.safeParse(req.body)
    if (!input.success) { res.status(400).json({ error: 'Check your name, email, mobile and current password. New passwords need 12–256 characters.' }); return }
    try {
      const result = await store.updateProfile(res.locals.account.user.id, input.data)
      if (result.reauthenticate) res.clearCookie(sessionName, cookieOptions)
      res.json({ user: publicUser(result.user), reauthenticate: result.reauthenticate })
    } catch (error) {
      if (error instanceof AccountError) { res.status(error.status).json({ error: error.message }); return }
      throw error
    }
  })
  router.post('/logout', async (req, res) => {
    await store.logout(hash(cookie(req, sessionName)))
    res.clearCookie(sessionName, cookieOptions)
    await hooks.rotate(req, res)
    res.status(204).end()
  })
  router.post('/submit', rateLimit({ windowMs: 60000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false }), async (req, res) => {
    const parsed = toolSubmission.safeParse(req.body)
    if (!parsed.success) { res.status(400).json({ error: 'Check your tool inputs. Enter valid positive dimensions, loads and costs within the supported ranges.' }); return }
    try {
      const saved = await store.submit(res.locals.account.user.id, parsed.data)
      res.json({ user: publicUser(saved.user), results: saved.results })
    } catch (error) {
      if (error instanceof AccountError) { res.status(error.status).json({ error: error.message }); return }
      res.status(503).json({ error: 'Could not confirm your submission. Retry with the same inputs; you will not be charged twice.' })
    }
  })
  router.use((error: unknown, _req: Request, res: Response, _next: unknown) => {
    console.error('Account API unavailable', error instanceof AccountError ? error.message : '')
    res.status(503).json({ error: 'Account service is unavailable. Please try again.' })
  })
  return router
}

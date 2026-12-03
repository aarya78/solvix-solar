import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { json, Router, type Request, type Response, type NextFunction } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../env.js'
import { verifyPassword, hashPassword } from './password.js'
import type { AdminSession, AdminStore } from './types.js'
import { calculatorInput, newsInput, recordVersion } from './resource-validation.js'
import { panelJobInput } from '../panels/validation.js'
import { validateBlock, isBlockKey } from '../cms/catalog.js'
import { createAdminMediaRouter } from '../cms/media.js'

const kind = z.enum(['service', 'investor', 'enquiry'])
const status = z.enum(['new', 'contacted', 'scheduled', 'closed', 'spam'])
const cookieName = env.isProd ? '__Host-svx_admin' : 'svx_admin'
const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const dummyHash = hashPassword(randomBytes(32).toString('hex'))

function sessionToken(req: Request): string {
  const value =
    req.headers.cookie
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${cookieName}=`))
      ?.slice(cookieName.length + 1) ?? ''
  return /^[a-f0-9]{64}$/.test(value) ? value : ''
}

export function createAdminRouter(store: AdminStore) {
  const router = Router()
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  router.use((req, res, next) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.headers.origin && !env.corsOrigins.includes(req.headers.origin)) {
        res.status(403).json({ error: 'This origin is not allowed.' })
        return
      }
      if (!req.is('application/json')) {
        res.status(415).json({ error: 'JSON requests are required.' })
        return
      }
    }
    next()
  })

  router.post(
    '/login',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: 'Too many sign-in attempts. Try again in 15 minutes.' },
    }),
    async (req, res) => {
      const input = z
        .object({
          email: z
            .email()
            .max(200)
            .transform((s) => s.toLowerCase()),
          password: z.string().min(1).max(256),
        })
        .safeParse(req.body)
      if (!input.success) {
        res.status(400).json({ error: 'Enter a valid email and password.' })
        return
      }
      const user = await store.findUser(input.data.email)
      const valid = await verifyPassword(
        input.data.password,
        user?.passwordHash ?? (await dummyHash),
      )
      if (!valid || !user || !['admin', 'editor'].includes(user.role)) {
        res.status(401).json({ error: 'Email or password is incorrect.' })
        return
      }
      const token = randomBytes(32).toString('hex')
      const csrfToken = randomBytes(32).toString('hex')
      const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000)
      await store.createSession(user.id, hash(token), csrfToken, expiresAt)
      const old = sessionToken(req)
      if (old) await store.deleteSession(hash(old))
      res.cookie(cookieName, token, {
        httpOnly: true,
        secure: env.isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 8 * 60 * 60 * 1000,
      })
      res.json({
        user: { id: user.id, email: user.email, displayName: user.displayName, role: user.role },
        csrfToken,
      })
    },
  )

  router.use(
    async (req: Request, res: Response<unknown, { session: AdminSession }>, next: NextFunction) => {
      const token = sessionToken(req)
      const session = token ? await store.getSession(hash(token)) : undefined
      if (!session || !['admin', 'editor'].includes(session.user.role)) {
        res.status(401).json({ error: 'Sign in to access the admin workspace.' })
        return
      }
      if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        const csrf = req.get('X-CSRF-Token') ?? ''
        if (
          !/^[a-f0-9]{64}$/.test(csrf) ||
          !timingSafeEqual(Buffer.from(csrf), Buffer.from(session.csrfToken))
        ) {
          res.status(403).json({ error: 'Session verification failed. Reload and try again.' })
          return
        }
      }
      res.locals.session = session
      next()
    },
  )
  router.get('/session', (_req, res) => {
    res.json(res.locals.session)
  })
  router.use('/media', json({limit:'12mb'}), createAdminMediaRouter(store.media))
  router.use('/content', json({limit:'512kb'}))
  router.post('/users', async (req, res) => {
    if (res.locals.session.user.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can add admin users.' })
      return
    }
    const input = z
      .object({
        displayName: z.string().trim().min(1, 'Enter a name.').max(160),
        email: z
          .string()
          .trim()
          .pipe(z.email().max(200))
          .transform((value) => value.toLowerCase()),
        password: z.string().min(12, 'Password must contain at least 12 characters.').max(256),
      })
      .strict()
      .safeParse(req.body)
    if (!input.success) {
      res.status(400).json({ error: input.error.issues[0]?.message ?? 'Invalid account details.' })
      return
    }
    const { email, displayName, password } = input.data
    const user = await store.createUser(
      { email, displayName, passwordHash: await hashPassword(password) },
      res.locals.session.user.email,
    )
    if (!user) {
      res.status(409).json({ error: 'An account with this email already exists.' })
      return
    }
    res.status(201).json({ user })
  })
  router.post('/logout', async (req, res) => {
    await store.deleteSession(hash(sessionToken(req)))
    res.clearCookie(cookieName, { httpOnly: true, secure: env.isProd, sameSite: 'lax', path: '/' })
    res.status(204).end()
  })
  router.get('/overview', async (_req, res) => {
    res.json(await store.overview())
  })
  router.get('/requests', async (req, res) => {
    const parsed = z
      .object({
        page: z.coerce.number().int().min(1).max(100000).default(1),
        pageSize: z.coerce.number().int().min(1).max(50).default(20),
        search: z.string().trim().max(160).default(''),
        kind: kind.optional(),
        status: status.optional(),
        view: z.enum(['active', 'today', 'urgent']).optional(),
      })
      .safeParse(req.query)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid request filters.' })
      return
    }
    res.json(await store.requests(parsed.data))
  })
  router.patch('/requests/:kind/:id', async (req, res) => {
    const params = z.object({ kind, id: z.uuid() }).safeParse(req.params)
    const body = z.object({ status, expectedStatus: status }).strict().safeParse(req.body)
    if (!params.success || !body.success) {
      res.status(400).json({ error: 'Invalid request or status.' })
      return
    }
    const saved = await store.updateStatus(
      params.data.kind,
      params.data.id,
      body.data.status,
      body.data.expectedStatus,
      res.locals.session.user.email,
    )
    if (!saved) {
      res
        .status(409)
        .json({ error: 'This request changed or no longer exists. Refresh before updating.' })
      return
    }
    res.json({ ok: true })
  })
  router.get('/content', async (_req, res) => {
    res.json(await store.content())
  })
  router.get('/content/:key/revisions', async (req, res) => {
    if (req.params.key!.length > 160) {
      res.status(400).json({ error: 'Invalid content key.' })
      return
    }
    res.json(await store.revisions(String(req.params.key)))
  })
  router.put('/content/:key', async (req, res) => {
    const key = z
      .string()
      .regex(/^[a-zA-Z0-9_.-]{1,160}$/)
      .safeParse(req.params.key)
    const body = z
      .object({
        value: z.json(),
        published: z.literal(false),
        expectedUpdatedAt: z.iso.datetime({ offset: true }).nullable(),
      })
      .strict()
      .safeParse(req.body)
    if (!key.success || !body.success) {
      res.status(400).json({ error: 'Invalid content key or JSON document.' })
      return
    }
    if (res.locals.session.user.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can change content.' })
      return
    }
    const content = validateBlock(key.data, body.data.value)
    if (isBlockKey(key.data) && !content.success) {
      res.status(400).json({ error: content.error.issues[0]?.message ?? 'Invalid block content.' })
      return
    }
    if (!isBlockKey(key.data) && body.data.published) {
      res.status(400).json({ error: 'Unregistered blocks can only be saved as legacy drafts.' })
      return
    }
    const saved = await store.saveContent(
      key.data,
      body.data.value,
      body.data.published,
      body.data.expectedUpdatedAt,
      res.locals.session.user.email,
    )
    if (!saved) {
      res.status(409).json({ error: 'Content changed since you opened it. Refresh before saving.' })
      return
    }
    res.json({ ok: true })
  })
  router.post('/content/:key/:action', async (req, res) => {
    if (res.locals.session.user.role !== 'admin') { res.status(403).json({ error:'Only administrators can change content.' }); return }
    const params = z.object({ key:z.string().max(160), action:z.enum(['publish','unpublish','restore']) }).safeParse(req.params)
    const body = z.object({ expectedUpdatedAt:z.iso.datetime({ offset:true }), revisionId:z.uuid().optional() }).strict().safeParse(req.body)
    if (!params.success || !body.success) { res.status(400).json({ error:'Invalid content action.' }); return }
    if (params.data.action === 'publish') {
      const library = await store.content() as { items: { key:string; value:unknown }[] }
      const block = library.items.find(b => b.key === params.data.key)
      if (!block || !validateBlock(block.key, block.value).success) { res.status(400).json({ error:'This block is not valid for publication.' }); return }
    }
    const saved = await store.contentAction(params.data.key, params.data.action, body.data.expectedUpdatedAt, res.locals.session.user.email, body.data.revisionId)
    res.status(saved ? 200 : 409).json(saved ? { ok:true } : { error:'Content changed. Refresh before continuing.' })
  })
  router.delete('/content/:key', async (req, res) => {
    if (res.locals.session.user.role !== 'admin') { res.status(403).json({ error:'Only administrators can delete content.' }); return }
    const body = z.object({ expectedUpdatedAt:z.iso.datetime({ offset:true }), confirm:z.literal(true) }).strict().safeParse(req.body)
    if (!body.success || String(req.params.key).length > 160) { res.status(400).json({ error:'Confirm deletion and supply the current version.' }); return }
    const saved = await store.contentAction(String(req.params.key), 'delete', body.data.expectedUpdatedAt, res.locals.session.user.email)
    res.status(saved ? 200 : 409).json(saved ? { ok:true } : { error:'Content changed. Refresh before deleting.' })
  })
  router.get('/resources/:kind', async (req, res) => {
    const parsed = z.enum(['news', 'calculator', 'panels', 'team']).safeParse(req.params.kind)
    if (!parsed.success) {
      res.status(404).json({ error: 'Resource not found.' })
      return
    }
    if (parsed.data === 'team' && res.locals.session.user.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can view the team directory.' })
      return
    }
    res.json(await store.resources(parsed.data))
  })
  router.post('/resources/:kind', saveResource)
  router.patch('/resources/:kind/:id', saveResource)

  async function saveResource(req: Request, res: Response) {
    if (res.locals.session.user.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can add or update these records.' })
      return
    }
    const params = z
      .object({ kind: z.enum(['news', 'calculator', 'panels']), id: z.uuid().optional() })
      .safeParse(req.params)
    if (!params.success) {
      res.status(400).json({ error: 'Invalid resource or record ID.' })
      return
    }
    const { kind, id } = params.data
    const versionField = id ? recordVersion : z.never().optional()
    const parsed = (
      kind === 'news'
        ? newsInput.extend({ expectedVersion: versionField })
        : kind === 'panels'
          ? panelJobInput.extend({ expectedVersion: versionField })
        : calculatorInput.extend({ expectedVersion: versionField })
    ).safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid record.' })
      return
    }
    const { expectedVersion, ...data } = parsed.data
    const result =
      kind === 'news'
        ? await store.saveNews(
            id ?? null,
            newsInput.parse(data),
            expectedVersion ?? null,
            res.locals.session.user.email,
          )
        : kind === 'panels'
          ? await store.savePanel(
              id ?? null,
              panelJobInput.parse(data),
              expectedVersion ?? null,
              res.locals.session.user.email,
            )
        : await store.saveCalculator(
            id ?? null,
            calculatorInput.parse(data),
            expectedVersion ?? null,
            res.locals.session.user.email,
          )
    if (result !== 'saved') {
      res
        .status(409)
        .json({
          error:
            result === 'duplicate'
              ? 'A news item with this URL already exists.'
              : 'This record changed or no longer exists. Close the editor and refresh before updating.',
        })
      return
    }
    res.status(id ? 200 : 201).json({ ok: true })
  }
  return router
}

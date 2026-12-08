import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { Router, type NextFunction, type Request, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../env.js'
import { isBlockKey, isPublicBlock } from '../cms/catalog.js'
import type { AdminStore } from './store.js'
import { leadStore, type LeadStore } from './leads.js'
import { timelineQuery, visitorQuery, visitorStore, type VisitorStore } from './visitors.js'
import { reportStore, summarise, type ReportStore } from './reports.js'
import { articleStore, type ArticleStore } from '../articles/store.js'
import { createAdminArticlesRouter } from '../articles/router.js'
import { currentIstMonth, monthPattern } from './time.js'
import { createLeadsRouter } from './leads-router.js'
import { fail, requireRole, sendCsv } from './http.js'
import {
  auditQuery, customerExportColumns, customerPatch, customerQuery, cmsSave, idParam, listQuery, pick, statusBody,
  submissionColumns, submissionKinds, toCsv, userCreate, userPatch, type Role, type SubmissionKind,
} from './policy.js'

export const adminSessionSeconds = 8 * 60 * 60
const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const cookieName = env.isProd ? '__Host-svx_admin' : 'svx_admin'
const cookieOptions = { httpOnly: true, secure: env.isProd, sameSite: 'strict' as const, path: '/' }
const opaqueToken = /^[a-f0-9]{64}$/
const credentials = z.object({ email: z.string().trim().toLowerCase().pipe(z.email().max(254)), password: z.string().min(1).max(256) }).strict()
const exportName = /^(service|investor|enquiry|customers)\.csv$/

function tokenFrom(req: Request) {
  const value = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) ?? ''
  return opaqueToken.test(value) ? value : ''
}

function publicUser(user: { id: string; email: string; displayName: string | null; role: string }) {
  return { id: user.id, email: user.email, displayName: user.displayName, role: user.role as Role }
}

export function createAdminRouter(store: AdminStore, leads: LeadStore = leadStore, visitors: VisitorStore = visitorStore, reports: ReportStore = reportStore, articles: ArticleStore = articleStore) {
  const router = Router()
  router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() })

  const loginLimit = rateLimit({
    windowMs: 15 * 60000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Too many sign-in attempts. Try again in 15 minutes.' },
  })

  router.post('/login', loginLimit, async (req, res) => {
    if (req.headers.origin && !env.corsOrigins.includes(req.headers.origin)) { res.status(403).json({ error: 'Request origin is not allowed.' }); return }
    if (!req.is('application/json')) { res.status(415).json({ error: 'JSON requests are required.' }); return }
    try {
      const input = credentials.parse(req.body)
      const user = await store.signIn(input.email, input.password)
      const token = randomBytes(32).toString('hex')
      const csrfToken = randomBytes(32).toString('hex')
      const expiresAt = new Date(Date.now() + adminSessionSeconds * 1000)
      await store.createSession(user.id, hash(token), csrfToken, expiresAt)
      await store.touchLogin(user.id)
      res.cookie(cookieName, token, { ...cookieOptions, maxAge: adminSessionSeconds * 1000 })
      res.json({ user: publicUser(user), csrfToken, expiresAt })
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.use(async (req, res, next) => {
    const token = tokenFrom(req)
    const session = token ? await store.session(hash(token)) : undefined
    if (!session) {
      res.clearCookie(cookieName, cookieOptions)
      res.status(401).json({ error: 'Please sign in to the admin panel.' })
      return
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const csrf = req.get('X-CSRF-Token') ?? ''
      if ((req.headers.origin && !env.corsOrigins.includes(req.headers.origin)) || !opaqueToken.test(csrf) ||
        !timingSafeEqual(Buffer.from(csrf), Buffer.from(session.csrfToken))) {
        res.status(403).json({ error: 'Session verification failed. Reload and try again.' })
        return
      }
      if (req.path !== '/logout' && !req.is('application/json')) {
        res.status(415).json({ error: 'JSON requests are required.' })
        return
      }
    }
    res.locals.admin = session
    next()
  })

  router.use('/leads', createLeadsRouter(leads, store))
  router.use('/articles', createAdminArticlesRouter(articles, store))

  router.get('/session', (_req, res) => {
    res.json({ user: publicUser(res.locals.admin), csrfToken: res.locals.admin.csrfToken, expiresAt: res.locals.admin.expiresAt })
  })
  router.post('/logout', async (req, res) => {
    await store.logout(hash(tokenFrom(req)))
    res.clearCookie(cookieName, cookieOptions)
    res.status(204).end()
  })

  router.get('/summary', async (_req, res) => {
    res.json({ submissions: await store.summary() })
  })

  router.get('/submissions/:kind', async (req, res) => {
    const kind = z.enum(submissionKinds).safeParse(req.params.kind)
    const query = listQuery.safeParse(req.query)
    if (!kind.success || !query.success) { res.status(400).json({ error: 'Unknown list or invalid filter.' }); return }
    res.json(await store.listSubmissions(kind.data, res.locals.admin.role, query.data))
  })
  router.patch('/submissions/:kind/:id', async (req, res) => {
    try {
      const kind = z.enum(submissionKinds).parse(req.params.kind) as SubmissionKind
      const id = idParam.parse(req.params.id)
      const input = statusBody.parse(req.body)
      const change = await store.updateSubmissionStatus(kind, id, input.status)
      await store.audit(res.locals.admin.email, 'submission.status', `${kind}:${id}`, { from: change.from, to: change.to })
      res.json({ id, status: change.to })
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.get('/customers', async (req, res) => {
    const query = customerQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
    if (query.data.q && res.locals.admin.role !== 'admin') { res.status(403).json({ error: 'Search by personal data is limited to admins.' }); return }
    res.json(await store.listCustomers(res.locals.admin.role, query.data))
  })
  router.get('/customers/:id', requireRole('admin'), async (req, res) => {
    try {
      const id = idParam.parse(req.params.id)
      const profile = await store.customerDetail(id)
      const [calculations, requests] = await Promise.all([store.customerCalculations(id), store.customerRequests(profile)])
      res.json({ profile, calculations, requests, panelDesigns: [] })
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })
  router.patch('/customers/:id', requireRole('admin'), async (req, res) => {
    try {
      const id = idParam.parse(req.params.id)
      const { status, ...fields } = customerPatch.parse(req.body)
      if (status) {
        const change = await store.setCustomerStatus(id, status)
        await store.audit(res.locals.admin.email, 'customer.status', `customer:${id}`, change)
      }
      if (Object.keys(fields).length) {
        const change = await store.updateCustomer(id, fields)
        await store.audit(res.locals.admin.email, 'customer.update', `customer:${id}`, { before: change.before, after: change.after })
      }
      res.json(await store.customerDetail(id))
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.get('/users', requireRole('admin'), async (req, res) => {
    const query = listQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
    res.json(await store.listUsers(query.data))
  })
  router.post('/users', requireRole('admin'), async (req, res) => {
    try {
      const input = userCreate.parse(req.body)
      const user = await store.createUser(input)
      await store.audit(res.locals.admin.email, 'user.create', `user:${user.id}`, { role: user.role })
      res.status(201).json(user)
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })
  router.patch('/users/:id', requireRole('admin'), async (req, res) => {
    try {
      const id = idParam.parse(req.params.id)
      const input = userPatch.parse(req.body)
      const user = await store.updateUser(id, input, res.locals.admin.id)
      await store.audit(res.locals.admin.email, 'user.update', `user:${id}`, {
        changed: Object.keys(input).filter((key) => key !== 'password'), passwordReset: input.password !== undefined,
        role: user.role, active: user.active,
      })
      res.json(user)
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.get('/cms-blocks', async (req, res) => {
    const query = listQuery.omit({ status: true }).safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
    res.json(await store.listCmsBlocks(query.data))
  })
  router.get('/cms-blocks/:key', async (req, res) => {
    const key = req.params.key
    if (!isBlockKey(key) || !isPublicBlock(key)) { res.status(404).json({ error: 'Unknown content block.' }); return }
    res.json(await store.cmsBlock(key))
  })
  router.put('/cms-blocks/:key', async (req, res) => {
    try {
      const key = req.params.key
      if (!isBlockKey(key) || !isPublicBlock(key)) { res.status(404).json({ error: 'Unknown content block.' }); return }
      const input = cmsSave.parse(req.body)
      const saved = await store.saveCmsBlock(key, input.value, input.publish, res.locals.admin.email)
      await store.audit(res.locals.admin.email, input.publish ? 'cms.publish' : 'cms.draft', `cms:${key}`, { publish: saved.publish })
      res.json({ key, published: saved.publish })
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.get('/visitors', requireRole('admin'), async (req, res) => {
    const query = visitorQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
    res.json(await visitors.list(query.data))
  })
  router.get('/visitors/:id', requireRole('admin'), async (req, res) => {
    try {
      const id = idParam.parse(req.params.id)
      const query = timelineQuery.parse(req.query)
      res.json(await visitors.detail(id, query.page, query.pageSize))
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })
  router.get('/customers/:id/visits', requireRole('admin'), async (req, res) => {
    try {
      const id = idParam.parse(req.params.id)
      const query = timelineQuery.parse(req.query)
      await store.customerDetail(id)
      res.json(await visitors.customerHistory(id, query.page, query.pageSize))
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.get('/reports/monthly', requireRole('admin'), async (req, res) => {
    const month = typeof req.query.month === 'string' ? req.query.month : currentIstMonth(new Date())
    if (!monthPattern.test(month)) { res.status(400).json({ error: 'Choose a month as YYYY-MM.' }); return }
    res.json({ month, ...summarise(await reports.monthly(month)) })
  })
  router.get('/reports/monthly/export', requireRole('admin'), async (req, res) => {
    const month = typeof req.query.month === 'string' ? req.query.month : currentIstMonth(new Date())
    if (!monthPattern.test(month)) { res.status(400).json({ error: 'Choose a month as YYYY-MM.' }); return }
    const rows = await reports.monthly(month)
    await store.audit(res.locals.admin.email, 'export', 'report:monthly', { month, rows: rows.length })
    const columns = ['month', 'kind', 'status', 'total'] as const
    sendCsv(res, `report-${month}`, toCsv(rows.map((row) => ({ month, ...row })), columns))
  })

  router.get('/audit', requireRole('admin'), async (req, res) => {
    const query = auditQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
    res.json(await store.listAudit(query.data))
  })

  router.get('/exports/:name', requireRole('admin'), async (req, res) => {
    const match = exportName.exec(String(req.params.name))
    if (!match) { res.status(404).json({ error: 'Unknown export.' }); return }
    const resource = match[1]!
    if (resource === 'customers') {
      const customers = customerQuery.safeParse(req.query)
      if (!customers.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
      const rows = await store.exportCustomers(customers.data)
      await store.audit(res.locals.admin.email, 'export', 'customers', {
        rows: rows.length, q: Boolean(customers.data.q), status: customers.data.status, from: customers.data.from ?? null, to: customers.data.to ?? null,
      })
      sendCsv(res, 'customers', toCsv(rows, customerExportColumns))
      return
    }
    const query = listQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
    const filter = { q: query.data.q ? true : false, status: query.data.status ?? null }
    const kind = resource as SubmissionKind
    const rows = await store.exportSubmissions(kind, query.data)
    await store.audit(res.locals.admin.email, 'export', resource, { rows: rows.length, ...filter })
    sendCsv(res, resource, toCsv(rows.map((row) => pick(row, submissionColumns[kind])), submissionColumns[kind]))
  })

  router.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (fail(res, error)) return
    console.error('Admin API unavailable', error instanceof Error ? error.name : '')
    res.status(503).json({ error: 'Admin service is unavailable. Please try again.' })
  })

  return router
}

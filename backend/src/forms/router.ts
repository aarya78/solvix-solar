import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import type { z } from 'zod'
import { enquirySubmission, investorSubmission, jobSubmission, serviceSubmission } from './validation.js'
import { noVisitorHooks, type VisitorHooks } from '../tracking/hooks.js'
import type { EnquirySubmission, InvestorSubmission, JobSubmission, ServiceSubmission } from './validation.js'

type Receipt = { ref: string; createdAt: Date }
export interface SubmissionStore {
  service: (data: ServiceSubmission & { ref: string }) => Promise<Receipt>
  investor: (data: InvestorSubmission & { ref: string }) => Promise<Receipt>
  enquiry: (data: EnquirySubmission & { ref: string }) => Promise<Receipt>
  job: (data: JobSubmission & { ref: string }) => Promise<Receipt>
}

const kindByPrefix: Record<string, string> = { SVX: 'service_request', MTG: 'investor_request', ENQ: 'contact_enquiry', JOB: 'job_application' }

export function createFormsRouter(store: SubmissionStore, limit = 10, hooks: VisitorHooks = noVisitorHooks) {
  const router = Router()
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many submissions. Please try again in 15 minutes or call us.' },
  })

  function register<T extends object>(
    path: string,
    prefix: string,
    schema: z.ZodType<T>,
    save: (data: T & { ref: string }) => Promise<Receipt>,
  ) {
    router.post(path, limiter, async (req, res) => {
      res.set('Cache-Control', 'no-store')
      const parsed = schema.safeParse(req.body)
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message ?? 'Invalid submission.',
          fields: parsed.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })),
        })
        return
      }

      const date = new Date().toISOString().slice(2, 10).replace(/-/g, '')
      const ref = `${prefix}-${date}-${randomBytes(5).toString('hex').toUpperCase()}`
      try {
        const receipt = await save({ ...parsed.data, ref })
        await hooks.link(req, { kind: kindByPrefix[prefix] ?? 'form', ref: receipt.ref, email: (parsed.data as { email?: string | null }).email })
        res.status(201).json({ ok: true, ...receipt })
      } catch (err) {
        // Log the underlying reason only: the query wrapper's message includes submitted values as params.
        const reason = err instanceof Error
          ? (err.cause instanceof Error ? err.cause.message : err.message.split('\nparams:')[0])
          : 'unknown error'
        console.error(`Failed to persist ${prefix} submission:`, reason)
        res.status(503).json({ error: 'We could not save your request. Please try again or contact us by phone or WhatsApp.' })
      }
    })
  }

  register('/service-requests', 'SVX', serviceSubmission, store.service)
  register('/investor-requests', 'MTG', investorSubmission, store.investor)
  register('/enquiries', 'ENQ', enquirySubmission, store.enquiry)
  register('/job-applications', 'JOB', jobSubmission, store.job)

  return router
}

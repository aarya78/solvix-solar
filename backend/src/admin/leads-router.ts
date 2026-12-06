import { Router } from 'express'
import { z } from 'zod'
import type { AdminStore } from './store.js'
import type { LeadStore } from './leads.js'
import { fail, requireRole, sendCsv } from './http.js'
import { idParam, leadExportColumns, leadPatch, leadQuery, pick, submissionKinds, toCsv, type SubmissionKind } from './policy.js'

const kindParam = z.enum(submissionKinds)

export function createLeadsRouter(leads: LeadStore, store: AdminStore) {
  const router = Router()
  router.use(requireRole('admin'))

  router.get('/:kind/export', async (req, res) => {
    try {
      const kind = kindParam.parse(req.params.kind) as SubmissionKind
      const query = leadQuery.parse(req.query)
      const rows = await leads.exportLeads(kind, query)
      await store.audit(res.locals.admin.email, 'export', `leads:${kind}`, {
        rows: rows.length, q: Boolean(query.q), status: query.status ?? null, assignee: query.assignee ?? null,
      })
      sendCsv(res, `leads-${kind}`, toCsv(rows.map((row) => pick(row, leadExportColumns[kind])), leadExportColumns[kind]))
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.get('/:kind', async (req, res) => {
    try {
      const kind = kindParam.parse(req.params.kind) as SubmissionKind
      const query = leadQuery.parse(req.query)
      res.json(await leads.listGroups(kind, query))
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.get('/:kind/:id', async (req, res) => {
    try {
      const kind = kindParam.parse(req.params.kind) as SubmissionKind
      const id = idParam.parse(req.params.id)
      res.json(await leads.detail(kind, id))
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.patch('/:kind/:id', async (req, res) => {
    try {
      const kind = kindParam.parse(req.params.kind) as SubmissionKind
      const id = idParam.parse(req.params.id)
      const input = leadPatch.parse(req.body)
      if (input.status === 'scheduled' && !input.scheduledAt) {
        res.status(400).json({ error: 'Choose the day and time for this appointment.' })
        return
      }
      if (input.scheduledAt && new Date(input.scheduledAt).getTime() < Date.now() - 5 * 60_000) {
        res.status(400).json({ error: 'Choose a time in the future.' })
        return
      }
      const change = await leads.update(kind, id, {
        ...input,
        scheduledAt: input.scheduledAt === undefined ? undefined : input.scheduledAt === null ? null : new Date(input.scheduledAt),
      })
      await store.audit(res.locals.admin.email, 'lead.update', `lead:${kind}:${id}`, {
        changed: Object.keys(input).filter((key) => key !== 'internalNotes'),
        status: { from: change.from.status, to: change.to.status },
        assignee: { from: change.from.assigneeId, to: change.to.assigneeId },
        notesChanged: change.notesChanged,
      })
      res.json({ id, status: change.to.status, assigneeId: change.to.assigneeId, scheduledAt: change.scheduledAt })
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  return router
}

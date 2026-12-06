import type { NextFunction, Request, Response } from 'express'
import { z } from 'zod'
import { AdminError } from './store.js'
import type { Role } from './policy.js'

export function fail(res: Response, error: unknown): boolean {
  if (error instanceof AdminError) { res.status(error.status).json({ error: error.message }); return true }
  if (error instanceof z.ZodError) {
    res.status(400).json({ error: 'Check the highlighted fields and try again.', fields: error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message })) })
    return true
  }
  return false
}

export function requireRole(...allowed: Role[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (!allowed.includes(res.locals.admin.role)) {
      res.status(403).json({ error: 'Your role cannot perform this action.' })
      return
    }
    next()
  }
}

export function sendCsv(res: Response, name: string, body: string) {
  res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}.csv"` }).send(body)
}

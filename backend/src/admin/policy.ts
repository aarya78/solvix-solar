import { z } from 'zod'
import { requestStatus } from '../db/schema.js'

export const roles = ['admin', 'editor'] as const
export type Role = (typeof roles)[number]

export const submissionKinds = ['service', 'investor', 'enquiry'] as const
export type SubmissionKind = (typeof submissionKinds)[number]

export const requestStatuses = requestStatus.enumValues

/** Columns an editor may see. Everything else (names, phones, emails, addresses, free text) is admin-only. */
export const editorSubmissionFields: Record<SubmissionKind, readonly string[]> = {
  service: ['id', 'ref', 'service', 'status', 'urgency', 'customerType', 'preferredDate', 'createdAt'],
  investor: ['id', 'ref', 'partyType', 'areaOfInterest', 'ticketSize', 'meetingMode', 'preferredDate', 'preferredTime', 'status', 'createdAt'],
  enquiry: ['id', 'ref', 'interest', 'status', 'createdAt'],
}

export const submissionColumns: Record<SubmissionKind, readonly string[]> = {
  service: ['id', 'ref', 'service', 'status', 'name', 'phone', 'email', 'address', 'preferredDate', 'urgency', 'customerType', 'message', 'details', 'sourceUrl', 'userAgent', 'createdAt'],
  investor: ['id', 'ref', 'status', 'name', 'organisation', 'phone', 'email', 'partyType', 'areaOfInterest', 'ticketSize', 'meetingMode', 'preferredDate', 'preferredTime', 'message', 'createdAt'],
  enquiry: ['id', 'ref', 'status', 'name', 'phone', 'email', 'interest', 'message', 'createdAt'],
}

/** Lead exports add the assignee and internal notes, which are staff-only. */
export const leadExportColumns: Record<SubmissionKind, readonly string[]> = {
  service: [...submissionColumns.service, 'assigneeEmail', 'internalNotes'],
  investor: [...submissionColumns.investor, 'assigneeEmail', 'internalNotes'],
  enquiry: [...submissionColumns.enquiry, 'assigneeEmail', 'internalNotes'],
}

export const leadPatch = z.object({
  status: z.enum(requestStatuses).optional(),
  assigneeId: z.uuid().nullable().optional(),
  internalNotes: z.string().trim().max(4000).nullable().optional(),
  scheduledAt: z.iso.datetime({ offset: true }).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Nothing to change.')

export const customerExportColumns = ['id', 'displayName', 'email', 'mobile', 'createdAt', 'lastLoginAt', 'credits', 'calculations', 'status', 'trialEndsAt'] as const

export const exportLimit = 5000

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  status: z.enum(requestStatuses).optional(),
})
export type ListQuery = z.infer<typeof listQuery>

export const leadQuery = listQuery.extend({
  assignee: z.union([z.literal('unassigned'), z.uuid()]).optional(),
})
export type LeadQuery = z.infer<typeof leadQuery>

export const idParam = z.uuid()

export const statusBody = z.object({ status: z.enum(requestStatuses) }).strict()

export const customerStatuses = ['active', 'disabled'] as const
export const customerSorts = ['registered', 'lastLogin', 'name', 'email', 'credits', 'calculations', 'status'] as const

export const customerQuery = listQuery.omit({ status: true }).extend({
  status: z.enum(['all', ...customerStatuses]).default('all'),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  sort: z.enum(customerSorts).default('registered'),
  dir: z.enum(['asc', 'desc']).default('desc'),
})
export type CustomerQuery = z.infer<typeof customerQuery>

export const customerPatch = z.object({
  credits: z.number().int().min(0).max(100000).optional(),
  trialEndsAt: z.iso.datetime().nullable().optional(),
  status: z.enum(customerStatuses).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Nothing to change.')

export const userCreate = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  displayName: z.string().trim().min(1).max(160),
  role: z.enum(roles),
  password: z.string().min(12).max(256),
}).strict()

export const userPatch = z.object({
  displayName: z.string().trim().min(1).max(160).optional(),
  role: z.enum(roles).optional(),
  active: z.boolean().optional(),
  password: z.string().min(12).max(256).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'Nothing to change.')

export const cmsSave = z.object({
  value: z.unknown(),
  publish: z.boolean(),
}).strict()

export const auditQuery = listQuery.omit({ status: true })

export function pick<T extends Record<string, unknown>>(row: T, fields: readonly string[]) {
  return Object.fromEntries(fields.filter((field) => field in row).map((field) => [field, row[field]]))
}

/** Escapes spreadsheet formula triggers so exported cells cannot run as formulas. */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  let text = value instanceof Date ? value.toISOString() : typeof value === 'object' ? JSON.stringify(value) : String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function toCsv(rows: Record<string, unknown>[], columns: readonly string[]): string {
  const lines = [columns.join(','), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(','))]
  return `\uFEFF${lines.join('\r\n')}\r\n`
}

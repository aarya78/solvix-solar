import type { Request } from 'express'
import { env } from '../env.js'

/** Bump when the privacy policy changes; stored with every consent decision. */
export const policyVersion = 'draft-2026-12'

export const visitorCookie = env.isProd ? '__Host-svx_visitor' : 'svx_visitor'
export const consentCookie = env.isProd ? '__Host-svx_consent' : 'svx_consent'
export const retentionMonths = env.TRACKING_RETENTION_MONTHS
export const cookieMaxAgeMs = retentionMonths * 30 * 24 * 60 * 60 * 1000
export const cookieOptions = { httpOnly: true, secure: env.isProd, sameSite: 'lax' as const, path: '/' }

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const pathShape = /^\/[A-Za-z0-9_\-/]{0,199}$/
const utmValue = /^[A-Za-z0-9 _.-]{1,100}$/
const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const
const botAgent = /bot|crawl|spider|slurp|headless|phantom|lighthouse|preview|curl|wget|python|go-http|java\/|httpclient|okhttp|monitor|scan|facebookexternalhit|embedly/i

export type Decision = 'accepted' | 'rejected'
export type DeviceType = 'mobile' | 'tablet' | 'desktop'

export function visitorIdFrom(req: Request): string | null {
  const value = cookieValue(req, visitorCookie)
  return value && uuid.test(value) ? value : null
}

export function consentFrom(req: Request): Decision | null {
  const value = cookieValue(req, consentCookie)
  return value === 'accepted' || value === 'rejected' ? value : null
}

function cookieValue(req: Request, name: string): string {
  const raw = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))
  return raw ? raw.slice(name.length + 1) : ''
}

/** Requests with no user agent or a bot-like user agent are never recorded. */
export function isBot(req: Request): boolean {
  const agent = req.get('User-Agent') ?? ''
  return agent.length === 0 || botAgent.test(agent)
}

/** Do-not-track and global privacy control are honoured even after a visitor has accepted. */
export function privacySignalSet(req: Request): boolean {
  return req.get('DNT') === '1' || req.get('Sec-GPC') === '1'
}

/** Paths are kept only when they contain no query, no email and no long digit runs (phone numbers, IDs). */
export function sanitizePath(value: unknown): string | null {
  if (typeof value !== 'string' || !pathShape.test(value)) return null
  if (/\d{7,}/.test(value)) return null
  return value
}

export function sanitizeUtm(value: unknown): Partial<Record<(typeof utmKeys)[number], string>> {
  if (!value || typeof value !== 'object') return {}
  const source = value as Record<string, unknown>
  const result: Partial<Record<(typeof utmKeys)[number], string>> = {}
  for (const key of utmKeys) {
    const item = source[key]
    if (typeof item === 'string' && utmValue.test(item)) result[key] = item.trim()
  }
  return result
}

/** Only the host of the referring page is kept, never its path or query. */
export function referrerHost(value: unknown): string | null {
  if (typeof value !== 'string' || value.length === 0 || value.length > 2048) return null
  try {
    return new URL(value).hostname.slice(0, 253) || null
  } catch {
    return null
  }
}

export function deviceFrom(value: unknown): DeviceType {
  return value === 'mobile' || value === 'tablet' ? value : 'desktop'
}

import { apiBase } from './api'

export type Consent = 'accepted' | 'rejected' | null
export const consentSettingsEvent = 'svx:consent-settings'

const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const
const utmValue = /^[A-Za-z0-9 _.-]{1,100}$/

/** Only whitelisted UTM keys with plain values are kept. */
export function utmFrom(search: string): Partial<Record<(typeof utmKeys)[number], string>> {
  const params = new URLSearchParams(search)
  const result: Partial<Record<(typeof utmKeys)[number], string>> = {}
  for (const key of utmKeys) {
    const value = params.get(key)
    if (value && utmValue.test(value)) result[key] = value.trim()
  }
  return result
}

/** Coarse device class from the viewport width. No user agent string or other device signals are read. */
export function deviceFromWidth(width: number): 'mobile' | 'tablet' | 'desktop' {
  if (width < 640) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

/** Paths with digit runs (phone numbers, IDs) or anything that looks like an email are never sent. */
export function safePath(pathname: string): string | null {
  if (!pathname.startsWith('/') || pathname.length > 200) return null
  if (/[@?#]/.test(pathname) || /\d{7,}/.test(pathname)) return null
  return pathname
}

let cachedConsent: Promise<Consent> | null = null

export function getConsent(): Promise<Consent> {
  cachedConsent ??= fetch(`${apiBase}/api/tracking/consent`, { credentials: 'same-origin' })
    .then((response) => response.json() as Promise<{ decision: Consent }>)
    .then((body) => body.decision)
    .catch(() => null)
  return cachedConsent
}

export function resetConsentCache() {
  cachedConsent = null
}

export async function changeConsent(action: 'accept' | 'reject' | 'withdraw'): Promise<Consent> {
  const response = await fetch(`${apiBase}/api/tracking/${action === 'withdraw' ? 'withdraw' : 'consent'}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: action === 'withdraw' ? undefined : JSON.stringify({ decision: action }),
  })
  if (!response.ok) throw new Error('Could not save your choice. Please try again.')
  const body = (await response.json()) as { decision: Consent }
  cachedConsent = Promise.resolve(body.decision)
  return body.decision
}

let lastSent = ''

/** Sends one page view, only after the server confirms the visitor accepted tracking. */
export async function trackPageView(pathname: string, search: string, referrer: string) {
  const path = safePath(pathname)
  if (!path || path === lastSent) return
  if (await getConsent() !== 'accepted') return
  lastSent = path
  void fetch(`${apiBase}/api/tracking/pageview`, {
    method: 'POST',
    credentials: 'same-origin',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path, referrer, utm: utmFrom(search), device: deviceFromWidth(window.innerWidth) }),
  }).catch(() => undefined)
}

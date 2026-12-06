import { afterEach, describe, expect, it, vi } from 'vitest'
import { deviceFromWidth, safePath, utmFrom } from './tracking'

describe('tracking helpers', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('keeps only whitelisted UTM keys with plain values', () => {
    expect(utmFrom('?utm_source=google&utm_medium=cpc&utm_campaign=bhilai%20solar&email=a@b.test&utm_term=bad@value')).toEqual({
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'bhilai solar',
    })
  })

  it('classes devices by viewport width only', () => {
    expect(deviceFromWidth(390)).toBe('mobile')
    expect(deviceFromWidth(820)).toBe('tablet')
    expect(deviceFromWidth(1440)).toBe('desktop')
  })

  it('never builds paths with queries, emails or phone-like digits', () => {
    expect(safePath('/tools')).toBe('/tools')
    expect(safePath('/contact?email=a@b.test')).toBeNull()
    expect(safePath('/contact/9876543210')).toBeNull()
    expect(safePath('/x@y')).toBeNull()
  })

  it('sends nothing unless the server confirms consent', async () => {
    const fetchMock = vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith('/consent') ? { decision: 'rejected' } : {}), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const { trackPageView } = await import('./tracking')
    await trackPageView('/tools', '?utm_source=google', '')
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith('/pageview'))).toBe(false)
  })

  it('sends a page view with path, referrer, UTM and device once consent is accepted', async () => {
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => new Response(JSON.stringify(String(url).endsWith('/consent') ? { decision: 'accepted' } : {}), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('innerWidth', 390)
    const { trackPageView } = await import('./tracking')
    await trackPageView('/tools', '?utm_source=google', 'https://www.google.com/search?q=solar')
    const call = fetchMock.mock.calls.find((args) => String(args[0]).endsWith('/pageview'))
    expect(call).toBeDefined()
    const body = JSON.parse(String(call![1]?.body))
    expect(body).toEqual({ path: '/tools', referrer: 'https://www.google.com/search?q=solar', utm: { utm_source: 'google' }, device: 'mobile' })
  })
})

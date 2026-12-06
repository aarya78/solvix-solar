import { afterEach, describe, expect, it, vi } from 'vitest'
import { adminApi, AdminApiError, setCsrfToken } from './api'

function jsonResponse(body: unknown, status = 200) {
  return new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('admin API client', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    setCsrfToken('')
  })

  it('sends the session CSRF token only with writes', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse({ items: [], total: 0, page: 1, pageSize: 20 })).mockResolvedValueOnce(jsonResponse({ id: 'x', status: 'closed' }))
    vi.stubGlobal('fetch', fetchMock)
    setCsrfToken('a'.repeat(64))

    await adminApi.submissions('service', { page: 2, q: 'SVX' })
    const [readUrl, readInit] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(readUrl).toBe('/api/admin/submissions/service?page=2&q=SVX')
    expect((readInit.headers as Record<string, string>)['X-CSRF-Token']).toBeUndefined()

    await adminApi.setSubmissionStatus('service', 'x', 'closed')
    const [, writeInit] = fetchMock.mock.calls[1] as [string, RequestInit]
    expect(writeInit.method).toBe('PATCH')
    expect((writeInit.headers as Record<string, string>)['X-CSRF-Token']).toBe('a'.repeat(64))
    expect(writeInit.credentials).toBe('same-origin')
  })

  it('surfaces the server message and field errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ error: 'Check the highlighted fields and try again.', fields: [{ field: 'credits', message: 'Too big' }] }, 400)))
    const error = await adminApi.updateCustomer('id', { credits: -1 }).catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(AdminApiError)
    expect((error as AdminApiError).status).toBe(400)
    expect((error as AdminApiError).message).toBe('Check the highlighted fields and try again.')
    expect((error as AdminApiError).fields).toEqual([{ field: 'credits', message: 'Too big' }])
  })

  it('falls back to a status message when the body is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 502 })))
    await expect(adminApi.summary()).rejects.toMatchObject({ message: 'Request failed (502)', status: 502 })
  })

  it('treats 204 as success without a body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })))
    await expect(adminApi.logout()).resolves.toBeUndefined()
  })
})

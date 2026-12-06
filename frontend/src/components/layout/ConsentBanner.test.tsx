import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetConsentCache } from '@/lib/tracking'
import { ConsentBanner } from './ConsentBanner'

function renderBanner(initial: { decision: string | null }) {
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return new Response(JSON.stringify({ decision: init.body && String(init.body).includes('accept') ? 'accepted' : 'rejected' }), { status: 200 })
    return new Response(JSON.stringify(initial), { status: 200 })
  })
  vi.stubGlobal('fetch', fetchMock)
  render(
    <MemoryRouter initialEntries={['/']}>
      <ConsentBanner />
    </MemoryRouter>,
  )
  return fetchMock
}

describe('ConsentBanner', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    resetConsentCache()
  })

  it('gives accept and reject the same look and placement', async () => {
    renderBanner({ decision: null })
    const reject = await screen.findByRole('button', { name: 'Reject' })
    const accept = screen.getByRole('button', { name: 'Accept' })
    expect(reject.className).toBe(accept.className)
    expect(reject.parentElement).toBe(accept.parentElement)
  })

  it('records a rejection as easily as an acceptance and hides the banner', async () => {
    const fetchMock = renderBanner({ decision: null })
    await userEvent.click(await screen.findByRole('button', { name: 'Reject' }))
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Privacy choices' })).not.toBeInTheDocument())
    const post = fetchMock.mock.calls.find(([, init]) => (init as RequestInit | undefined)?.method === 'POST')
    expect(String(post![0])).toMatch(/\/api\/tracking\/consent$/)
    expect(JSON.parse(String((post![1] as RequestInit).body))).toEqual({ decision: 'reject' })
  })

  it('offers withdrawal to visitors who accepted', async () => {
    renderBanner({ decision: 'accepted' })
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)) })
    expect(screen.queryByRole('button', { name: 'Accept' })).not.toBeInTheDocument()
    act(() => { window.dispatchEvent(new Event('svx:consent-settings')) })
    expect(await screen.findByRole('button', { name: 'Withdraw consent' })).toBeInTheDocument()
  })
})

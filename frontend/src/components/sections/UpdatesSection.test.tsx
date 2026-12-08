import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UpdatesSection } from './UpdatesSection'

describe('UpdatesSection', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows the newest article of the selected category as a card with image, title and description', async () => {
    const categories = {
      solar: [{ id: 'a1', title: 'Rooftop subsidy opens', description: 'New state support for homes.', category: 'solar', imageUrl: 'https://img.example.test/a.jpg', sourceUrl: null, publishedAt: '2026-12-05T10:00:00Z' }],
      wind: [],
      bess: [],
      schemes: [],
      electrical: [],
      lighting: [],
    }
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ categories }), { status: 200, headers: { 'Content-Type': 'application/json' } })))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <UpdatesSection />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Rooftop subsidy opens' })).toBeInTheDocument()
    expect(screen.getByText('New state support for homes.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See all updates' })).toHaveAttribute('href', '/news')
  })
})

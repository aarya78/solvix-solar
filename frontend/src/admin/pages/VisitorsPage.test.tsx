import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { VisitorsPage } from './VisitorsPage'

vi.mock('../api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api')>()
  return {
    ...actual,
    adminApi: {
      ...actual.adminApi,
      visitors: vi.fn(async () => ({
        items: [
          { visitorId: 'v1', known: true, email: 'asha@example.test', firstSeen: '2026-06-01T10:00:00.000Z', lastSeen: '2026-06-02T10:00:00.000Z', visits: 3, pages: 4, source: 'google' },
          { visitorId: 'v2', known: false, email: null, firstSeen: '2026-06-02T09:00:00.000Z', lastSeen: '2026-06-02T09:30:00.000Z', visits: 1, pages: 1, source: 'newsletter' },
        ],
        total: 2,
        page: 1,
        pageSize: 20,
      })),
    },
  }
})

describe('VisitorsPage', () => {
  it('labels anonymous visitors and shows visits, pages and source', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/admin/users/visitors']}>
          <VisitorsPage />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    expect(await screen.findByText('asha@example.test')).toBeInTheDocument()
    expect(screen.getByText('Anonymous')).toBeInTheDocument()
    expect(screen.getByText('newsletter')).toBeInTheDocument()
    expect(screen.getByText('2 results · page 1 of 1')).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { ReportsPage } from './ReportsPage'

vi.mock('../api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api')>()
  return {
    ...actual,
    adminApi: {
      ...actual.adminApi,
      report: vi.fn(async (month: string) => ({
        month,
        totals: { contacted: 7, skipped: 2, closed: 3, scheduled: 4 },
        byKind: {
          enquiry: { contacted: 5, skipped: 1, closed: 2, scheduled: 3 },
          service: { contacted: 2, skipped: 1, closed: 1, scheduled: 1 },
          investor: { contacted: 0, skipped: 0, closed: 0, scheduled: 0 },
        },
      })),
      reportHref: (month: string) => `/api/admin/reports/monthly/export?month=${month}`,
    },
  }
})

describe('ReportsPage', () => {
  it('shows contacted, skipped, closed and scheduled totals and a breakdown by request type', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <ReportsPage />
      </QueryClientProvider>,
    )
    expect(await screen.findByText('Deals closed this month')).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
    expect(screen.getByText('Enquiries skipped this month')).toBeInTheDocument()
    expect(screen.getByText('Contact enquiries')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Export CSV' }).getAttribute('href')).toMatch(/\/reports\/monthly\/export\?month=\d{4}-\d{2}/)
  })
})

import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { LeadsPage } from './LeadsPage'
import type { LeadGroup, LeadRow } from '../api'

vi.mock('../api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api')>()
  const row = (overrides: Partial<LeadRow>): LeadRow => ({
    id: 'id', ref: 'ENQ-0', status: 'new', createdAt: '2026-06-01T10:00:00.000Z', name: 'Name', phone: '+91 98765 00000',
    email: null, assigneeId: null, assigneeEmail: null, internalNotes: null, scheduledAt: null, closedAt: null, interest: 'Electrical panels', ...overrides,
  })
  const groups: LeadGroup[] = [
    {
      key: 'ravikumar@gmail.com', email: 'ravikumar@gmail.com', total: 2, lastAt: '2026-06-02T10:00:00.000Z',
      rows: [
        row({ id: 'a', ref: 'ENQ-A', name: 'Ravi Kumar', email: 'ravikumar@gmail.com' }),
        row({ id: 'b', ref: 'ENQ-B', name: 'Ravi K', email: 'Ravi.Kumar+web@gmail.com' }),
      ],
    },
    { key: 'id:c', email: null, total: 1, lastAt: '2026-06-01T10:00:00.000Z', rows: [row({ id: 'c', ref: 'ENQ-C', name: 'Asha' })] },
  ]
  return {
    ...actual,
    adminApi: {
      ...actual.adminApi,
      leads: vi.fn(async () => ({ items: groups, total: 2, page: 1, pageSize: 20 })),
      users: vi.fn(async () => ({ items: [{ id: 'u1', email: 'colleague@solvix.test', displayName: 'Colleague', role: 'admin', active: true }], total: 1, page: 1, pageSize: 100 })),
    },
  }
})

function renderPage(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <LeadsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LeadsPage', () => {
  it('offers the three request tabs', async () => {
    renderPage('/admin/users/leads?tab=enquiry')
    expect(await screen.findByRole('tab', { name: 'Contact' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Request a Service' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Investor' })).toBeInTheDocument()
  })

  it('groups requests under their normalised email and labels rows without one', async () => {
    renderPage('/admin/users/leads?tab=enquiry')
    expect((await screen.findAllByText('ravikumar@gmail.com')).length).toBeGreaterThan(0)
    expect(screen.getByText('2 requests from this email')).toBeInTheDocument()
    expect(screen.getByText('No email. Listed on its own.')).toBeInTheDocument()
    expect(screen.getByText('ENQ-A')).toBeInTheDocument()
    expect(screen.getByText('ENQ-C')).toBeInTheDocument()
  })

  it('exports the active tab with its filters', async () => {
    renderPage('/admin/users/leads?tab=investor&status=new')
    const exportLink = await screen.findByRole('link', { name: 'Export CSV' })
    expect(exportLink.getAttribute('href')).toContain('/api/admin/leads/investor/export?status=new')
  })
})

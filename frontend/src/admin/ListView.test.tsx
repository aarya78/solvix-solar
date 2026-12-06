import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { ListView, type Column } from './ListView'
import type { Row } from './api'

const columns: Column<Row>[] = [
  { header: 'Reference', cell: (row) => String(row.ref) },
  { header: 'Interest', cell: (row) => String(row.interest) },
]

function renderList(fetchPage: () => Promise<{ items: Row[]; total: number; page: number; pageSize: number }>, searchable = true) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ListView<Row>
          label="requests"
          queryKey={['test', 'list']}
          fetchPage={fetchPage}
          columns={columns}
          rowKey={(row) => String(row.ref)}
          searchPlaceholder="Search requests"
          emptyMessage="Nothing here yet."
          searchable={searchable}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ListView', () => {
  it('shows a loading state while the first page is pending', () => {
    renderList(() => new Promise(() => undefined))
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })

  it('renders rows with pagination summary', async () => {
    renderList(async () => ({ items: [{ ref: 'SVX-1', interest: 'Solar' }], total: 1, page: 1, pageSize: 20 }))
    expect(await screen.findByText('SVX-1')).toBeInTheDocument()
    expect(screen.getByText('1 result · page 1 of 1')).toBeInTheDocument()
  })

  it('shows the empty state when there are no items', async () => {
    renderList(async () => ({ items: [], total: 0, page: 1, pageSize: 20 }))
    expect(await screen.findByText('Nothing here yet.')).toBeInTheDocument()
  })

  it('shows an error with a retry action and retries the request', async () => {
    const fetchPage = vi.fn()
      .mockRejectedValueOnce(new Error('Admin service is unavailable. Please try again.'))
      .mockResolvedValueOnce({ items: [{ ref: 'SVX-2', interest: 'BESS' }], total: 1, page: 1, pageSize: 20 })
    renderList(fetchPage)
    expect(await screen.findByText('Could not load this list')).toBeInTheDocument()
    expect(screen.getByText('Admin service is unavailable. Please try again.')).toBeInTheDocument()
    screen.getByRole('button', { name: 'Try again' }).click()
    expect(await screen.findByText('SVX-2')).toBeInTheDocument()
  })

  it('sorts on the server when a sortable header is clicked', async () => {
    const fetchPage = vi.fn(async () => ({ items: [{ ref: 'SVX-3', interest: 'Solar' }], total: 1, page: 1, pageSize: 20 }))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <ListView<Row>
            label="requests"
            queryKey={['test', 'sort']}
            fetchPage={fetchPage}
            columns={[{ header: 'Reference', sortKey: 'ref', cell: (row) => String(row.ref) }, { header: 'Interest', cell: (row) => String(row.interest) }]}
            rowKey={(row) => String(row.ref)}
            searchPlaceholder="Search requests"
            emptyMessage="Nothing here yet."
          />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    await screen.findByText('SVX-3')
    await userEvent.click(screen.getByRole('button', { name: /Reference/ }))
    await waitFor(() => expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ sort: 'ref', dir: 'asc' })))
    await userEvent.click(screen.getByRole('button', { name: /Reference/ }))
    await waitFor(() => expect(fetchPage).toHaveBeenLastCalledWith(expect.objectContaining({ sort: 'ref', dir: 'desc' })))
  })

  it('hides search when the role cannot search this data', async () => {
    renderList(async () => ({ items: [], total: 0, page: 1, pageSize: 20 }), false)
    expect(screen.queryByRole('searchbox', { name: 'Search requests' })).not.toBeInTheDocument()
    expect(await screen.findByText('Nothing here yet.')).toBeInTheDocument()
  })
})

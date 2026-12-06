import { useEffect, useState, type ReactNode } from 'react'
import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query'
import { AlertCircle, ArrowDown, ArrowUp, ArrowUpDown, Inbox } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { pageCount } from './format'
import { useListParams } from './useListParams'
import type { Page, Query, Row } from './api'

export type Column<T> = {
  header: string
  cell: (row: T) => ReactNode
  /** Tailwind visibility class, e.g. "hidden md:table-cell", for small screens. */
  className?: string
  /** Server-side sort key. When set, the header sorts the list. */
  sortKey?: string
}

type Props<T> = {
  label: string
  queryKey: readonly unknown[]
  fetchPage: (query: Query) => Promise<Page<T>>
  columns: Column<T>[]
  rowKey: (row: T) => string
  statusOptions?: readonly string[]
  searchPlaceholder: string
  searchHint?: string
  toolbar?: ReactNode
  emptyMessage: string
  defaultPageSize?: number
  searchable?: boolean
}

export function SearchBox({ label, placeholder, value, onCommit }: { label: string; placeholder: string; value: string; onCommit: (value: string) => void }) {
  const [text, setText] = useState(value)
  useEffect(() => {
    const trimmed = text.trim()
    if (trimmed === value) return
    const timer = window.setTimeout(() => onCommit(trimmed), 300)
    return () => window.clearTimeout(timer)
    // Commit only when the typed text changes; the URL value is read at commit time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return (
    <Input
      type="search"
      aria-label={`Search ${label}`}
      placeholder={placeholder}
      value={text}
      onChange={(event) => setText(event.target.value)}
      className="sm:max-w-sm"
    />
  )
}

export function ListView<T extends Row>({
  label, queryKey, fetchPage, columns, rowKey, statusOptions, searchPlaceholder, searchHint, toolbar, emptyMessage, defaultPageSize = 20, searchable = true,
}: Props<T>) {
  const { page, pageSize, q, status, from, to, sort, dir, source, update } = useListParams(defaultPageSize)
  const query = useQuery({
    queryKey: [...queryKey, page, pageSize, q, status, from, to, sort, dir, source],
    queryFn: () => fetchPage({ page, pageSize, q: q || undefined, status: status || undefined, from: from || undefined, to: to || undefined, sort: sort || undefined, dir: dir || undefined, source: source || undefined }),
    placeholderData: keepPreviousData,
  })
  const toggleSort = (key: string) => {
    const nextDir = sort === key && dir === 'asc' ? 'desc' : 'asc'
    update({ sort: key, dir: nextDir, page: undefined })
  }
  const pages = query.data ? pageCount(query.data.total, query.data.pageSize) : 1
  const filtered = Boolean(q || status)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          {searchable ? <SearchBox label={label} placeholder={searchPlaceholder} value={q} onCommit={(value) => update({ q: value, page: undefined })} /> : null}
          {statusOptions ? (
            <Select value={status || 'all'} onValueChange={(value) => update({ status: value === 'all' ? undefined : value, page: undefined })}>
              <SelectTrigger aria-label="Filter by status" className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {statusOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
              </SelectContent>
            </Select>
          ) : null}
        </div>
        {toolbar}
      </div>
      {searchHint ? <p className="text-sm text-muted-foreground">{searchHint}</p> : null}

      {query.isError ? <ErrorState query={query} /> : null}
      {query.isPending && !query.isError ? <LoadingRows columns={columns.length} /> : null}

      {query.data && !query.isError ? (
        query.data.items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            <Inbox className="size-6" aria-hidden />
            <p>{filtered ? 'No results match these filters.' : emptyMessage}</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border" aria-busy={query.isFetching}>
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((column) => {
                    if (!column.sortKey) return <TableHead key={column.header} className={column.className}>{column.header}</TableHead>
                    const active = sort === column.sortKey
                    const Icon = !active ? ArrowUpDown : dir === 'asc' ? ArrowUp : ArrowDown
                    return (
                      <TableHead
                        key={column.header}
                        className={column.className}
                        aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                      >
                        <button type="button" className="inline-flex items-center gap-1 font-medium hover:text-foreground" onClick={() => toggleSort(column.sortKey!)}>
                          {column.header}
                          <Icon className="size-3.5" aria-hidden />
                        </button>
                      </TableHead>
                    )
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.items.map((row) => (
                  <TableRow key={rowKey(row)}>
                    {columns.map((column) => <TableCell key={column.header} className={column.className}>{column.cell(row)}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )
      ) : null}

      {query.data && !query.isError ? (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {query.data.total} {query.data.total === 1 ? 'result' : 'results'} · page {page} of {pages}
          </p>
          <Pagination className="w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={page <= 1}
                  className={page <= 1 ? 'pointer-events-none opacity-50' : undefined}
                  onClick={(event) => { event.preventDefault(); if (page > 1) update({ page: String(page - 1) }) }}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={page >= pages}
                  className={page >= pages ? 'pointer-events-none opacity-50' : undefined}
                  onClick={(event) => { event.preventDefault(); if (page < pages) update({ page: String(page + 1) }) }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      ) : null}
    </div>
  )
}

export function LoadingRows({ columns }: { columns: number }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border p-3" role="status" aria-label="Loading">
      {Array.from({ length: 5 }, (_, row) => (
        <div key={row} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }, (_, cell) => <Skeleton key={cell} className="h-5" />)}
        </div>
      ))}
    </div>
  )
}

export function ErrorState({ query }: { query: UseQueryResult<unknown> }) {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>Could not load this list</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-2">
        <span>{query.error instanceof Error ? query.error.message : 'Try again in a moment.'}</span>
        <Button variant="outline" size="sm" onClick={() => void query.refetch()}>Try again</Button>
      </AlertDescription>
    </Alert>
  )
}

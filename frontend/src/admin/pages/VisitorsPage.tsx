import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ListView, SearchBox, type Column } from '../ListView'
import { adminApi, type VisitorRow } from '../api'
import { formatDate, text } from '../format'
import { useListParams } from '../useListParams'

function DateRange() {
  const { from, to, update } = useListParams()
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <Label htmlFor="visits-from" className="text-sm text-muted-foreground">From</Label>
      <Input id="visits-from" type="date" className="sm:w-40" value={from} onChange={(event) => update({ from: event.target.value, page: undefined })} />
      <Label htmlFor="visits-to" className="text-sm text-muted-foreground">to</Label>
      <Input id="visits-to" type="date" className="sm:w-40" value={to} onChange={(event) => update({ to: event.target.value, page: undefined })} />
    </div>
  )
}

function SourceFilter() {
  const { source, update } = useListParams()
  return (
    <SearchBox
      label="visitors by source"
      placeholder="Source, e.g. google or newsletter"
      value={source}
      onCommit={(value) => update({ source: value, page: undefined })}
    />
  )
}

const columns: Column<VisitorRow>[] = [
  {
    header: 'Visitor',
    cell: (row) => (
      <Link to={`/admin/users/visitors/${row.visitorId}`} className="inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline">
        {row.email ?? 'Anonymous'}
        {row.known ? <Badge variant="secondary">Known</Badge> : null}
      </Link>
    ),
  },
  { header: 'First seen', cell: (row) => formatDate(row.firstSeen), className: 'hidden md:table-cell' },
  { header: 'Last seen', cell: (row) => formatDate(row.lastSeen) },
  { header: 'Visits', cell: (row) => text(row.visits) },
  { header: 'Pages', cell: (row) => text(row.pages) },
  { header: 'Source', cell: (row) => text(row.source), className: 'hidden sm:table-cell' },
]

export function VisitorsPage() {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Visitors</h1>
        <p className="text-sm text-muted-foreground">
          Anonymous visit analytics for people who accepted tracking. A visit is a run of page views with no gap longer than 30 minutes. Source is where the visitor first arrived from.
        </p>
      </div>
      <ListView<VisitorRow>
        label="visitors"
        queryKey={['admin', 'visitors']}
        fetchPage={(query) => adminApi.visitors(query)}
        columns={columns}
        rowKey={(row) => row.visitorId}
        searchable={false}
        statusOptions={['known', 'anonymous']}
        toolbar={<div className="flex flex-col gap-2 lg:flex-row lg:items-center"><DateRange /><SourceFilter /></div>}
        searchPlaceholder=""
        emptyMessage="No visitors in this period."
      />
    </div>
  )
}

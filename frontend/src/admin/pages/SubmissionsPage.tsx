import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NavLink, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ListView, type Column } from '../ListView'
import { useListParams } from '../useListParams'
import { adminApi, AdminApiError, type Role, type Row, type Status, type SubmissionKind } from '../api'
import { formatDate, kindLabels, statusLabels, text } from '../format'

const statuses: Status[] = ['new', 'contacted', 'scheduled', 'closed', 'skipped', 'spam']
const kinds: SubmissionKind[] = ['service', 'investor', 'enquiry']

function columnsFor(kind: SubmissionKind, role: Role): Column<Row>[] {
  const ref: Column<Row> = { header: 'Reference', cell: (row) => <span className="font-mono text-xs">{text(row.ref)}</span> }
  const status = { header: 'Status', cell: (row: Row) => <StatusSelect kind={kind} row={row} /> }
  const received = { header: 'Received', cell: (row: Row) => formatDate(row.createdAt), className: 'hidden lg:table-cell' }
  const admin = role === 'admin'
  switch (kind) {
    case 'service':
      return [
        ref,
        { header: 'Service', cell: (row) => text(row.service) },
        { header: 'Urgency', cell: (row) => text(row.urgency), className: 'hidden md:table-cell' },
        ...(admin ? [
          { header: 'Name', cell: (row: Row) => text(row.name) },
          { header: 'Phone', cell: (row: Row) => text(row.phone), className: 'hidden md:table-cell' },
          { header: 'Address', cell: (row: Row) => text(row.address), className: 'hidden xl:table-cell' },
        ] : [{ header: 'Customer type', cell: (row: Row) => text(row.customerType), className: 'hidden md:table-cell' }]),
        status,
        received,
      ]
    case 'investor':
      return [
        ref,
        ...(admin ? [
          { header: 'Name', cell: (row: Row) => text(row.name) },
          { header: 'Organisation', cell: (row: Row) => text(row.organisation), className: 'hidden md:table-cell' },
          { header: 'Phone', cell: (row: Row) => text(row.phone), className: 'hidden lg:table-cell' },
          { header: 'Email', cell: (row: Row) => text(row.email), className: 'hidden xl:table-cell' },
        ] : [{ header: 'Party type', cell: (row: Row) => text(row.partyType), className: 'hidden md:table-cell' }]),
        { header: 'Interest', cell: (row) => text(row.areaOfInterest), className: 'hidden md:table-cell' },
        { header: 'Meeting', cell: (row) => text(row.meetingMode), className: 'hidden xl:table-cell' },
        status,
        received,
      ]
    case 'enquiry':
      return [
        ref,
        ...(admin ? [
          { header: 'Name', cell: (row: Row) => text(row.name) },
          { header: 'Phone', cell: (row: Row) => text(row.phone), className: 'hidden md:table-cell' },
        ] : []),
        { header: 'Interest', cell: (row) => text(row.interest) },
        status,
        received,
      ]
  }
}

function StatusSelect({ kind, row }: { kind: SubmissionKind; row: Row }) {
  const queryClient = useQueryClient()
  const id = String(row.id)
  const current = String(row.status)
  const mutation = useMutation({
    mutationFn: (status: Status) => adminApi.setSubmissionStatus(kind, id, status),
    onSuccess: (result) => {
      toast.success(`Marked as ${statusLabels[result.status] ?? result.status}.`)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'submissions', kind] })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'summary'] })
    },
    onError: (error) => toast.error(error instanceof AdminApiError ? error.message : 'Could not update the status.'),
  })
  return (
    <Select value={current} onValueChange={(value) => mutation.mutate(value as Status)} disabled={mutation.isPending}>
      <SelectTrigger aria-label={`Status for ${row.ref}`} className="h-8 w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statuses.map((status) => <SelectItem key={status} value={status}>{statusLabels[status]}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

type Props = { role: Role; basePath: string; fixedKind?: SubmissionKind }

export function SubmissionsPage({ role, basePath, fixedKind }: Props) {
  const { kind: rawKind } = useParams()
  const kind = fixedKind ?? (rawKind === undefined ? 'service' : kinds.find((item) => item === rawKind))
  const { q, status } = useListParams()
  if (!kind) return <p className="text-sm text-muted-foreground">Unknown request list.</p>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div>
          <h1 className="text-xl font-semibold">{kindLabels[kind]}</h1>
          <p className="text-sm text-muted-foreground">
            {role === 'admin' ? 'Full details, including customer contact information.' : 'Personal contact details are shown to admins only.'}
          </p>
        </div>
        {fixedKind ? null : (
          <nav aria-label="Request types" className="flex flex-wrap gap-2">
            {kinds.map((item) => (
              <NavLink
                key={item}
                to={`${basePath}/${item}`}
                className={({ isActive }) => `rounded-full border px-3 py-1 text-sm ${isActive ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'}`}
              >
                {kindLabels[item]}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
      <ListView<Row>
        key={kind}
        label={kindLabels[kind]}
        queryKey={['admin', 'submissions', kind]}
        fetchPage={(query) => adminApi.submissions(kind, query)}
        columns={columnsFor(kind, role)}
        rowKey={(row) => String(row.id)}
        statusOptions={statuses}
        searchPlaceholder={role === 'admin' ? 'Search reference, name, phone or email' : 'Search by reference'}
        searchHint={role === 'admin' ? undefined : 'Only admins can search by name, phone or email.'}
        toolbar={role === 'admin' ? (
          <Button asChild variant="outline" size="sm">
            <a href={adminApi.exportHref(kind, { q: q || undefined, status: status || undefined })} download>Export CSV</a>
          </Button>
        ) : undefined}
        emptyMessage="No requests have been received yet."
      />
    </div>
  )
}

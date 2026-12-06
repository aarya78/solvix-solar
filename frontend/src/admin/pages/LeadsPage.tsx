import { Fragment, useState, type FormEvent, type ReactNode } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Inbox } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { adminApi, AdminApiError, type LeadMatch, type LeadRow, type Status, type SubmissionKind } from '../api'
import { ErrorState, LoadingRows, SearchBox } from '../ListView'
import { formatDate, kindLabels, pageCount, statusLabels, text } from '../format'
import { useListParams } from '../useListParams'

const tabs: { value: SubmissionKind; label: string }[] = [
  { value: 'enquiry', label: 'Contact' },
  { value: 'service', label: 'Request a Service' },
  { value: 'investor', label: 'Investor' },
]
const statuses: Status[] = ['new', 'contacted', 'scheduled', 'closed', 'skipped', 'spam']

type Field = { header: string; className?: string; value: (row: LeadRow) => ReactNode }

/** Each tab shows its own form's fields. */
const fieldColumns: Record<SubmissionKind, Field[]> = {
  enquiry: [
    { header: 'Name', value: (row) => text(row.name) },
    { header: 'Phone', className: 'hidden md:table-cell', value: (row) => text(row.phone) },
    { header: 'Email', className: 'hidden md:table-cell', value: (row) => text(row.email) },
    { header: 'Interest', value: (row) => text(row.interest) },
  ],
  service: [
    { header: 'Name', value: (row) => text(row.name) },
    { header: 'Phone', className: 'hidden md:table-cell', value: (row) => text(row.phone) },
    { header: 'Email', className: 'hidden md:table-cell', value: (row) => text(row.email) },
    { header: 'Service', value: (row) => text(row.service) },
    { header: 'Urgency', className: 'hidden lg:table-cell', value: (row) => text(row.urgency) },
    { header: 'Site address', className: 'hidden xl:table-cell', value: (row) => text(row.address) },
  ],
  investor: [
    { header: 'Name', value: (row) => text(row.name) },
    { header: 'Organisation', className: 'hidden md:table-cell', value: (row) => text(row.organisation) },
    { header: 'Phone', className: 'hidden lg:table-cell', value: (row) => text(row.phone) },
    { header: 'Email', value: (row) => text(row.email) },
    { header: 'Party type', className: 'hidden lg:table-cell', value: (row) => text(row.partyType) },
    { header: 'Area of interest', value: (row) => text(row.areaOfInterest) },
  ],
}

function MatchList({ title, note, matches }: { title: string; note: string; matches: LeadMatch[] }) {
  if (matches.length === 0) return null
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{note}</p>
      <ul className="flex flex-col gap-1 text-sm">
        {matches.map((match) => (
          <li key={`${match.kind}-${match.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2">
            <span>{match.name || 'Request'} · <span className="font-mono text-xs">{match.ref}</span></span>
            <span className="text-xs text-muted-foreground">{kindLabels[match.kind]} · {statusLabels[match.status] ?? match.status} · {formatDate(match.createdAt)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function NotesForm({ kind, row }: { kind: SubmissionKind; row: LeadRow }) {
  const queryClient = useQueryClient()
  const [notes, setNotes] = useState(row.internalNotes ?? '')
  const save = useMutation({
    mutationFn: () => adminApi.updateLead(kind, row.id, { internalNotes: notes.trim() || null }),
    onSuccess: () => {
      toast.success('Internal notes saved.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'lead', kind, row.id] })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'leads', kind] })
    },
    onError: (error) => toast.error(error instanceof AdminApiError ? error.message : 'Could not save the notes.'),
  })
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`notes-${row.id}`} className="text-sm font-medium">Internal notes (staff only)</label>
      <Textarea id={`notes-${row.id}`} maxLength={4000} value={notes} onChange={(event) => setNotes(event.target.value)} className="min-h-28" />
      <div className="flex justify-end">
        <Button size="sm" disabled={save.isPending || notes.trim() === (row.internalNotes ?? '')} onClick={() => save.mutate()}>Save notes</Button>
      </div>
    </div>
  )
}

function LeadDetailDialog({ kind, id, open, onOpenChange }: { kind: SubmissionKind; id: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const detail = useQuery({ queryKey: ['admin', 'lead', kind, id], queryFn: () => adminApi.lead(kind, id), enabled: open })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{detail.data?.row.name || 'Request details'}</DialogTitle>
          <DialogDescription>{detail.data ? `${detail.data.row.ref} · ${kindLabels[kind]}` : 'Loading…'}</DialogDescription>
        </DialogHeader>
        {detail.isPending ? <p role="status" className="text-sm text-muted-foreground">Loading…</p> : null}
        {detail.isError ? <p role="alert" className="text-sm text-destructive">Could not load these details.</p> : null}
        {detail.data ? (
          <div className="flex flex-col gap-5">
            <NotesForm key={`${id}-${detail.dataUpdatedAt}`} kind={kind} row={detail.data.row} />
            <MatchList
              title="Same email"
              note="Requests with the same normalised email. They are shown together, not merged."
              matches={detail.data.sameEmail}
            />
            <MatchList
              title="Phone matches (suggestions only)"
              note="These share a phone number with a request that has no email. Nothing has been merged; check before linking."
              matches={detail.data.phoneSuggestions}
            />
            {detail.data.sameEmail.length === 0 && detail.data.phoneSuggestions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No other requests match this person.</p>
            ) : null}
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Day and time for a scheduled enquiry. The owner gets a reminder on that day. */
function ScheduleDialog({ open, onOpenChange, onConfirm, pending }: { open: boolean; onOpenChange: (open: boolean) => void; onConfirm: (iso: string) => void; pending: boolean }) {
  const [value, setValue] = useState('')
  const [earliest] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16))
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!value) return
    onConfirm(new Date(value).toISOString())
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form className="flex flex-col gap-4" onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Schedule this enquiry</DialogTitle>
            <DialogDescription>Pick the day and time. The owner is emailed on that day with the details.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="schedule-at">Day and time</Label>
            <Input id="schedule-at" type="datetime-local" required value={value} min={earliest} onChange={(event) => setValue(event.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={pending || !value}>Save schedule</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function LeadRowCells({ kind, row, staff }: { kind: SubmissionKind; row: LeadRow; staff: { id: string; email: string }[] }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [scheduling, setScheduling] = useState(false)
  const save = useMutation({
    mutationFn: (input: { status?: Status; assigneeId?: string | null; scheduledAt?: string | null }) => adminApi.updateLead(kind, row.id, input),
    onSuccess: () => {
      toast.success('Saved.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'leads', kind] })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'lead', kind, row.id] })
    },
    onError: (error) => toast.error(error instanceof AdminApiError ? error.message : 'Could not save this change.'),
  })
  return (
    <>
      <TableRow>
        <TableCell className="font-mono text-xs">{row.ref}</TableCell>
        {fieldColumns[kind].map((field) => <TableCell key={field.header} className={field.className}>{field.value(row)}</TableCell>)}
        <TableCell>
          <Select value={row.status} onValueChange={(value) => (value === 'scheduled' ? setScheduling(true) : save.mutate({ status: value as Status }))} disabled={save.isPending}>
            <SelectTrigger aria-label={`Status for ${row.ref}`} className="h-8 w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              {statuses.map((status) => <SelectItem key={status} value={status}>{statusLabels[status]}</SelectItem>)}
            </SelectContent>
          </Select>
          {row.status === 'scheduled' && row.scheduledAt ? (
            <p className="mt-1 text-xs text-muted-foreground">On {formatDate(row.scheduledAt)}</p>
          ) : null}
          <ScheduleDialog
            open={scheduling}
            onOpenChange={setScheduling}
            pending={save.isPending}
            onConfirm={(iso) => { save.mutate({ status: 'scheduled', scheduledAt: iso }); setScheduling(false) }}
          />
        </TableCell>
        <TableCell>
          <Select value={row.assigneeId ?? 'none'} onValueChange={(value) => save.mutate({ assigneeId: value === 'none' ? null : value })} disabled={save.isPending}>
            <SelectTrigger aria-label={`Assignee for ${row.ref}`} className="h-8 w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Unassigned</SelectItem>
              {staff.map((member) => <SelectItem key={member.id} value={member.id}>{member.email}</SelectItem>)}
              {row.assigneeId && !staff.some((member) => member.id === row.assigneeId) ? (
                <SelectItem value={row.assigneeId}>{row.assigneeEmail ?? 'Inactive staff'}</SelectItem>
              ) : null}
            </SelectContent>
          </Select>
        </TableCell>
        <TableCell className="whitespace-nowrap text-xs">{formatDate(row.createdAt)}</TableCell>
        <TableCell>
          <div className="flex flex-wrap gap-2">
            {row.status !== 'closed' && row.status !== 'spam' ? (
              <Button size="sm" disabled={save.isPending} onClick={() => save.mutate({ status: 'closed' })}>Mark closed</Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Details</Button>
          </div>
          <LeadDetailDialog kind={kind} id={row.id} open={open} onOpenChange={setOpen} />
        </TableCell>
      </TableRow>
    </>
  )
}

function LeadTable({ kind }: { kind: SubmissionKind }) {
  const { page, pageSize, q, status, update } = useListParams()
  const [params] = useSearchParams()
  const assignee = params.get('assignee') ?? ''
  const staffList = useQuery({ queryKey: ['admin', 'users', 'assignees'], queryFn: () => adminApi.users({ pageSize: 100 }) })
  const staff = (staffList.data?.items ?? []).filter((member) => member.active !== false).map((member) => ({ id: member.id, email: member.email }))
  const leads = useQuery({
    queryKey: ['admin', 'leads', kind, page, pageSize, q, status, assignee],
    queryFn: () => adminApi.leads(kind, { page, pageSize, q: q || undefined, status: status || undefined, assignee: assignee || undefined }),
    placeholderData: keepPreviousData,
  })
  const pages = leads.data ? pageCount(leads.data.total, leads.data.pageSize) : 1
  const fields = fieldColumns[kind]
  const colCount = fields.length + 5
  const filtered = Boolean(q || status || assignee)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchBox label={kindLabels[kind]} placeholder="Search reference, name, phone or email" value={q} onCommit={(value) => update({ q: value, page: undefined })} />
          <Select value={status || 'all'} onValueChange={(value) => update({ status: value === 'all' ? undefined : value, page: undefined })}>
            <SelectTrigger aria-label="Filter by status" className="w-full sm:w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {statuses.map((value) => <SelectItem key={value} value={value}>{statusLabels[value]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={assignee || 'all'} onValueChange={(value) => update({ assignee: value === 'all' ? undefined : value, page: undefined })}>
            <SelectTrigger aria-label="Filter by assignee" className="w-full sm:w-52"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any assignee</SelectItem>
              <SelectItem value="unassigned">Unassigned</SelectItem>
              {staff.map((member) => <SelectItem key={member.id} value={member.id}>{member.email}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button asChild variant="outline" size="sm">
          <a href={adminApi.leadExportHref(kind, { q: q || undefined, status: status || undefined, assignee: assignee || undefined })} download>Export CSV</a>
        </Button>
      </div>

      {leads.isError ? <ErrorState query={leads} /> : null}
      {leads.isPending && !leads.isError ? <LoadingRows columns={fields.length + 2} /> : null}

      {leads.data && !leads.isError ? (
        leads.data.items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            <Inbox className="size-6" aria-hidden />
            <p>{filtered ? 'No requests match these filters.' : 'No requests have been received yet.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border" aria-busy={leads.isFetching}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  {fields.map((field) => <TableHead key={field.header} className={field.className}>{field.header}</TableHead>)}
                  <TableHead>Status</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.data.items.map((group) => (
                  <Fragment key={group.key}>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                      <TableCell colSpan={colCount} className="py-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="font-medium">{group.email ?? 'No email. Listed on its own.'}</span>
                          {group.total > 1 ? <Badge variant="secondary">{group.total} requests from this email</Badge> : null}
                        </div>
                      </TableCell>
                    </TableRow>
                    {group.rows.map((row) => <LeadRowCells key={row.id} kind={kind} row={row} staff={staff} />)}
                  </Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        )
      ) : null}

      {leads.data && !leads.isError ? (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {leads.data.total} {leads.data.total === 1 ? 'group' : 'groups'} · page {page} of {pages}
          </p>
          <Pagination className="w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#" aria-disabled={page <= 1} className={page <= 1 ? 'pointer-events-none opacity-50' : undefined} onClick={(event) => { event.preventDefault(); if (page > 1) update({ page: String(page - 1) }) }} />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href="#" aria-disabled={page >= pages} className={page >= pages ? 'pointer-events-none opacity-50' : undefined} onClick={(event) => { event.preventDefault(); if (page < pages) update({ page: String(page + 1) }) }} />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      ) : null}
    </div>
  )
}

export function LeadsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('tab')
  const kind = (tabs.find((tab) => tab.value === requested)?.value ?? 'enquiry') as SubmissionKind
  const setTab = (value: string) => setParams(() => new URLSearchParams({ tab: value }), { replace: true })

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Enquiries and leads</h1>
        <p className="text-sm text-muted-foreground">
          Requests with the same email are grouped. Phone matches are suggestions only and are never merged automatically.
        </p>
      </div>
      <Tabs value={kind} onValueChange={setTab}>
        <TabsList>
          {tabs.map((tab) => <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>
      <LeadTable key={kind} kind={kind} />
    </div>
  )
}

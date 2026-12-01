import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowDownToLine,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Search,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { adminApi, type AdminRequest, type RequestStatus } from '@/lib/admin-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Spinner } from '@/components/ui/spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { AdminSelect, EmptyState, ErrorState, LoadingRows, PageTitle, StatusBadge } from './shared'
import { dateTime, kindLabels, label, statuses } from '@/lib/admin-format'

export function RequestTable({
  items,
  onSelect,
}: {
  items: AdminRequest[]
  onSelect: (item: AdminRequest) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-soft/70 hover:bg-soft/70">
          <TableHead className="pl-5">Request / customer</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Received</TableHead>
          <TableHead className="w-14">
            <span className="sr-only">Open request</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={`${item.kind}-${item.id}`}>
            <TableCell className="max-w-72 py-4 pl-5">
              <Button
                variant="link"
                className="h-auto max-w-full justify-start p-0 text-[15px] font-semibold text-ink"
                onClick={() => onSelect(item)}
              >
                <span className="truncate">{item.name}</span>
              </Button>
              <p className="mt-1 font-mono text-xs text-sub">{item.ref}</p>
            </TableCell>
            <TableCell className="max-w-64">
              <p className="truncate text-sm">{item.subject}</p>
              <p className="mt-1 text-xs text-sub">
                {kindLabels[item.kind]}
                {item.urgency?.startsWith('Emergency') ? (
                  <span className="ml-2 font-semibold text-red-700">Emergency</span>
                ) : item.urgency?.startsWith('Urgent') ? (
                  <span className="ml-2 font-semibold text-amber-700">Urgent</span>
                ) : (
                  ''
                )}
              </p>
            </TableCell>
            <TableCell>
              <StatusBadge status={item.status} />
            </TableCell>
            <TableCell className="text-xs text-sub">{dateTime(item.createdAt)}</TableCell>
            <TableCell>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Open ${item.ref}`}
                onClick={() => onSelect(item)}
              >
                <ArrowUpRight className="size-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export function RequestDetail({
  item,
  onClose,
}: {
  item: AdminRequest | null
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [nextStatus, setNextStatus] = useState<RequestStatus | ''>('')
  const save = useMutation({
    mutationFn: (status: RequestStatus) => adminApi.updateStatus(item!, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin'] })
      toast.success('Request status updated')
      onClose()
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })
  const phone = item?.phone.replace(/[^\d+]/g, '') ?? ''
  const digits = phone.replace(/\D/g, '')
  const whatsappPhone = digits.length === 10 ? `91${digits}` : digits
  const email = typeof item?.data.email === 'string' ? item.data.email : ''
  const safeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : ''
  return (
    <Sheet
      open={!!item}
      onOpenChange={(open) => {
        if (!open && !save.isPending) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b p-6 pr-12">
          <SheetDescription className="font-mono text-xs">{item?.ref}</SheetDescription>
          <SheetTitle className="font-display text-2xl">{item?.name}</SheetTitle>
          <p className="text-sm text-sub">{item ? kindLabels[item.kind] : ''}</p>
        </SheetHeader>
        {item && (
          <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={item.status} />
              <span className="ml-auto text-xs text-sub">{dateTime(item.createdAt)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" asChild>
                <a href={`tel:${phone}`}>
                  <Phone className="size-4" />
                  Call customer
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a
                  href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(`Hello ${item.name}, following up on your Solvix request ${item.ref}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ArrowUpRight className="size-4" />
                  WhatsApp
                </a>
              </Button>
              {safeEmail && (
                <Button variant="outline" asChild className="col-span-2">
                  <a href={`mailto:${safeEmail}`}>
                    <Mail className="size-4" />
                    Email {safeEmail}
                  </a>
                </Button>
              )}
            </div>
            <section className="rounded-lg border bg-soft/60 p-4">
              <Label className="mb-3">Update request status</Label>
              <div className="flex flex-wrap items-center gap-2">
                <AdminSelect
                  value={nextStatus || item.status}
                  onValueChange={(v) => setNextStatus(v as RequestStatus)}
                  options={statuses.map((value) => ({ value, label: label(value) }))}
                  label="Request status"
                  disabled={save.isPending}
                />
                <Button
                  disabled={save.isPending || !nextStatus || nextStatus === item.status}
                  onClick={() => save.mutate(nextStatus as RequestStatus)}
                >
                  {save.isPending ? <Spinner /> : <Check className="size-4" />}Save status
                </Button>
              </div>
              <p className="mt-3 text-xs text-sub">
                Changes are recorded with your account in the activity log.
              </p>
            </section>
            <dl className="space-y-5">
              {Object.entries(item.data)
                .filter(
                  ([key, value]) =>
                    ![
                      'id',
                      'ref',
                      'status',
                      'created_at',
                      'name',
                      'user_agent',
                      'source_url',
                    ].includes(key) &&
                    value !== null &&
                    value !== '',
                )
                .map(([key, value]) => (
                  <div key={key}>
                    <dt className="mb-1 text-xs font-semibold text-sub">{label(key)}</dt>
                    <dd className="text-sm whitespace-pre-wrap break-words text-ink">
                      {typeof value === 'object' ? (
                        <dl className="mt-2 grid gap-2 rounded-lg bg-soft p-3">
                          {Object.entries(value as Record<string, unknown>)
                            .filter(([, answer]) => answer !== '')
                            .map(([field, answer]) => (
                              <div key={field}>
                                <dt className="text-xs text-sub">{label(field)}</dt>
                                <dd>{String(answer)}</dd>
                              </div>
                            ))}
                        </dl>
                      ) : (
                        String(value)
                      )}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function csvCell(value: unknown) {
  let text = String(value ?? '')
  if (/^[=+\-@\t\r\n]/.test(text.trimStart())) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export default function RequestInbox() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') ?? '')
  const [selected, setSelected] = useState<AdminRequest | null>(null)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const query = new URLSearchParams(params)
  query.set('pageSize', '20')
  const requests = useQuery({
    queryKey: ['admin', 'requests', query.toString()],
    queryFn: () => adminApi.requests(query.toString()),
    retry: false,
  })
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    next.delete('page')
    setParams(next)
  }
  function exportPage() {
    const rows = [
      ['Reference', 'Name', 'Phone', 'Kind', 'Subject', 'Status', 'Received'],
      ...(requests.data?.items ?? []).map((item) => [
        item.ref,
        item.name,
        item.phone,
        item.kind,
        item.subject,
        item.status,
        item.createdAt,
      ]),
    ]
    const url = URL.createObjectURL(
      new Blob(['\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'solvix-requests-page.csv'
    link.click()
    URL.revokeObjectURL(url)
  }
  return (
    <>
      <PageTitle
        title="Request inbox"
        description="Every service request, enquiry, and partnership conversation. One place to follow through."
      >
        <Button variant="outline" disabled={!requests.data?.items.length} onClick={exportPage}>
          <ArrowDownToLine className="size-4" />
          Export this page
        </Button>
      </PageTitle>
      <div className="mb-5 flex flex-wrap gap-3">
        <form
          className="relative min-w-0 flex-1 basis-64"
          onSubmit={(e) => {
            e.preventDefault()
            filter('search', search)
          }}
        >
          <Search className="absolute top-2.5 left-3 size-4 text-sub" />
          <Input
            aria-label="Search requests"
            placeholder="Name, reference, phone, or interest…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-white pr-19 pl-9"
          />
          <Button type="submit" size="sm" variant="ghost" className="absolute top-0.5 right-1 h-8">
            Search
          </Button>
        </form>
        <AdminSelect
          label="Request type"
          value={params.get('kind') ?? 'all'}
          onValueChange={(v) => filter('kind', v)}
          options={[
            { value: 'all', label: 'All request types' },
            ...Object.entries(kindLabels).map(([value, label]) => ({ value, label })),
          ]}
        />
        <AdminSelect
          label="Filter status"
          value={params.get('status') ?? 'all'}
          onValueChange={(v) => filter('status', v)}
          options={[
            { value: 'all', label: 'All statuses' },
            ...statuses.map((value) => ({ value, label: label(value) })),
          ]}
        />
      </div>
      {params.get('view') && (
        <div className="mb-4 flex items-center gap-3 text-sm text-sub">
          <span>Quick view: {label(params.get('view')!)}</span>
          <Button variant="link" size="sm" onClick={() => filter('view', '')}>
            Clear quick view
          </Button>
        </div>
      )}
      {requests.isPending ? (
        <LoadingRows />
      ) : requests.isError ? (
        <ErrorState error={requests.error} retry={() => void requests.refetch()} />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-display text-base font-semibold">
              All requests{' '}
              <span className="ml-2 text-sm font-normal text-sub">{requests.data.total}</span>
            </h2>
            <span className="text-xs text-sub">Newest first</span>
          </div>
          {requests.data.items.length ? (
            <RequestTable items={requests.data.items} onSelect={setSelected} />
          ) : (
            <EmptyState
              title="No matching requests"
              description="Try another search or status. New website submissions will appear here once saved to the database."
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-xs text-sub">
            <span>
              Page {page} of {Math.max(1, Math.ceil(requests.data.total / 20))}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => {
                  const next = new URLSearchParams(params)
                  next.set('page', String(page - 1))
                  setParams(next)
                }}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page * 20 >= requests.data.total}
                onClick={() => {
                  const next = new URLSearchParams(params)
                  next.set('page', String(page + 1))
                  setParams(next)
                }}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
      <RequestDetail
        key={selected?.id ?? 'none'}
        item={selected}
        onClose={() => setSelected(null)}
      />
    </>
  )
}

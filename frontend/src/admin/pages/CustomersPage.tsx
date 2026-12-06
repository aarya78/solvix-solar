import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ListView, type Column } from '../ListView'
import { adminApi, AdminApiError, type CustomerRow, type Role } from '../api'
import { formatDate, text } from '../format'
import { useListParams } from '../useListParams'

function EditCustomer({ row }: { row: CustomerRow }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [credits, setCredits] = useState(String(row.credits))
  const [trialEnd, setTrialEnd] = useState(row.trialEndsAt ? row.trialEndsAt.slice(0, 10) : '')
  const mutation = useMutation({
    mutationFn: () => adminApi.updateCustomer(row.id, {
      credits: Number(credits),
      trialEndsAt: trialEnd ? new Date(`${trialEnd}T23:59:59.000Z`).toISOString() : null,
    }),
    onSuccess: () => {
      toast.success('Customer account updated.')
      setOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'customer', row.id] })
    },
    onError: (error) => toast.error(error instanceof AdminApiError ? error.message : 'Could not update the customer.'),
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate()
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Edit credits</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>Edit customer account</DialogTitle>
              <DialogDescription>Changes are recorded in the audit log.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`credits-${row.id}`}>Credits</Label>
              <Input id={`credits-${row.id}`} type="number" min={0} max={100000} step={1} required value={credits} onChange={(event) => setCredits(event.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`trial-${row.id}`}>Trial ends on (leave blank for none)</Label>
              <Input id={`trial-${row.id}`} type="date" value={trialEnd} onChange={(event) => setTrialEnd(event.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save changes'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

function DateRange() {
  const { from, to, update } = useListParams()
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <Label htmlFor="registered-from" className="text-sm text-muted-foreground">Registered from</Label>
      <Input id="registered-from" type="date" className="sm:w-40" value={from} onChange={(event) => update({ from: event.target.value, page: undefined })} />
      <Label htmlFor="registered-to" className="text-sm text-muted-foreground">to</Label>
      <Input id="registered-to" type="date" className="sm:w-40" value={to} onChange={(event) => update({ to: event.target.value, page: undefined })} />
    </div>
  )
}

function ExportButton() {
  const { q, status, from, to, sort, dir } = useListParams()
  return (
    <Button asChild variant="outline" size="sm">
      <a href={adminApi.exportHref('customers', { q: q || undefined, status: status || undefined, from: from || undefined, to: to || undefined, sort: sort || undefined, dir: dir || undefined })} download>
        Export CSV
      </a>
    </Button>
  )
}

const statusBadge = (status: CustomerRow['status']) => (
  <Badge variant={status === 'active' ? 'default' : 'destructive'}>{status === 'active' ? 'Active' : 'Disabled'}</Badge>
)

export function CustomersPage({ role }: { role: Role }) {
  const admin = role === 'admin'
  const columns: Column<CustomerRow>[] = [
    ...(admin ? [
      {
        header: 'Name', sortKey: 'name',
        cell: (row: CustomerRow) => <Link className="font-medium text-primary underline-offset-4 hover:underline" to={`/admin/users/registered/${row.id}`}>{text(row.displayName)}</Link>,
      },
      { header: 'Email', sortKey: 'email', cell: (row: CustomerRow) => text(row.email) },
      { header: 'Mobile', cell: (row: CustomerRow) => text(row.mobile), className: 'hidden md:table-cell' },
    ] : [
      { header: 'Account', cell: (row: CustomerRow) => <span className="font-mono text-xs">{row.id.slice(0, 8)}</span> },
    ]),
    { header: 'Registered', sortKey: 'registered', cell: (row) => formatDate(row.createdAt), className: 'hidden lg:table-cell' },
    { header: 'Last login', sortKey: 'lastLogin', cell: (row) => formatDate(row.lastLoginAt), className: 'hidden lg:table-cell' },
    { header: 'Credits left', sortKey: 'credits', cell: (row) => text(row.credits) },
    { header: 'Calculations', sortKey: 'calculations', cell: (row) => text(row.calculations) },
    { header: 'Status', sortKey: 'status', cell: (row) => statusBadge(row.status) },
    ...(admin ? [{ header: 'Actions', cell: (row: CustomerRow) => <EditCustomer row={row} /> }] : []),
  ]

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Registered customers</h1>
        <p className="text-sm text-muted-foreground">
          {admin ? 'Customer accounts, credit balances and activity. Disabled accounts cannot sign in.' : 'Credit balances and activity. Contact details are visible to admins only.'}
        </p>
      </div>
      <ListView<CustomerRow>
        label="customers"
        queryKey={['admin', 'customers']}
        fetchPage={(query) => adminApi.customers(query)}
        columns={columns}
        rowKey={(row) => row.id}
        searchable={admin}
        searchPlaceholder="Search name, email or mobile"
        searchHint={admin ? undefined : 'Only admins can search by name, email or mobile.'}
        statusOptions={['active', 'disabled']}
        toolbar={admin ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <DateRange />
            <ExportButton />
          </div>
        ) : <DateRange />}
        emptyMessage="No customer accounts match yet."
      />
    </div>
  )
}

import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ListView, type Column } from '../ListView'
import { adminApi, AdminApiError, type Role, type Row } from '../api'
import { formatDate, text } from '../format'

function EditCustomer({ row }: { row: Row }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [credits, setCredits] = useState(String(row.credits ?? 0))
  const [trialEnd, setTrialEnd] = useState(row.trialEndsAt ? String(row.trialEndsAt).slice(0, 10) : '')
  const mutation = useMutation({
    mutationFn: () => adminApi.updateCustomer(String(row.id), {
      credits: Number(credits),
      trialEndsAt: trialEnd ? new Date(`${trialEnd}T23:59:59.000Z`).toISOString() : null,
    }),
    onSuccess: () => {
      toast.success('Customer account updated.')
      setOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
    },
    onError: (error) => toast.error(error instanceof AdminApiError ? error.message : 'Could not update the customer.'),
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate()
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Edit</Button>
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

export function CustomersPage({ role }: { role: Role }) {
  const admin = role === 'admin'
  const columns: Column<Row>[] = [
    ...(admin ? [
      { header: 'Name', cell: (row: Row) => text(row.displayName) },
      { header: 'Email', cell: (row: Row) => text(row.email) },
      { header: 'Mobile', cell: (row: Row) => text(row.mobile), className: 'hidden md:table-cell' },
    ] : [
      { header: 'Account', cell: (row: Row) => <span className="font-mono text-xs">{String(row.id).slice(0, 8)}</span> },
    ]),
    { header: 'Credits', cell: (row) => text(row.credits) },
    { header: 'Trial ends', cell: (row) => formatDate(row.trialEndsAt), className: 'hidden md:table-cell' },
    { header: 'Joined', cell: (row) => formatDate(row.createdAt), className: 'hidden lg:table-cell' },
    ...(admin ? [{ header: 'Actions', cell: (row: Row) => <EditCustomer row={row} /> }] : []),
  ]

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Customers</h1>
        <p className="text-sm text-muted-foreground">{admin ? 'Customer accounts and credit balances.' : 'Credit balances only. Contact details are visible to admins.'}</p>
      </div>
      <ListView<Row>
        label="customers"
        queryKey={['admin', 'customers']}
        fetchPage={(query) => adminApi.customers(query)}
        columns={columns}
        rowKey={(row) => String(row.id)}
        searchable={admin}
        searchPlaceholder="Search name or email"
        emptyMessage="No customer accounts yet."
      />
    </div>
  )
}

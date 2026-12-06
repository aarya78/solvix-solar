import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { VisitorTimeline } from './VisitorTimeline'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { adminApi, AdminApiError, type Status } from '../api'
import { formatDate, kindLabels, statusLabels, text } from '../format'

const detailRows = 'Showing the latest 50 items.'

export function CustomerDetailPage() {
  const { id = '' } = useParams()
  const queryClient = useQueryClient()
  const detail = useQuery({ queryKey: ['admin', 'customer', id], queryFn: () => adminApi.customer(id), retry: false })
  const toggle = useMutation({
    mutationFn: (status: 'active' | 'disabled') => adminApi.setCustomerStatus(id, status),
    onSuccess: (profile) => {
      toast.success(profile.status === 'disabled' ? 'Account disabled. Its sessions have ended.' : 'Account enabled.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'customer', id] })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] })
    },
    onError: (error) => toast.error(error instanceof AdminApiError ? error.message : 'Could not change the account status.'),
  })

  if (detail.isPending) return <p role="status" className="text-sm text-muted-foreground">Loading account…</p>
  if (detail.isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Account not found</AlertTitle>
        <AlertDescription>
          <Link className="underline" to="/admin/users/registered">Back to registered customers</Link>
        </AlertDescription>
      </Alert>
    )
  }

  const { profile, calculations, requests } = detail.data
  const disabled = profile.status === 'disabled'
  const nextStatus = disabled ? 'active' : 'disabled'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-1">
          <Link to="/admin/users/registered" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Registered customers</Link>
          <h1 className="text-xl font-semibold">{profile.displayName}</h1>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={disabled ? 'destructive' : 'default'}>{disabled ? 'Disabled' : 'Active'}</Badge>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant={disabled ? 'default' : 'outline'} size="sm" disabled={toggle.isPending}>
                {disabled ? 'Enable account' : 'Disable account'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{disabled ? 'Enable this account?' : 'Disable this account?'}</AlertDialogTitle>
                <AlertDialogDescription>
                  {disabled
                    ? 'The customer will be able to sign in again. Nothing is deleted.'
                    : 'The customer will be signed out everywhere and cannot sign in until the account is enabled. Nothing is deleted.'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => toggle.mutate(nextStatus)}>{disabled ? 'Enable' : 'Disable'}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Credits left" value={String(profile.credits)} />
        <Stat label="Calculations used" value={String(profile.calculations)} />
        <Stat label="Registered" value={formatDate(profile.createdAt)} />
        <Stat label="Last login" value={formatDate(profile.lastLoginAt)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <Field label="Name" value={profile.displayName} />
          <Field label="Email" value={profile.email} />
          <Field label="Mobile" value={text(profile.mobile)} />
          <Field label="Trial ends" value={formatDate(profile.trialEndsAt)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Calculations</CardTitle>
          <CardDescription>{detailRows}</CardDescription>
        </CardHeader>
        <CardContent>
          {calculations.length === 0 ? <p className="text-sm text-muted-foreground">No calculations yet.</p> : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tool</TableHead>
                    <TableHead>Credits used</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calculations.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="capitalize">{row.tool}</TableCell>
                      <TableCell>{row.cost}</TableCell>
                      <TableCell>{formatDate(row.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <VisitHistory id={id} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Panel designs</CardTitle>
          <CardDescription>Designs saved in the panel designer are stored in the visitor&apos;s browser and are not linked to accounts.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No panel designs are linked to this account.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Linked requests</CardTitle>
          <CardDescription>Matched by mobile number or email, because requests are not stored against accounts. {detailRows}</CardDescription>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? <p className="text-sm text-muted-foreground">No requests match this customer&apos;s mobile or email.</p> : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Received</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((row) => (
                    <TableRow key={`${row.kind}-${row.ref}`}>
                      <TableCell>{kindLabels[row.kind]}</TableCell>
                      <TableCell className="font-mono text-xs">{row.ref}</TableCell>
                      <TableCell>{statusLabels[row.status as Status] ?? row.status}</TableCell>
                      <TableCell>{formatDate(row.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function VisitHistory({ id }: { id: string }) {
  const [page, setPage] = useState(1)
  const history = useQuery({
    queryKey: ['admin', 'customer', id, 'visits', page],
    queryFn: () => adminApi.customerVisits(id, page, 50),
    placeholderData: keepPreviousData,
    retry: false,
  })
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Visit history</CardTitle>
        <CardDescription>
          {history.data ? `Visits from ${history.data.visitorIds} browser${history.data.visitorIds === 1 ? '' : 's'} that accepted tracking and signed in or sent a request.` : 'Loading…'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {history.isError ? <p role="alert" className="text-sm text-destructive">Could not load the visit history.</p> : null}
        {history.data ? (
          <VisitorTimeline events={history.data.events} total={history.data.total} page={history.data.page} pageSize={history.data.pageSize} onPage={setPage} />
        ) : null}
      </CardContent>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1 pt-6">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-lg font-semibold">{value}</span>
      </CardContent>
    </Card>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="break-all">{value}</p>
    </div>
  )
}

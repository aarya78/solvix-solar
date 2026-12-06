import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { adminApi, type SubmissionKind } from '../api'
import { kindLabels, statusLabels } from '../format'

const kinds: SubmissionKind[] = ['service', 'investor', 'enquiry']

export function OverviewPage() {
  const summary = useQuery({ queryKey: ['admin', 'summary'], queryFn: () => adminApi.summary() })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold">Overview</h1>
        <p className="text-sm text-muted-foreground">Requests by status. Open a list to act on new requests.</p>
      </div>
      {summary.isError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load the summary</AlertTitle>
          <AlertDescription>
            <button type="button" className="underline" onClick={() => void summary.refetch()}>Try again</button>
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kinds.map((kind) => {
          const counts = summary.data?.submissions[kind] ?? {}
          const total = Object.values(counts).reduce((sum, value) => sum + value, 0)
          return (
            <Card key={kind}>
              <CardHeader>
                <CardTitle className="text-base">
                  <Link className="hover:underline" to={`/admin/submissions/${kind}`}>{kindLabels[kind]}</Link>
                </CardTitle>
                <CardDescription>{summary.isPending ? 'Loading…' : `${total} in total`}</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2 text-sm">
                {summary.isPending ? <Skeleton className="col-span-2 h-16" /> : Object.keys(statusLabels).map((status) => (
                  <div key={status} className="flex items-center justify-between rounded-md border px-3 py-2">
                    <span className="text-muted-foreground">{statusLabels[status]}</span>
                    <span className="font-semibold">{counts[status] ?? 0}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

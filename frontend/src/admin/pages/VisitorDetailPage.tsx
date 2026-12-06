import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { adminApi } from '../api'
import { formatDate, text } from '../format'
import { VisitorTimeline } from './VisitorTimeline'

const pageSize = 50

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-1 pt-6">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-lg font-semibold break-words">{value}</span>
      </CardContent>
    </Card>
  )
}

export function VisitorDetailPage() {
  const { id = '' } = useParams()
  const [page, setPage] = useState(1)
  const detail = useQuery({
    queryKey: ['admin', 'visitor', id, page],
    queryFn: () => adminApi.visitor(id, page, pageSize),
    retry: false,
    placeholderData: keepPreviousData,
  })

  if (detail.isPending) return <Skeleton className="h-40 w-full" />
  if (detail.isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Visitor not found</AlertTitle>
        <AlertDescription>
          <Link className="underline" to="/admin/users/visitors">Back to visitors</Link>
        </AlertDescription>
      </Alert>
    )
  }

  const data = detail.data
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Link to="/admin/users/visitors" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← Visitors</Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold break-all">{data.email ?? 'Anonymous visitor'}</h1>
          <Badge variant={data.known ? 'default' : 'outline'}>{data.known ? 'Known' : 'Anonymous'}</Badge>
        </div>
        <p className="font-mono text-xs text-muted-foreground break-all">{data.visitorId}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Visits" value={String(data.visits)} />
        <Stat label="Pages" value={String(data.pages)} />
        <Stat label="First seen" value={formatDate(data.firstSeen)} />
        <Stat label="Last seen" value={formatDate(data.lastSeen)} />
        <Stat label="Source" value={text(data.source)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <VisitorTimeline events={data.events} total={data.total} page={data.page} pageSize={data.pageSize} onPage={setPage} />
        </CardContent>
      </Card>
    </div>
  )
}

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { adminApi } from '../api'
import { kindLabels } from '../format'

const outcomes = [
  { key: 'contacted', label: 'Contacted' },
  { key: 'skipped', label: 'Skipped' },
  { key: 'closed', label: 'Closed' },
  { key: 'scheduled', label: 'Scheduled' },
] as const

const kinds = ['enquiry', 'service', 'investor'] as const

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function ReportsPage() {
  const [month, setMonth] = useState(currentMonth)
  const report = useQuery({ queryKey: ['admin', 'report', month], queryFn: () => adminApi.report(month), retry: false })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Monthly report</h1>
          <p className="text-sm text-muted-foreground">
            How many enquiries moved into each status during the month (India time). A request that moves twice is counted once for each status it reached.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-2">
            <Label htmlFor="report-month">Month</Label>
            <Input id="report-month" type="month" value={month} onChange={(event) => event.target.value && setMonth(event.target.value)} className="sm:w-48" />
          </div>
          <Button asChild variant="outline">
            <a href={adminApi.reportHref(month)} download>Export CSV</a>
          </Button>
        </div>
      </div>

      {report.isError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertTitle>Could not load the report</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2">
            <span>{report.error instanceof Error ? report.error.message : 'Try again in a moment.'}</span>
            <Button variant="outline" size="sm" onClick={() => void report.refetch()}>Try again</Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {report.isPending && !report.isError ? (
        <p role="status" className="text-sm text-muted-foreground">Loading the report…</p>
      ) : null}

      {report.data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {outcomes.map((outcome) => (
              <Card key={outcome.key}>
                <CardHeader>
                  <CardDescription>{outcome.label}</CardDescription>
                  <CardTitle className="text-3xl">{report.data.totals[outcome.key]}</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  {outcome.key === 'closed' ? 'Deals closed this month' : outcome.key === 'skipped' ? 'Enquiries skipped this month' : outcome.key === 'contacted' ? 'Enquiries contacted this month' : 'Appointments booked this month'}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request type</TableHead>
                  {outcomes.map((outcome) => <TableHead key={outcome.key}>{outcome.label}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {kinds.map((kind) => (
                  <TableRow key={kind}>
                    <TableCell>{kindLabels[kind]}</TableCell>
                    {outcomes.map((outcome) => <TableCell key={outcome.key}>{report.data.byKind[kind]?.[outcome.key] ?? 0}</TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      ) : null}
    </div>
  )
}

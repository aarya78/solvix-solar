import { Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { RequestStatus } from '@/lib/admin-api'
import { cn } from '@/lib/utils'

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn('gap-1.5 rounded-full border-0 px-2.5 py-1 font-medium capitalize', {
        'bg-blue/10 text-blue-dark': status === 'new',
        'bg-amber-50 text-amber-800': status === 'contacted',
        'bg-violet-50 text-violet-800': status === 'scheduled',
        'bg-emerald-50 text-emerald-800': status === 'closed',
        'bg-slate-100 text-slate-600': status === 'spam',
      })}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </Badge>
  )
}

export function AdminSelect({
  value,
  onValueChange,
  options,
  label: ariaLabel,
  disabled,
}: {
  value: string
  onValueChange: (value: string) => void
  options: { value: string; label: string }[]
  label: string
  disabled?: boolean
}) {
  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger aria-label={ariaLabel} className="w-full min-w-0 bg-white sm:w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function LoadingRows() {
  return (
    <div
      aria-label="Loading records"
      role="status"
      className="space-y-4 rounded-xl border bg-white p-6"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}

export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900"
    >
      <p className="font-semibold">Could not load this workspace</p>
      <p className="mt-1">
        {error instanceof Error ? error.message : 'Check the API connection and try again.'}
      </p>
      <Button variant="outline" className="mt-4 bg-white" onClick={retry}>
        <RefreshCw className="size-4" />
        Try again
      </Button>
    </div>
  )
}

export function EmptyState({
  title = 'Nothing here yet',
  description,
}: {
  title?: string
  description: string
}) {
  return (
    <div className="grid justify-items-center gap-3 p-12 text-center">
      <span className="rounded-full bg-soft p-3">
        <Inbox className="size-6 text-sub" />
      </span>
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      <p className="max-w-md text-sm text-sub">{description}</p>
    </div>
  )
}

export function PageTitle({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: React.ReactNode
}) {
  return (
    <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-sub">{description}</p>
      </div>
      {children}
    </div>
  )
}

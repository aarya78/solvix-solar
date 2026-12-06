import { Button } from '@/components/ui/button'
import { formatDate } from '../format'
import type { TimelineEvent } from '../api'

const submissionNames: Record<string, string> = {
  service_request: 'service request',
  investor_request: 'meeting request',
  contact_enquiry: 'contact enquiry',
}

function describe(event: TimelineEvent): string {
  switch (event.type) {
    case 'view':
      return `Viewed ${event.path}`
    case 'signup':
      return event.email ? `Signed up as ${event.email}` : 'Signed up'
    case 'signin':
      return event.email ? `Signed in as ${event.email}` : 'Signed in'
    case 'submission':
      return `Sent a ${submissionNames[event.kind] ?? 'request'} (${event.ref})`
  }
}

function detailOf(event: TimelineEvent): string {
  if (event.type !== 'view') return ''
  return [event.source, event.device].filter(Boolean).join(' · ')
}

export function VisitorTimeline({
  events, total, page, pageSize, onPage,
}: { events: TimelineEvent[]; total: number; page: number; pageSize: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing recorded yet.</p>
  }
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col divide-y rounded-lg border" aria-label="Timeline">
        {events.map((event, index) => (
          <li key={`${event.at}-${index}`} className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
            <span className="font-medium break-words">{describe(event)}</span>
            <span className="text-xs text-muted-foreground">
              {detailOf(event) ? `${detailOf(event)} · ` : ''}{formatDate(event.at)}
            </span>
          </li>
        ))}
      </ol>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">{total} {total === 1 ? 'event' : 'events'} · page {page} of {pages}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
        </div>
      </div>
    </div>
  )
}

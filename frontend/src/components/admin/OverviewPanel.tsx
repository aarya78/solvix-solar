import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  Inbox,
  Wrench,
  Handshake,
  MessageSquare,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { adminApi, type AdminRequest } from '@/lib/admin-api'
import { EmptyState, ErrorState, LoadingRows, PageTitle } from './shared'
import { activityLabels, dateTime, kindLabels } from '@/lib/admin-format'
import { RequestDetail, RequestTable } from './RequestInbox'

export default function OverviewPanel() {
  const query = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: adminApi.overview,
    retry: false,
  })
  const [selected, setSelected] = useState<AdminRequest | null>(null)
  if (query.isPending)
    return (
      <>
        <PageTitle
          title="Operations overview"
          description="The latest from your website, ready for your team."
        />
        <LoadingRows />
      </>
    )
  if (query.isError) return <ErrorState error={query.error} retry={() => void query.refetch()} />
  const { totals, daily, byKind, recent, activity } = query.data
  const max = Math.max(1, ...daily.map((day) => day.count))
  const icons = { service: Wrench, investor: Handshake, enquiry: MessageSquare }
  return (
    <>
      <PageTitle
        title="Operations overview"
        description="A clear view of incoming work. Start with the conversations waiting for a reply."
      >
        <Button asChild>
          <Link to="/admin/requests?status=new">
            Open request inbox
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </PageTitle>
      <div className="mb-7 grid grid-cols-2 overflow-hidden rounded-xl border bg-white lg:grid-cols-4">
        {[
          ['Awaiting first response', totals.new, 'status=new'],
          ['In progress', totals.active, 'view=active'],
          ['Closed requests', totals.closed, 'status=closed'],
          ['Received today · UTC', totals.today, 'view=today'],
        ].map(([title, value, filter]) => (
          <Link
            key={title}
            to={`/admin/requests?${filter}`}
            className="group border-r border-b p-5 transition-colors hover:bg-blue/3 last:border-r-0 lg:border-b-0"
          >
            <p className="text-xs font-medium text-sub">{title}</p>
            <div className="mt-3 flex items-end justify-between">
              <strong className="font-display text-4xl font-bold tracking-tight text-ink">
                {value}
              </strong>
              <ArrowUpRight className="size-4 text-slate-400 transition-colors group-hover:text-blue" />
            </div>
          </Link>
        ))}
      </div>
      {totals.urgent > 0 && (
        <div className="mb-7 flex flex-wrap items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-950">
          <CircleAlert className="size-4" />
          <p>
            <strong>
              {totals.urgent} urgent or emergency service{' '}
              {totals.urgent === 1 ? 'request needs' : 'requests need'} attention.
            </strong>{' '}
            Review the service queue before planning visits.
          </p>
          <Button asChild variant="link" size="sm" className="ml-auto text-amber-900">
            <Link to="/admin/requests?view=urgent">
              View service queue
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      )}
      <div className="mb-7 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
        <section className="min-w-0 rounded-xl border bg-white p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold">Incoming requests</h2>
              <p className="mt-1 text-xs text-sub">All three forms · last 14 days · UTC</p>
            </div>
            <span className="text-xs text-sub">
              {daily.reduce((sum, day) => sum + day.count, 0)} received
            </span>
          </div>
          <div
            className="flex h-40 items-end gap-1.5 sm:gap-3"
            role="img"
            aria-label={`Daily requests: ${daily.map((day) => `${day.date}: ${day.count}`).join(', ')}`}
          >
            {daily.map((day, index) => (
              <div
                key={day.date}
                className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2"
                title={`${day.date}: ${day.count} requests`}
              >
                <span className="text-center text-[10px] text-sub">{day.count || ''}</span>
                <div
                  className={
                    index === daily.length - 1 ? 'rounded-t bg-sun' : 'rounded-t bg-blue/75'
                  }
                  style={{
                    height: day.count ? `${Math.max(4, (day.count / max) * 100)}px` : '2px',
                  }}
                />
                <span className="h-4 text-center text-[9px] text-sub sm:text-[10px]">
                  {index % 3 === 0 || index === daily.length - 1 ? day.date.slice(8) : ''}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-sub">
            <span>{daily[0]?.date}</span>
            <span>{daily.at(-1)?.date}</span>
          </div>
        </section>
        <section className="rounded-xl border bg-white p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold">Your workstreams</h2>
          <p className="mt-1 text-xs text-sub">{totals.total} total requests in the database</p>
          <div className="mt-4 divide-y">
            {Object.entries(kindLabels).map(([kind, title]) => {
              const stat = byKind.find((item) => item.kind === kind)
              const Icon = icons[kind as keyof typeof icons]
              return (
                <Link
                  to={`/admin/requests?kind=${kind}`}
                  key={kind}
                  className="flex items-center gap-3 py-4"
                >
                  <span className="rounded-lg bg-blue/6 p-2.5 text-blue">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{title}</p>
                    <p className="mt-0.5 text-xs text-sub">{stat?.total ?? 0} received</p>
                  </div>
                  <span className="text-xs font-semibold text-blue">{stat?.new ?? 0} new</span>
                  <ArrowUpRight className="size-4 text-sub" />
                </Link>
              )
            })}
          </div>
        </section>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,1fr)]">
        <section className="min-w-0 overflow-hidden rounded-xl border bg-white">
          <div className="flex items-center justify-between border-b p-5">
            <h2 className="font-display text-base font-semibold">Latest requests</h2>
            <Button variant="link" size="sm" asChild>
              <Link to="/admin/requests">
                View all
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          {recent.length ? (
            <RequestTable items={recent} onSelect={setSelected} />
          ) : (
            <EmptyState
              title="Ready for your first request"
              description="New submissions from the website will appear here. No sample data is shown in this workspace."
            />
          )}
        </section>
        <section className="rounded-xl border bg-white p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold">Team activity</h2>
          <p className="mt-1 text-xs text-sub">Saved changes, not browsing activity</p>
          {!activity.length ? (
            <div className="py-10 text-center text-sm text-sub">
              <Inbox className="mx-auto mb-3 size-5" />
              No admin changes recorded yet.
            </div>
          ) : (
            <ol className="mt-5 space-y-5">
              {activity.map((event) => (
                <li key={event.id} className="relative border-l-2 border-blue/15 pl-4">
                  <p className="text-sm font-medium text-ink">
                    {activityLabels[event.action] ?? 'Workspace updated'}
                  </p>
                  <p className="mt-1 break-words text-xs text-sub">
                    {event.entity}
                    {event.data.to ? ` → ${String(event.data.to)}` : ''}
                  </p>
                  <p className="mt-1 break-all text-[11px] text-sub">{event.actor}</p>
                  <p className="mt-1 text-[10px] text-sub">{dateTime(event.createdAt)}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
      <RequestDetail
        key={selected?.id ?? 'none'}
        item={selected}
        onClose={() => setSelected(null)}
      />
    </>
  )
}

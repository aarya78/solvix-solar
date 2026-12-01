import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Pencil, Plus, UserPlus } from 'lucide-react'
import { AddAdminDialog } from './AddAdminDialog'
import { ResourceEditor } from './ResourceEditor'
import { adminApi } from '@/lib/admin-api'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { EmptyState, ErrorState, LoadingRows, PageTitle } from './shared'
import { label } from '@/lib/admin-format'

const configs = {
  news: {
    title: 'News cache',
    description:
      'Manage cached headlines. These records are stored in Postgres; the public page currently fetches news independently.',
    columns: ['title', 'topic', 'source', 'active', 'fetchedAt'],
  },
  calculator: {
    title: 'Calculator activity',
    description:
      'Add or update saved solar, wind, and battery input/result snapshots. This does not change calculator formulas.',
    columns: ['kind', 'createdAt', 'id'],
  },
  panels: {
    title: 'Panel designs',
    description:
      'Create panel templates and publish them in the website Panel Designer. Visitors’ browser-only jobs remain private.',
    columns: ['name', 'publicId', 'published', 'updatedAt'],
  },
  team: {
    title: 'Team & access',
    description:
      'Manage your administrators. Add trusted team members without changing the server environment. Passwords and sessions are never exposed.',
    columns: ['displayName', 'email', 'role', 'lastLoginAt'],
  },
}

export default function ResourcePanel({
  kind,
  canEdit = false,
}: {
  kind: keyof typeof configs
  canEdit?: boolean
}) {
  const config = configs[kind]
  const query = useQuery({
    queryKey: ['admin', 'resources', kind],
    queryFn: () => adminApi.resources(kind),
    retry: false,
  })
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null)
  const [addingAdmin, setAddingAdmin] = useState(false)
  const [editing, setEditing] = useState<{ record?: Record<string, unknown> } | null>(null)
  const editableKind = kind === 'news' || kind === 'calculator' || kind === 'panels' ? kind : null
  return (
    <>
      <PageTitle title={config.title} description={config.description}>
        {canEdit && editableKind && (
          <Button onClick={() => setEditing({})}>
            <Plus className="size-4" />
            {kind === 'news' ? 'Add news item' : kind === 'panels' ? 'Add panel design' : 'Add calculation'}
          </Button>
        )}
        {kind === 'team' && (
          <Button onClick={() => setAddingAdmin(true)}>
            <UserPlus className="size-4" />
            Add admin user
          </Button>
        )}
      </PageTitle>
      <div className="mb-5 flex items-center gap-2 text-xs text-sub">
        <span className="size-1.5 rounded-full bg-slate-400" />
        {kind === 'team'
          ? 'All accounts · Administrator access required'
          : editableKind && canEdit
            ? 'Newest 100 records · Changes are audited'
            : 'Read-only inventory · Newest 100 records'}
      </div>
      {query.isPending ? (
        <LoadingRows />
      ) : query.isError ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <section className="overflow-hidden rounded-xl border bg-white">
          {query.data.items.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  {config.columns.map((column) => (
                    <TableHead key={column}>{label(column)}</TableHead>
                  ))}
                  <TableHead>
                    <span className="sr-only">Inspect record</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.items.map((row, i) => (
                  <TableRow key={String(row.id ?? i)}>
                    {config.columns.map((column) => (
                      <TableCell key={column} className="max-w-72 truncate py-4 text-sm">
                        {row[column] === null || row[column] === undefined
                          ? '—'
                          : String(row[column])}
                      </TableCell>
                    ))}
                    <TableCell>
                      {canEdit && editableKind && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit record ${i + 1}`}
                          onClick={() => setEditing({ record: row })}
                        >
                          <Pencil className="size-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Inspect record ${i + 1}`}
                        onClick={() => setSelected(row)}
                      >
                        <ArrowUpRight className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              title="No stored records yet"
              description="This view shows database records only. It does not invent data or import local browser storage."
            />
          )}
        </section>
      )}
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null)
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Stored record</DialogTitle>
            <DialogDescription>
              Read-only database values. No edits are made here.
            </DialogDescription>
          </DialogHeader>
          <pre className="overflow-x-auto rounded-lg bg-soft p-4 text-xs whitespace-pre-wrap break-all">
            {JSON.stringify(selected, null, 2)}
          </pre>
        </DialogContent>
      </Dialog>
      {kind === 'team' && addingAdmin && <AddAdminDialog onClose={() => setAddingAdmin(false)} />}
      {canEdit && editableKind && editing && (
        <ResourceEditor
          key={`${editableKind}-${editing.record?.id ?? 'new'}`}
          kind={editableKind}
          record={editing.record}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

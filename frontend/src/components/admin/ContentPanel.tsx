import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FileJson, History, Plus, Save } from 'lucide-react'
import { toast } from 'sonner'
import { adminApi, type ContentBlock } from '@/lib/admin-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Spinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { EmptyState, ErrorState, LoadingRows, PageTitle } from './shared'
import { dateTime } from '@/lib/admin-format'

function ContentEditor({ block, onClose }: { block: Partial<ContentBlock>; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [key, setKey] = useState(block.key ?? '')
  const originalJSON = JSON.stringify(block.value === undefined ? {} : block.value, null, 2) ?? '{}'
  const [value, setValue] = useState(originalJSON)
  const [published, setPublished] = useState(block.published ?? false)
  const revisions = useQuery({
    queryKey: ['admin', 'revisions', block.key],
    queryFn: () => adminApi.revisions(block.key!),
    enabled: !!block.key,
    retry: false,
  })
  const save = useMutation({
    mutationFn: async () => {
      let json: unknown
      try {
        json = JSON.parse(value)
      } catch {
        throw new Error('The content must be valid JSON. Check quotes, commas, and brackets.')
      }
      await adminApi.saveContent(key, json, published, block.updatedAt ?? null)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin'] })
      toast.success('Content block saved')
      onClose()
    },
    onError: (error) => toast.error(error.message),
  })
  const dirty =
    key !== (block.key ?? '') || value !== originalJSON || published !== (block.published ?? false)
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (
          !open &&
          !save.isPending &&
          (!dirty || window.confirm('Discard unsaved content changes?'))
        )
          onClose()
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{block.key ? 'Edit content block' : 'New content block'}</DialogTitle>
          <DialogDescription>
            Structured CMS data. Saving updates the database, not the hardcoded public page.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate()
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="content-key">Block key</Label>
            <Input
              id="content-key"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="hero.slides"
              required
              pattern="[a-zA-Z0-9_.-]{1,160}"
              disabled={!!block.key || save.isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content-json">JSON content</Label>
            <Textarea
              id="content-json"
              className="min-h-64 font-mono text-xs"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={save.isPending}
              spellCheck={false}
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="content-published"
              checked={published}
              onCheckedChange={(v) => setPublished(v === true)}
              disabled={save.isPending}
            />
            <Label htmlFor="content-published">Mark as published in the CMS</Label>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={save.isPending}
              onClick={() => {
                if (!dirty || window.confirm('Discard unsaved content changes?')) onClose()
              }}
            >
              Cancel
            </Button>
            <Button disabled={save.isPending || !key}>
              {save.isPending ? <Spinner /> : <Save className="size-4" />}Save content
            </Button>
          </div>
        </form>
        {block.key && (
          <section className="border-t pt-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <History className="size-4" />
              Previous versions
            </h3>
            {revisions.isError ? (
              <p className="text-xs text-destructive">Could not load revision history.</p>
            ) : revisions.isPending ? (
              <Spinner />
            ) : revisions.data?.items.length ? (
              <ul className="max-h-40 space-y-2 overflow-y-auto">
                {revisions.data.items.map((revision) => (
                  <li
                    key={revision.id}
                    className="flex items-center justify-between gap-3 rounded border p-2 text-xs"
                  >
                    <span>
                      {dateTime(revision.createdAt)}
                      <span className="mt-1 block text-sub">{revision.updatedBy}</span>
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={save.isPending}
                      onClick={() => setValue(JSON.stringify(revision.value, null, 2))}
                    >
                      Load version
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-sub">
                A previous version is retained whenever an existing block is saved.
              </p>
            )}
          </section>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default function ContentPanel({ canEdit }: { canEdit: boolean }) {
  const query = useQuery({
    queryKey: ['admin', 'content'],
    queryFn: adminApi.content,
    retry: false,
  })
  const [editing, setEditing] = useState<Partial<ContentBlock> | null>(null)
  return (
    <>
      <PageTitle
        title="Content library"
        description="Manage structured CMS blocks and recover earlier versions. Administrator access is required to save."
      >
        {canEdit && (
          <Button onClick={() => setEditing({})}>
            <Plus className="size-4" />
            New block
          </Button>
        )}
      </PageTitle>
      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <strong>CMS integration status:</strong> The public React page still uses its bundled
        content. These blocks are stored and versioned in Postgres, but saving here does not yet
        change the public website. The legacy Firebase editor is a separate system.
      </div>
      {query.isPending ? (
        <LoadingRows />
      ) : query.isError ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <section className="divide-y overflow-hidden rounded-xl border bg-white">
          {query.data.items.length ? (
            query.data.items.map((block) => (
              <div key={block.id} className="flex flex-wrap items-center gap-4 p-5">
                <span className="rounded-lg bg-blue/6 p-3 text-blue">
                  <FileJson className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-mono text-sm font-semibold">{block.key}</h2>
                  <p className="mt-1 text-xs text-sub">Updated {dateTime(block.updatedAt)}</p>
                </div>
                <Badge variant={block.published ? 'secondary' : 'outline'}>
                  {block.published ? 'Published flag' : 'Draft'}
                </Badge>
                {canEdit && (
                  <Button variant="outline" size="sm" onClick={() => setEditing(block)}>
                    Edit block
                  </Button>
                )}
              </div>
            ))
          ) : (
            <EmptyState
              title="Your content library is empty"
              description="Create a structured block to prepare for CMS integration. Existing website text is not imported automatically."
            />
          )}
        </section>
      )}
      {editing && (
        <ContentEditor
          key={editing.key ?? 'new'}
          block={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

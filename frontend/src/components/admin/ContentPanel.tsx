import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FileJson, History, Save } from 'lucide-react'
import { toast } from 'sonner'
import { adminApi, type ContentBlock } from '@/lib/admin-api'
import {
  blockFields,
  blockKeys,
  blockName,
  blockPage,
  blockGroup,
  contentDefaults,
  validateBlock,
  type BlockKey,
} from '@/lib/cms'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { ErrorState, LoadingRows, PageTitle } from './shared'
import { dateTime } from '@/lib/admin-format'
import { ContentFields } from './ContentFields'
import { MediaLibrary } from './MediaLibrary'

type EditableBlock = Pick<ContentBlock, 'key' | 'value' | 'published'> & Partial<ContentBlock>
const pretty = (value: unknown) => JSON.stringify(value, null, 2) ?? 'null'
function ContentEditor({ block, onClose }: { block: EditableBlock; onClose: () => void }) {
  const client = useQueryClient()
  const [value, setValue] = useState(block.value),
    [raw, setRaw] = useState(!validateBlock(block.key, block.value).success),
    [json, setJson] = useState(pretty(block.value)),
    [diff, setDiff] = useState(false)
  const schema = blockFields[block.key as BlockKey]
  const dirty = pretty(value) !== pretty(block.value) || (raw && json !== pretty(value))
  const revisions = useQuery({
    queryKey: ['admin', 'revisions', block.key],
    queryFn: () => adminApi.revisions(block.key),
    enabled: !!block.id,
  })
  const save = useMutation({
    mutationFn: async (
      action: 'save' | 'publish' | 'unpublish' | 'delete' | { restore: string },
    ) => {
      if (action === 'save')
        await adminApi.saveContent(
          block.key,
          raw ? JSON.parse(json) : value,
          false,
          block.updatedAt ?? null,
        )
      else if (action === 'delete') await adminApi.deleteContent(block as ContentBlock)
      else if (typeof action === 'object')
        await adminApi.contentAction(block as ContentBlock, 'restore', action.restore)
      else await adminApi.contentAction(block as ContentBlock, action)
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['admin'] })
      toast.success('Content updated')
      onClose()
    },
    onError: (e) => toast.error(e.message),
  })
  const close = () => {
    if (!save.isPending && (!dirty || window.confirm('Discard unsaved content changes?'))) onClose()
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{blockName(block.key)}</DialogTitle>
          <DialogDescription>
            Save changes as a draft, review the live/draft comparison, then publish. Existing live
            content is unchanged until publishing.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <code className="text-xs text-sub">{block.key}</code>
          <Button asChild variant="outline" size="sm">
            <a href={blockPage(block.key)} target="_blank" rel="noopener noreferrer">
              Open on site ↗
            </a>
          </Button>
        </div>
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate('save')
          }}
        >
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={save.isPending}
              onClick={() => {
                if (raw) {
                  try {
                    const parsed: unknown = JSON.parse(json)
                    if (schema && !validateBlock(block.key, parsed).success) {
                      toast.error(
                        'This JSON does not match the current block format. Fix it or load the original defaults.',
                      )
                      return
                    }
                    setValue(parsed)
                    setRaw(false)
                  } catch {
                    toast.error('Fix the JSON before returning to the form.')
                  }
                } else {
                  setJson(pretty(value))
                  setRaw(true)
                }
              }}
            >
              {raw ? 'Back to form' : 'Advanced: edit raw JSON'}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => setDiff(!diff)}>
              Compare live / draft
            </Button>
            {schema && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={save.isPending}
                onClick={() => {
                  if (
                    !dirty ||
                    window.confirm(
                      'Replace unsaved form values with original defaults? Nothing is saved until you choose Save draft.',
                    )
                  ) {
                    const defaults = structuredClone(contentDefaults[block.key as BlockKey])
                    setValue(defaults)
                    setJson(pretty(defaults))
                    setRaw(false)
                  }
                }}
              >
                Use original defaults
              </Button>
            )}
          </div>
          {diff && (
            <section className="grid gap-3 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold">Currently live</h3>
                <pre className="max-h-64 overflow-auto rounded border p-3 text-xs whitespace-pre-wrap">
                  {pretty(block.publishedValue ?? 'Using site defaults')}
                </pre>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Draft / unsaved changes</h3>
                <pre className="max-h-64 overflow-auto rounded border p-3 text-xs whitespace-pre-wrap">
                  {raw ? json : pretty(value)}
                </pre>
              </div>
            </section>
          )}
          {raw || !schema ? (
            <Textarea
              aria-label="JSON content"
              className="min-h-64 font-mono text-xs"
              value={raw ? json : pretty(value)}
              disabled={save.isPending}
              onChange={(e) => {
                setRaw(true)
                setJson(e.target.value)
              }}
            />
          ) : (
            <ContentFields
              schema={schema}
              value={value}
              onChange={setValue}
              disabled={save.isPending}
            />
          )}
          <p className="text-xs text-sub">
            Text is rendered safely as plain text; formatting and layout remain in the site design.
            A missing, deleted or invalid core block falls back to the original website content.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={save.isPending} onClick={close}>
              Cancel
            </Button>
            <Button disabled={save.isPending}>
              <Save className="size-4" />
              Save draft
            </Button>
            {!!block.id && !!schema && (
              <Button
                type="button"
                disabled={save.isPending || dirty || !validateBlock(block.key, block.value).success}
                onClick={() => {
                  setDiff(true)
                  if (window.confirm('Publish this saved draft to the public website?'))
                    save.mutate('publish')
                }}
              >
                Publish
              </Button>
            )}
          </div>
        </form>
        {!!block.id && (
          <div className="flex flex-wrap gap-2 border-t pt-4">
            {block.published && block.publishedValue != null && (
              <Button
                variant="outline"
                size="sm"
                disabled={save.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      'Unpublish this block? The public site will use its original defaults.',
                    )
                  )
                    save.mutate('unpublish')
                }}
              >
                Unpublish
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              disabled={save.isPending}
              onClick={() => {
                if (
                  window.confirm(
                    'Move this core content block to Trash? It will stop being live and the public site will use its original defaults. Its values and versions are retained for recovery.',
                  )
                )
                  save.mutate('delete')
              }}
            >
              Delete block
            </Button>
          </div>
        )}
        {!!block.id && (
          <section className="space-y-3 border-t pt-4">
            <h3 className="flex gap-2 text-sm font-semibold">
              <History className="size-4" />
              Previous versions
            </h3>
            <p className="text-xs text-sub">
              Restoring makes the selected version the draft. Publish separately to make it live.
            </p>
            {revisions.isError ? (
              <p role="alert" className="text-xs text-destructive">
                Could not load previous versions.
              </p>
            ) : revisions.isPending ? (
              <LoadingRows />
            ) : revisions.data.items.length ? (
              <ul className="max-h-64 space-y-2 overflow-y-auto">
                {revisions.data.items.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-3 rounded border p-2 text-xs"
                  >
                    <span>
                      {dateTime(r.createdAt)}
                      <span className="block text-sub">{r.updatedBy}</span>
                    </span>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setValue(r.value)
                          setJson(pretty(r.value))
                          setRaw(!validateBlock(block.key, r.value).success)
                          setDiff(true)
                        }}
                      >
                        Preview
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={save.isPending}
                        onClick={() => {
                          if (
                            window.confirm(
                              'Restore this version as the saved draft? Unsaved edits will be discarded.',
                            )
                          )
                            save.mutate({ restore: r.id })
                        }}
                      >
                        Restore this version
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-sub">
                A previous version is retained whenever an existing block changes.
              </p>
            )}
          </section>
        )}
      </DialogContent>
    </Dialog>
  )
}
export default function ContentPanel({ canEdit }: { canEdit: boolean }) {
  const client = useQueryClient()
  const query = useQuery({
    queryKey: ['admin', 'content'],
    queryFn: adminApi.content,
    retry: false,
  })
  const [editing, setEditing] = useState<EditableBlock | null>(null),
    [search, setSearch] = useState(''),
    [group, setGroup] = useState('All'),
    [view, setView] = useState('active')
  const restore = useMutation({
    mutationFn: (block: ContentBlock) => adminApi.contentAction(block, 'restore'),
    onSuccess: () => client.invalidateQueries({ queryKey: ['admin'] }),
    onError: (e) => toast.error(e.message),
  })
  const saved = new Map(query.data?.items.map((b) => [b.key, b]) ?? [])
  const items: EditableBlock[] = [
    ...(query.data?.items ?? []),
    ...blockKeys
      .filter((k) => !saved.has(k))
      .map((key) => ({ key, value: contentDefaults[key], published: false })),
  ]
  const filtered = items.filter(
    (b) =>
      (view === 'trash' ? !!b.deletedAt : !b.deletedAt) &&
      (group === 'All' || blockGroup(b.key) === group) &&
      `${blockName(b.key)} ${b.key}`.toLowerCase().includes(search.toLowerCase()),
  )
  const groups = [...new Set(items.map((b) => blockGroup(b.key)))].sort()
  return (
    <>
      <PageTitle
        title="Content library"
        description="Edit drafts, publish website content, manage images and recover earlier versions. Only Administrators can change content."
      />
      <div className="mb-6 flex flex-wrap gap-3">
        <Input
          className="max-w-sm"
          aria-label="Search content"
          placeholder="Search pages and sections…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Content group"
          className="rounded-md border bg-white px-3 text-sm"
          value={group}
          onChange={(e) => setGroup(e.target.value)}
        >
          {['All', ...groups, 'Media'].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <select
          aria-label="Content status"
          className="rounded-md border bg-white px-3 text-sm"
          value={view}
          onChange={(e) => setView(e.target.value)}
        >
          <option value="active">Active content</option>
          <option value="trash">Trash</option>
        </select>
      </div>
      {group === 'Media' ? (
        <MediaLibrary canEdit={canEdit} />
      ) : query.isPending ? (
        <LoadingRows />
      ) : query.isError ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <div className="space-y-6">
          {groups.map((g) => {
            const rows = filtered.filter((b) => blockGroup(b.key) === g)
            return rows.length ? (
              <section key={g}>
                <h2 className="mb-3 text-sm font-semibold text-sub">{g}</h2>
                <div className="divide-y overflow-hidden rounded-xl border bg-white">
                  {rows.map((block) => (
                    <div key={block.key} className="flex flex-wrap items-center gap-4 p-5">
                      <span className="rounded-lg bg-blue/6 p-3 text-blue">
                        <FileJson className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold">{blockName(block.key)}</h3>
                        <p className="mt-1 text-xs text-sub">
                          {block.key}
                          {block.updatedAt
                            ? ` · Updated ${dateTime(block.updatedAt)}`
                            : ' · Original website defaults'}
                        </p>
                      </div>
                      <Badge
                        variant={
                          block.published && block.publishedValue != null ? 'secondary' : 'outline'
                        }
                      >
                        {block.deletedAt
                          ? 'In Trash'
                          : block.published && block.publishedValue != null
                            ? pretty(block.value) !== pretty(block.publishedValue)
                              ? 'Live + draft'
                              : 'Published'
                            : block.id
                              ? 'Draft'
                              : 'Default only'}
                      </Badge>
                      {canEdit &&
                        (block.deletedAt ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={restore.isPending}
                            onClick={() => restore.mutate(block as ContentBlock)}
                          >
                            Restore draft
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => setEditing(block)}>
                            {block.id ? 'Edit block' : 'Create draft'}
                          </Button>
                        ))}
                    </div>
                  ))}
                </div>
              </section>
            ) : null
          })}
          {!filtered.length && <p className="p-6 text-sm text-sub">No matching content blocks.</p>}
        </div>
      )}
      {editing && (
        <ContentEditor key={editing.key} block={editing} onClose={() => setEditing(null)} />
      )}
    </>
  )
}

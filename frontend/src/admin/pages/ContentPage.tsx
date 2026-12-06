import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ListView, type Column } from '../ListView'
import { adminApi, AdminApiError, type Row } from '../api'
import { formatDate, text } from '../format'

export function ContentPage() {
  const columns: Column<Row>[] = [
    { header: 'Content block', cell: (row) => <Link className="font-mono text-xs text-primary underline-offset-4 hover:underline" to={`/admin/content/${String(row.key)}`}>{String(row.key)}</Link> },
    { header: 'Live', cell: (row) => <Badge variant={row.published ? 'default' : 'outline'}>{row.published ? 'Published' : 'Not published'}</Badge> },
    { header: 'Last published', cell: (row) => formatDate(row.publishedAt), className: 'hidden md:table-cell' },
    { header: 'Last edited', cell: (row) => formatDate(row.updatedAt), className: 'hidden lg:table-cell' },
    { header: 'Edited by', cell: (row) => text(row.updatedBy), className: 'hidden xl:table-cell' },
  ]
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">Content</h1>
        <p className="text-sm text-muted-foreground">Edit the text, links and images shown on the public site. Drafts stay hidden until published.</p>
      </div>
      <ListView<Row>
        label="content blocks"
        queryKey={['admin', 'cms-blocks']}
        fetchPage={(query) => adminApi.cmsBlocks(query)}
        columns={columns}
        rowKey={(row) => String(row.key)}
        searchPlaceholder="Search block names"
        emptyMessage="No content blocks found."
      />
    </div>
  )
}

export function ContentEditorPage() {
  const { key = '' } = useParams()
  const block = useQuery({ queryKey: ['admin', 'cms-block', key], queryFn: () => adminApi.cmsBlock(key), retry: false })

  if (block.isPending) return <p role="status" className="text-sm text-muted-foreground">Loading content…</p>
  if (block.isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Content block not found</AlertTitle>
        <AlertDescription>
          <Link className="underline" to="/admin/content">Back to content</Link>
        </AlertDescription>
      </Alert>
    )
  }
  return <ContentEditorForm key={block.dataUpdatedAt} blockKey={key} data={block.data} />
}

function ContentEditorForm({ blockKey, data }: { blockKey: string; data: Awaited<ReturnType<typeof adminApi.cmsBlock>> }) {
  const queryClient = useQueryClient()
  const initial = JSON.stringify(data.draft, null, 2)
  const [draft, setDraft] = useState(initial)
  const [parseError, setParseError] = useState('')

  const save = useMutation({
    mutationFn: (publish: boolean) => {
      let value: unknown
      try {
        value = JSON.parse(draft)
      } catch {
        throw new AdminApiError('The content is not valid JSON. Check commas, quotes and brackets.', 400)
      }
      return adminApi.saveCmsBlock(blockKey, value, publish)
    },
    onSuccess: (result) => {
      setParseError('')
      toast.success(result.published ? 'Published to the live site.' : 'Draft saved. It is not live yet.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'cms-block', blockKey] })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'cms-blocks'] })
    },
    onError: (error) => {
      if (error instanceof AdminApiError && error.status === 400) setParseError(error.message)
      else toast.error(error instanceof AdminApiError ? error.message : 'Could not save this content.')
    },
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Link to="/admin/content" className="text-sm text-muted-foreground underline-offset-4 hover:underline">← All content</Link>
        <h1 className="font-mono text-lg font-semibold break-all">{blockKey}</h1>
        <p className="text-sm text-muted-foreground">
          {data.published ? `Live since ${formatDate(data.publishedAt)}.` : 'Not live yet.'}
          {data.updatedBy ? ` Last edited by ${data.updatedBy} on ${formatDate(data.updatedAt)}.` : ''}
        </p>
      </div>
      {parseError ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{parseError}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-col gap-2">
        <label htmlFor="cms-draft" className="text-sm font-medium">Content (JSON)</label>
        <Textarea
          id="cms-draft"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          spellCheck={false}
          className="min-h-80 font-mono text-xs"
        />
        <p className="text-xs text-muted-foreground">Keep the same fields and structure. Invalid values are rejected and nothing is changed.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate(false)}>Save draft</Button>
        <Button disabled={save.isPending} onClick={() => save.mutate(true)}>Publish</Button>
        <Button variant="ghost" disabled={save.isPending} onClick={() => setDraft(initial)}>Discard changes</Button>
      </div>
    </div>
  )
}

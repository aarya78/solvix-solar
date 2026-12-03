import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Save } from 'lucide-react'
import { toast } from 'sonner'
import { adminApi } from '@/lib/admin-api'
import { DEFAULT_PANEL_DATA } from '@/lib/panelJobs'
import { FormDatePicker, FormFields, FormSelect } from '@/components/forms/FormControls'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'

function parseObject(value: string, field: string) {
  let result: unknown
  try {
    result = JSON.parse(value)
  } catch {
    throw new Error(`${field} must contain valid JSON.`)
  }
  if (result === null || typeof result !== 'object' || Array.isArray(result))
    throw new Error(`${field} must be a JSON object, not an array or a single value.`)
  return result
}

export function ResourceEditor({
  kind,
  record,
  onClose,
}: {
  kind: 'news' | 'calculator' | 'panels'
  record?: Record<string, unknown>
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [error, setError] = useState('')
  const [active, setActive] = useState(record?.active !== false)
  const [published, setPublished] = useState(record?.published === true)
  const news = kind === 'news'
  const panels = kind === 'panels'
  const entity = news ? 'news item' : panels ? 'panel design' : 'calculation'
  const originalDate = typeof record?.publishedAt === 'string' ? record.publishedAt : ''
  const save = useMutation({
    mutationFn: (data: Record<string, unknown>) => adminApi.saveResource(kind, data, record),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'resources', kind] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] }),
      ])
      toast.success(news ? 'News item saved' : panels ? 'Panel design saved' : 'Calculation saved')
      onClose()
    },
    onError: (failure) => setError(failure.message),
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (save.isPending) return
    setError('')
    const form = new FormData(event.currentTarget)
    const get = (name: string) => String(form.get(name) ?? '').trim()
    try {
      const date = get('publishedDate')
      const payload = panels
        ? { name: get('name'), data: parseObject(get('data'), 'Panel data'), published }
        : news
        ? {
            title: get('title'),
            topic: get('topic'),
            url: get('url'),
            source: get('source'),
            summary: get('summary'),
            active,
            sortOrder: Number(get('sortOrder')),
            publishedAt: date
              ? date === originalDate.slice(0, 10)
                ? originalDate
                : `${date}T00:00:00.000Z`
              : null,
          }
        : {
            kind: get('kind'),
            inputs: parseObject(get('inputs'), 'Inputs'),
            results: parseObject(get('results'), 'Results'),
            sessionId: get('sessionId') || null,
          }
      save.mutate(payload)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Check the record fields.')
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !save.isPending) onClose()
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {record ? 'Edit' : 'Add'} {entity}
          </DialogTitle>
          <DialogDescription>
            {news
              ? 'Active news items appear in the public news feed. Saved changes are shown when the feed next refreshes.'
              : panels
                ? 'Save a panel template. Published designs appear on the website, including all costing inputs, profit and GST. Never include private client details.'
              : 'Save an input/result snapshot. Values are not recalculated, and this does not change website calculator formulas.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit}>
          <FormFields disabled={save.isPending} className="space-y-5">
            {panels ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="resource-panel-name">Design name</Label>
                  <Input id="resource-panel-name" name="name" required maxLength={160}
                    defaultValue={String(record?.name ?? '')} placeholder="Standard wall-mounted distribution panel" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resource-panel-data">Panel inputs (JSON)</Label>
                  <p id="panel-data-help" className="text-xs text-sub">
                    Dimensions H, W, D and thickness t are in mm. Costs are in INR.
                    Edit the starting template; results are calculated when a visitor loads it.
                  </p>
                  <Textarea id="resource-panel-data" name="data" required spellCheck={false}
                    aria-describedby="panel-data-help" className="h-64 max-h-[40dvh] min-h-40 resize-y font-mono text-xs"
                    style={{ fieldSizing: 'fixed' }}
                    defaultValue={JSON.stringify(record?.data ?? DEFAULT_PANEL_DATA, null, 2)} />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="resource-panel-published" checked={published}
                    onCheckedChange={(value) => setPublished(value === true)} />
                  <Label htmlFor="resource-panel-published">Publish on website (design and costing inputs become public)</Label>
                </div>
              </>
            ) : news ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="resource-title">Headline</Label>
                  <Input
                    id="resource-title"
                    name="title"
                    defaultValue={String(record?.title ?? '')}
                    required
                    maxLength={500}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="resource-topic">Topic</Label>
                    <FormSelect
                      id="resource-topic"
                      name="topic"
                      options={[
                        ...new Set([
                          'solar',
                          'wind',
                          'bess',
                          'schemes',
                          'electrical',
                          'lighting',
                          String(record?.topic ?? 'solar'),
                        ]),
                      ]}
                      defaultValue={String(record?.topic ?? 'solar')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resource-source">Source / publisher</Label>
                    <Input
                      id="resource-source"
                      name="source"
                      defaultValue={String(record?.source ?? '')}
                      maxLength={120}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resource-url">Article URL</Label>
                  <Input
                    id="resource-url"
                    name="url"
                    type="url"
                    defaultValue={String(record?.url ?? '')}
                    placeholder="https://example.com/article"
                    required
                    maxLength={2048}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resource-summary">Summary</Label>
                  <Textarea
                    id="resource-summary"
                    name="summary"
                    defaultValue={String(record?.summary ?? '')}
                    maxLength={10000}
                    className="min-h-24"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="resource-published">Publication date (UTC)</Label>
                    <FormDatePicker
                      id="resource-published"
                      name="publishedDate"
                      defaultValue={originalDate.slice(0, 10)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resource-order">Sort order</Label>
                    <Input
                      id="resource-order"
                      name="sortOrder"
                      type="number"
                      min={0}
                      max={100000}
                      step={1}
                      defaultValue={Number(record?.sortOrder ?? 0)}
                      required
                      className="h-12"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="resource-active"
                    checked={active}
                    onCheckedChange={(value) => setActive(value === true)}
                  />
                  <Label htmlFor="resource-active">Active in the news cache</Label>
                </div>
              </>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="resource-kind">Calculator type</Label>
                    <FormSelect
                      id="resource-kind"
                      name="kind"
                      options={['solar', 'wind', 'battery']}
                      defaultValue={String(record?.kind ?? 'solar')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="resource-session">Session ID (optional)</Label>
                    <Input
                      id="resource-session"
                      name="sessionId"
                      defaultValue={String(record?.sessionId ?? '')}
                      maxLength={64}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resource-inputs">Inputs (JSON)</Label>
                  <Textarea
                    id="resource-inputs"
                    name="inputs"
                    defaultValue={JSON.stringify(record?.inputs ?? {}, null, 2)}
                    required
                    spellCheck={false}
                    className="min-h-40 font-mono text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="resource-results">Results (JSON)</Label>
                  <Textarea
                    id="resource-results"
                    name="results"
                    defaultValue={JSON.stringify(record?.results ?? {}, null, 2)}
                    required
                    spellCheck={false}
                    className="min-h-40 font-mono text-xs"
                  />
                </div>
              </>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? <Spinner aria-hidden="true" /> : <Save className="size-4" />}
                {save.isPending ? 'Saving…' : `Save ${entity}`}
              </Button>
            </div>
          </FormFields>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { PanelDesignerConfig } from '@/lib/panelDesignerConfig'
import { adminApi, AdminApiError } from '../api'
import { formatDate } from '../format'

const KEY = 'calculator.panelDesigner.config'

type NumberField = { path: string; label: string; unit?: string; help?: string }

const FORMULA_FIELDS: NumberField[] = [
  { path: 'parameters.steelDensity', label: 'Steel density', unit: 'g/cm³', help: 'Used for every steel sheet part (body, door, plates, gland plate).' },
  { path: 'parameters.busbarDensityAl', label: 'Aluminium busbar current density', unit: 'A/mm²' },
  { path: 'parameters.busbarDensityCu', label: 'Copper busbar current density', unit: 'A/mm²' },
  { path: 'parameters.busbarWeightFactorAl', label: 'Aluminium busbar weight factor' },
  { path: 'parameters.busbarWeightFactorCu', label: 'Copper busbar weight factor' },
  { path: 'parameters.busbarPhases', label: 'Busbar phases / phase split', help: 'Number of phases used for busbar weight and the phase balance split.' },
  { path: 'parameters.wireLengthPerWayM', label: 'Wire length per outgoing way', unit: 'm' },
  { path: 'parameters.floorBaseCost', label: 'Floor base channel cost', unit: '₹' },
  { path: 'parameters.incomerFallbackA', label: 'Incomer fallback rating', unit: 'A', help: 'Used when the design load is above the largest rating in the list.' },
]

const RATE_FIELDS: NumberField[] = [
  { path: 'rates.fabRate', label: 'Fabrication', unit: '₹/kg' },
  { path: 'rates.paintRate', label: 'Powder coating', unit: '₹/m²' },
  { path: 'rates.cncRate', label: 'CNC cutting', unit: '₹/panel' },
  { path: 'rates.busbarRate', label: 'Busbar rate', unit: '₹/kg' },
  { path: 'rates.wiringRate', label: 'Wire (average)', unit: '₹/m' },
  { path: 'rates.controlRate', label: 'Control wiring', unit: '₹/panel' },
  { path: 'rates.accessoriesRate', label: 'Accessories', unit: '₹/panel' },
  { path: 'rates.labourRate', label: 'Labour', unit: '₹/panel' },
  { path: 'rates.testingRate', label: 'Testing', unit: '₹/panel' },
  { path: 'rates.switchgearRate', label: 'Switchgear', unit: '₹/panel' },
  { path: 'rates.switchgearMarginPct', label: 'Switchgear margin', unit: '%' },
  { path: 'rates.profitPct', label: 'Profit (markup)', unit: '%' },
  { path: 'rates.gstPct', label: 'GST', unit: '%' },
]

const NOTE_FIELDS: { key: keyof PanelDesignerConfig['formulaNotes']; label: string }[] = [
  { key: 'sheetArea', label: 'Sheet area' },
  { key: 'steelWeight', label: 'Steel weight' },
  { key: 'busbarWeight', label: 'Busbar weight' },
  { key: 'fabrication', label: 'Fabrication and paint' },
  { key: 'wiring', label: 'Wiring' },
  { key: 'sellingPrice', label: 'Selling price' },
  { key: 'incomer', label: 'Incomer selection' },
]

function getPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], source)
}

export function PanelDesignerValuesPage() {
  const block = useQuery({ queryKey: ['admin', 'cms-block', KEY], queryFn: () => adminApi.cmsBlock(KEY), retry: false })

  if (block.isPending) return <p role="status" className="text-sm text-muted-foreground">Loading Panel Designer values…</p>
  if (block.isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Panel Designer values could not be loaded</AlertTitle>
        <AlertDescription>Check that the formula block is seeded, then reload this page.</AlertDescription>
      </Alert>
    )
  }
  return <PanelDesignerValuesForm key={block.dataUpdatedAt} data={block.data} />
}

function PanelDesignerValuesForm({ data }: { data: Awaited<ReturnType<typeof adminApi.cmsBlock>> }) {
  const queryClient = useQueryClient()
  const base = data.draft as PanelDesignerConfig
  const [numbers, setNumbers] = useState<Record<string, string>>(() =>
    Object.fromEntries([...FORMULA_FIELDS, ...RATE_FIELDS].map((f) => [f.path, String(getPath(base, f.path) ?? '')])),
  )
  const [incomer, setIncomer] = useState(base.incomerRatingsA.join(', '))
  const [notes, setNotes] = useState<Record<string, string>>({ ...base.formulaNotes })
  const [error, setError] = useState('')

  const build = (): PanelDesignerConfig => {
    const bad: string[] = []
    const next = structuredClone(base) as PanelDesignerConfig & Record<string, unknown>
    for (const f of [...FORMULA_FIELDS, ...RATE_FIELDS]) {
      const raw = numbers[f.path]?.trim() ?? ''
      const value = Number(raw)
      if (raw === '' || !Number.isFinite(value) || value < 0) bad.push(f.label)
      else {
        const [group, name] = f.path.split('.') as [keyof PanelDesignerConfig, string]
        ;(next[group] as Record<string, number>)[name] = value
      }
    }
    const ratings = incomer.split(',').map((x) => x.trim()).filter(Boolean).map(Number)
    if (!ratings.length || ratings.some((x) => !Number.isFinite(x) || x <= 0)) bad.push('Incomer ratings (positive numbers, comma separated)')
    else next.incomerRatingsA = ratings
    next.formulaNotes = { ...notes } as PanelDesignerConfig['formulaNotes']
    if (bad.length) throw new AdminApiError(`Check these values: ${bad.join(', ')}.`, 400)
    return next
  }

  const save = useMutation({
    mutationFn: (publish: boolean) => adminApi.saveCmsBlock(KEY, build(), publish),
    onSuccess: (result) => {
      setError('')
      toast.success(result.published ? 'Published. The Panel Designer page uses these values now.' : 'Draft saved. It is not live yet.')
      void queryClient.invalidateQueries({ queryKey: ['admin', 'cms-block', KEY] })
      void queryClient.invalidateQueries({ queryKey: ['admin', 'cms-blocks'] })
    },
    onError: (err) => {
      if (err instanceof AdminApiError) setError(err.message)
      else toast.error('Could not save these values.')
    },
  })

  const discard = () => {
    setNumbers(Object.fromEntries([...FORMULA_FIELDS, ...RATE_FIELDS].map((f) => [f.path, String(getPath(base, f.path) ?? '')])))
    setIncomer(base.incomerRatingsA.join(', '))
    setNotes({ ...base.formulaNotes })
    setError('')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Panel Designer values</h1>
        <p className="text-sm text-muted-foreground">
          The numbers and default rates used on the Panel Designer page. Saving a draft changes nothing on the site. Publishing makes it live.
          {data.published ? ` Live since ${formatDate(data.publishedAt)}.` : ' Not live yet.'}
          {data.updatedBy ? ` Last edited by ${data.updatedBy} on ${formatDate(data.updatedAt)}.` : ''}
        </p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Formula numbers</CardTitle>
          <CardDescription>Constants used by the weight, busbar, wiring and phase calculations.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {FORMULA_FIELDS.map((f) => (
            <NumberInput key={f.path} field={f} value={numbers[f.path] ?? ''} onChange={(v) => setNumbers((n) => ({ ...n, [f.path]: v }))} />
          ))}
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="pd-incomer">Incomer standard ratings (A)</Label>
            <Input id="pd-incomer" value={incomer} onChange={(e) => setIncomer(e.target.value)} />
            <p className="text-xs text-muted-foreground">Comma separated, smallest first. The incomer is the first rating at or above the diversified design load.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Default rates</CardTitle>
          <CardDescription>Starting values for the rate fields on the page. Visitors can still change them.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {RATE_FIELDS.map((f) => (
            <NumberInput key={f.path} field={f} value={numbers[f.path] ?? ''} onChange={(v) => setNumbers((n) => ({ ...n, [f.path]: v }))} />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Formula notes</CardTitle>
          <CardDescription>Plain-language description of each formula, kept with the numbers for reference.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {NOTE_FIELDS.map((f) => (
            <div key={f.key} className="flex flex-col gap-2">
              <Label htmlFor={`pd-note-${f.key}`}>{f.label}</Label>
              <Textarea
                id={`pd-note-${f.key}`}
                value={notes[f.key] ?? ''}
                onChange={(e) => setNotes((n) => ({ ...n, [f.key]: e.target.value }))}
                className="min-h-16"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate(false)}>Save draft</Button>
        <Button disabled={save.isPending} onClick={() => save.mutate(true)}>Publish</Button>
        <Button variant="ghost" disabled={save.isPending} onClick={discard}>Discard changes</Button>
      </div>
    </div>
  )
}

function NumberInput({ field, value, onChange }: { field: NumberField; value: string; onChange: (value: string) => void }) {
  const id = `pd-${field.path.replace(/\./g, '-')}`
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {field.label}
        {field.unit ? <span className="text-muted-foreground"> ({field.unit})</span> : null}
      </Label>
      <Input id={id} type="number" step="any" min={0} value={value} onChange={(e) => onChange(e.target.value)} />
      {field.help ? <p className="text-xs text-muted-foreground">{field.help}</p> : null}
    </div>
  )
}

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { PanelJob } from '@/lib/panelJobs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SubmitCalculation } from '@/components/account/SubmitCalculation'
import { useToolSubmission } from '@/hooks/useToolSubmission'
import { FeederRows } from '@/components/panel-designer/FeederRows'
import { ProUpgrade } from '@/components/panel-designer/ProUpgrade'
import {
  PdField,
  PdOut,
  PdSeg,
  StepCard,
  Warnings,
  pdInputClass,
} from '@/components/panel-designer/controls'
import { CONTACT } from '@/data/navigation'
import type { Lang } from '@/data/panelDesignerText'
import { MAX_JOBS, usePanelJobs } from '@/hooks/usePanelJobs'
import {
  buildSummary,
  calcPanel,
  describeBusbar,
  inr,
  type BusbarMaterial,
  type Feeder,
  type Mount,
  type PanelInput,
  type PanelResult,
} from '@/lib/panelDesigner'
import { cn } from '@/lib/utils'

/* ---------- form state ---------- */

type Fields = {
  name: string
  qty: string
  H: string
  W: string
  D: string
  t: string
  doors: string
  wastage: string
  fabRate: string
  diversity: string
  busbar: string
  wiring: string
  switchgear: string
  accessories: string
  labour: string
  profit: string
  gst: string
}

type PanelState = { fields: Fields; mount: Mount; material: BusbarMaterial; feeders: Feeder[] }

const BLANK: PanelState = {
  fields: {
    name: '',
    qty: '1',
    H: '',
    W: '',
    D: '',
    t: '1.6',
    doors: '1',
    wastage: '1.3',
    fabRate: '',
    diversity: '0.7',
    busbar: '',
    wiring: '',
    switchgear: '',
    accessories: '',
    labour: '',
    profit: '15',
    gst: '18',
  },
  mount: 'wall',
  material: 'al',
  feeders: [],
}

const DEMO: PanelState = {
  fields: {
    name: 'SPDB-1 to 32 (example)',
    qty: '32',
    H: '800',
    W: '600',
    D: '250',
    t: '1.6',
    doors: '1',
    wastage: '1.3',
    fabRate: '180',
    diversity: '0.7',
    busbar: '4500',
    wiring: '2200',
    switchgear: '0',
    accessories: '1500',
    labour: '2500',
    profit: '15',
    gst: '18',
  },
  mount: 'wall',
  material: 'al',
  feeders: [
    { type: 'MCB', poles: 'TPN', rating: 32, qty: 4 },
    { type: 'MCB', poles: 'SP', rating: 16, qty: 6 },
    { type: 'MCCB', poles: 'TPN', rating: 63, qty: 1 },
  ],
}

const n = (v: string) => {
  const parsed = parseFloat(v)
  return isFinite(parsed) ? parsed : 0
}

export function PanelDesignerSection() {
  const [lang, setLang] = useState<Lang>('en')
  const [state, setState] = useState<PanelState>(BLANK)
  const [isDemo, setIsDemo] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  const [savedMsg, setSavedMsg] = useState<React.ReactNode>('')
  const [copied, setCopied] = useState('')

  const { jobs, save, remove } = usePanelJobs<PanelState>()
  const templates = useQuery({
    queryKey: ['panel-jobs', 'published'],
    queryFn: () => api.get<{ items: PanelJob[] }>('/api/panel-jobs'),
    staleTime: 0,
    retry: false,
  })
  const { fields, mount, material, feeders } = state

  const setField = (key: keyof Fields, value: string) =>
    setState((s) => ({ ...s, fields: { ...s.fields, [key]: value } }))

  const input: PanelInput = useMemo(
    () => ({
      name: fields.name,
      qty: n(fields.qty) || 1,
      H: n(fields.H),
      W: n(fields.W),
      D: n(fields.D),
      t: n(fields.t),
      doors: n(fields.doors) || 1,
      mount,
      wastage: n(fields.wastage),
      fabRate: n(fields.fabRate),
      diversity: n(fields.diversity),
      material,
      feeders,
      costs: {
        busbar: n(fields.busbar),
        wiring: n(fields.wiring),
        switchgear: n(fields.switchgear),
        accessories: n(fields.accessories),
        labour: n(fields.labour),
      },
      profitPct: n(fields.profit),
      gstPct: n(fields.gst),
    }),
    [fields, mount, material, feeders],
  )

  const submission = useToolSubmission<PanelResult>('panel', input)
  const emptyResult = useMemo(() => calcPanel({
    name: '', qty: 1, H: 0, W: 0, D: 0, t: 0, doors: 1, mount: 'wall', wastage: 1,
    fabRate: 0, diversity: 1, material: 'al', feeders: [],
    costs: { busbar: 0, wiring: 0, switchgear: 0, accessories: 0, labour: 0 }, profitPct: 0, gstPct: 0,
  }), [])
  const result = submission.result ?? emptyResult
  const summary = submission.result ? buildSummary(input, result) : ''
  const qty = Math.max(1, Math.round(input.qty))

  /* --- getting-started checklist --- */
  const checklist = [
    { k: 'size', label: 'Panel size', done: result.sizeOk },
    { k: 'rate', label: 'Fabrication rate', done: input.fabRate > 0 },
    { k: 'feed', label: 'Feeders', done: !!result.rec },
    { k: 'price', label: 'Price', done: result.hasCost },
    { k: 'save', label: 'First saved job', done: jobs.length > 0 },
  ].map((c) => ({ ...c, done: isDemo && c.k !== 'save' ? false : c.done }))

  const allDone = checklist.every((c) => c.done)

  async function copySummary() {
    let ok = false
    try {
      await navigator.clipboard.writeText(summary)
      ok = true
    } catch {
      ok = false
    }
    setCopied(ok ? 'Copied. Paste it in WhatsApp.' : 'Select the text above and copy it.')
    window.setTimeout(() => setCopied(''), 4000)
  }

  function onSave() {
    if (isDemo) {
      setSavedMsg('The example panel isn’t saved. Tap “New job” to start your own.')
      return
    }
    const name =
      fields.name.trim() ||
      `Panel ${fields.H || '?'}×${fields.W || '?'}×${fields.D || '?'}`

    const res = save(name, state, jobId)
    if (res.full) {
      setSavedMsg(
        <>
          You have {MAX_JOBS} saved jobs. Delete one to save this job, or{' '}
          <a href="#pd-pro" className="font-semibold underline">
            upgrade to Pro
          </a>{' '}
            to see the upcoming subscription.
        </>,
      )
      return
    }
    if (res.id) setJobId(res.id)
    setSavedMsg(res.ok ? 'Saved.' : 'This browser blocked saving. Copy the summary instead.')
    if (res.ok) window.setTimeout(() => setSavedMsg(''), 3000)
  }

  function loadTemplate(job: PanelJob) {
    if ((fields.name || fields.H || fields.W || fields.D || feeders.length) &&
      !window.confirm('Replace the current panel inputs with this template? Save your job first if you want to keep it.')) return
    const d = job.data
    setState({
      fields: {
        name: job.name, qty: String(d.qty), H: String(d.H), W: String(d.W), D: String(d.D),
        t: String(d.t), doors: String(d.doors), wastage: String(d.wastage), fabRate: String(d.fabRate),
        diversity: String(d.diversity), busbar: String(d.costs.busbar), wiring: String(d.costs.wiring),
        switchgear: String(d.costs.switchgear), accessories: String(d.costs.accessories),
        labour: String(d.costs.labour), profit: String(d.profitPct), gst: String(d.gstPct),
      },
      mount: d.mount, material: d.material, feeders: d.feeders.map((feeder) => ({ ...feeder })),
    })
    setJobId(null)
    setIsDemo(false)
    setSavedMsg(`Loaded “${job.name}”. Customise it, then save your own copy in this browser.`)
  }

  return (
    <div id="panel-designer">
      <div className="mx-auto max-w-[900px]">
        <section aria-label="Published panel designs" className="mb-6 rounded-lg border border-line bg-soft p-5">
          <h3 className="font-display text-lg font-semibold text-ink">Start from a Solvix panel design</h3>
          <p className="mt-1 text-sm text-sub">Load a published template, then adjust its dimensions, feeders and costs for your job.</p>
          {templates.isPending ? (
            <p role="status" className="mt-3 text-sm text-sub">Loading panel designs…</p>
          ) : templates.isError ? (
            <p role="status" className="mt-3 text-sm text-sub">
              Published designs are unavailable. You can still design a panel below.{' '}
              <Button variant="link" className="h-auto p-0" onClick={() => void templates.refetch()}>Retry</Button>
            </p>
          ) : templates.data.items.length ? (
            <ul className="mt-4 divide-y divide-line">
              {templates.data.items.map((job) => (
                <li key={job.publicId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-display font-semibold text-ink">{job.name}</p>
                    <p className="text-sm text-sub">{job.data.H} × {job.data.W} × {job.data.D} mm · {job.data.mount === 'wall' ? 'Wall-mounted' : 'Floor-standing'} · {job.data.feeders.length} feeder rows</p>
                  </div>
                  <Button variant="outline" onClick={() => loadTemplate(job)} aria-label={`Load design: ${job.name}`}>Load design</Button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-3 text-sm text-sub">No published designs yet. Start a new panel below.</p>}
        </section>
        {/* toolbar */}
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <ToolButton
            onClick={() => {
              setJobId(null)
              setIsDemo(false)
              setState(BLANK)
              setSavedMsg('')
            }}
          >
            New job
          </ToolButton>
          <ToolButton
            onClick={() => {
              setJobId(null)
              setIsDemo(true)
              setState(DEMO)
              setSavedMsg('')
            }}
          >
            Load example panel
          </ToolButton>

          <span className="flex-1" />

          <div
            className="inline-flex overflow-hidden rounded-full border-[1.5px] border-line bg-white"
            role="group"
            aria-label="Help language"
          >
            {(['en', 'hi'] as const).map((l) => (
              <Button
                variant="outline"
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={cn(
                  'cursor-pointer px-3.5 py-2 font-display text-[13.5px] font-semibold transition-colors',
                  lang === l ? 'bg-ink text-white' : 'text-ink',
                )}
              >
                {l === 'en' ? 'English' : 'Hinglish'}
              </Button>
            ))}
          </div>

          <ToolButton href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent('Hi Solvix, I need help with the Panel Designer.')}`}>
            WhatsApp help
          </ToolButton>
        </div>

        <SubmitCalculation busy={submission.busy} error={submission.error} canRetry={submission.canRetry} onSubmit={() => void submission.submit()} />
        {!submission.result && <p role="status" className="mb-5 text-sm text-sub">Enter your panel inputs below, then submit to see weight, recommendations, price and summary. Editing or saving inputs does not use credits.</p>}

        {/* getting started checklist */}
        {!allDone && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-[#C9D6E8] bg-[#FAFCFF] px-3.5 py-3 text-[13.5px] text-sub">
            <b className="mr-1 font-display text-ink">Getting started</b>
            {checklist.map((c) => (
              <span
                key={c.k}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1',
                  c.done
                    ? 'border-[#BFE5CD] bg-[#EFFAF3] text-[#14532D]'
                    : 'border-line bg-white',
                )}
              >
                <i
                  className={cn(
                    'size-2 rounded-full border-[1.5px]',
                    c.done ? 'border-[#2E9D5B] bg-[#2E9D5B]' : 'border-[#A9B8CD]',
                  )}
                  aria-hidden="true"
                />
                {c.label}
              </span>
            ))}
          </div>
        )}

        {/* name + quantity */}
        <div className="mb-3.5 rounded-xl border border-line bg-white p-[clamp(20px,3vw,30px)]">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <PdField id="pd-name" label="Panel name" topic="name" lang={lang}>
              <Input
                id="pd-name"
                value={fields.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. SPDB-1 to 32"
                className={pdInputClass}
              />
            </PdField>
            <PdField id="pd-qty" label="Order quantity" topic="qty" lang={lang} unit="nos">
              <Input
                id="pd-qty"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={fields.qty}
                onChange={(e) => setField('qty', e.target.value)}
                className={cn(pdInputClass, 'pr-12')}
              />
            </PdField>
          </div>
        </div>

        {/* 1 — size */}
        <StepCard id="pd-step-1" n={1} title="Panel size" demo={isDemo}>
          <div className="grid grid-cols-3 gap-3.5">
            {(['H', 'W', 'D'] as const).map((k) => (
              <PdField
                key={k}
                id={`pd-${k}`}
                label={{ H: 'Height', W: 'Width', D: 'Depth' }[k]}
                topic={k.toLowerCase()}
                lang={lang}
                unit="mm"
              >
                <Input
                  id={`pd-${k}`}
                  type="number"
                  min={0}
                  step={10}
                  inputMode="numeric"
                  placeholder={{ H: '800', W: '600', D: '250' }[k]}
                  value={fields[k]}
                  onChange={(e) => setField(k, e.target.value)}
                  className={cn(pdInputClass, 'pr-10')}
                />
              </PdField>
            ))}
          </div>

          <div className="mt-3.5 grid gap-3.5 sm:grid-cols-3">
            <PdSeg
              label="Mounting"
              topic="mount"
              lang={lang}
              value={mount}
              onChange={(v) => setState((s) => ({ ...s, mount: v }))}
              options={[
                { value: 'wall', label: 'Wall' },
                { value: 'floor', label: 'Floor' },
              ]}
            />
            <PdField id="pd-t" label="Sheet thickness" topic="t" lang={lang} unit="mm">
              <Input
                id="pd-t"
                type="number"
                min={0}
                step={0.1}
                inputMode="decimal"
                value={fields.t}
                onChange={(e) => setField('t', e.target.value)}
                className={cn(pdInputClass, 'pr-10')}
              />
            </PdField>
            <PdField id="pd-doors" label="Doors" topic="doors" lang={lang}>
              <Select value={fields.doors} onValueChange={(value) => setField('doors', value)}>
                <SelectTrigger id="pd-doors" className={pdInputClass}><SelectValue /></SelectTrigger>
                <SelectContent>{['1', '2', '3', '4'].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
            </PdField>
          </div>

          {submission.result && <Warnings list={result.warnings.size} />}
        </StepCard>

        {/* 2 — weight & fabrication */}
        <StepCard id="pd-step-2" n={2} title="Weight & fabrication">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <PdField id="pd-wf" label="Wastage factor" topic="wf" lang={lang} unit="×">
              <Input
                id="pd-wf"
                type="number"
                min={1}
                step={0.05}
                inputMode="decimal"
                value={fields.wastage}
                onChange={(e) => setField('wastage', e.target.value)}
                className={cn(pdInputClass, 'pr-10')}
              />
            </PdField>
            <PdField
              id="pd-fab"
              label="Fabrication rate"
              topic="fab"
              lang={lang}
              unit="₹/kg"
              badge={
                input.fabRate <= 0 ? (
                  <span className="rounded-full bg-destructive px-2 py-0.5 font-display text-[11px] font-semibold tracking-[0.06em] text-white">
                    Enter rate
                  </span>
                ) : null
              }
            >
              <Input
                id="pd-fab"
                type="number"
                min={0}
                step={1}
                inputMode="decimal"
                placeholder="e.g. 180"
                value={fields.fabRate}
                onChange={(e) => setField('fabRate', e.target.value)}
                className={cn(pdInputClass, 'pr-14')}
              />
            </PdField>
          </div>

          {submission.result && <Warnings list={result.warnings.weight} />}

          <table className="mt-4 w-full border-collapse text-[14.5px]">
            <tbody>
              {result.sizeOk ? (
                <>
                  {result.rows.map((r) => (
                    <tr key={r.label}>
                      <td className="border-b border-line py-2">{r.label}</td>
                      <td className="border-b border-line py-2 text-right font-display font-semibold text-ink tabular">
                        {r.kg.toFixed(1)} kg
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="pt-3 font-bold text-ink">Net sheet weight</td>
                    <td className="pt-3 text-right font-display font-bold text-ink tabular">
                      {result.net.toFixed(1)} kg
                    </td>
                  </tr>
                </>
              ) : (
                <tr>
                  <td className="py-2 text-sub">
                    Enter your panel inputs, then submit to see the weight.
                  </td>
                  <td />
                </tr>
              )}
            </tbody>
          </table>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <PdOut
              value={result.sizeOk ? `${result.billed.toFixed(1)} kg` : '—'}
              label="Billed weight per panel"
            />
            <PdOut
              value={
                result.sizeOk && !result.rateMissing
                  ? inr(result.fabCost)
                  : result.sizeOk
                    ? 'Enter rate'
                    : '—'
              }
              label="Fabrication cost per panel"
              highlight
            />
          </div>
        </StepCard>

        {/* 3 — feeders */}
        <StepCard id="pd-step-3" n={3} title="Feeders">
          <FeederRows
            feeders={feeders}
            lang={lang}
            onChange={(next) => setState((s) => ({ ...s, feeders: next }))}
          />

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <PdField id="pd-div" label="Diversity factor" topic="div" lang={lang}>
              <Input
                id="pd-div"
                type="number"
                min={0}
                step={0.05}
                inputMode="decimal"
                value={fields.diversity}
                onChange={(e) => setField('diversity', e.target.value)}
                className={pdInputClass}
              />
            </PdField>
            <PdSeg
              label="Busbar material"
              topic="mat"
              lang={lang}
              value={material}
              onChange={(v) => setState((s) => ({ ...s, material: v }))}
              options={[
                { value: 'al', label: 'Aluminium' },
                { value: 'cu', label: 'Copper' },
              ]}
            />
          </div>

          {submission.result && <Warnings list={result.warnings.feeders} />}

          <div className="mt-4 grid gap-2.5">
            {result.rec ? (
              <>
                <RecCard
                  title={`Incomer: ${result.rec.incomer} A ${result.rec.kind}, ${result.rec.poles}`}
                >
                  Why: connected load {result.rec.connected.toFixed(0)} A per phase × diversity{' '}
                  {input.diversity > 0 ? input.diversity : 1} = {result.rec.demand.toFixed(0)} A;
                  largest outgoing {result.rec.largest.toFixed(0)} A. Next standard rating above
                  both is {result.rec.incomer} A.
                </RecCard>

                {result.rec.bar ? (
                  <RecCard
                    title={`Busbar: ${describeBusbar(result.rec.bar)} ${result.rec.materialName} per phase${
                      result.rec.neutralBar
                        ? `, neutral ${describeBusbar(result.rec.neutralBar)}`
                        : ''
                    }`}
                  >
                    Why: {result.rec.incomer} A ÷ {material === 'al' ? 0.8 : 1.6} A/mm² ={' '}
                    {result.rec.area.toFixed(0)} mm² needed;{' '}
                    {result.rec.bar.runs > 1 ? `${result.rec.bar.runs} runs of ` : ''}
                    {result.rec.bar.w} × {result.rec.bar.t} gives {result.rec.bar.a} mm².
                    {result.rec.neutralBar ? ' Neutral sized at half of phase.' : ''}
                  </RecCard>
                ) : (
                  <RecCard title="Busbar: special design needed">
                    Above {result.rec.incomer} A, get the busbar designed for your enclosure.
                  </RecCard>
                )}
              </>
            ) : (
              <RecCard title="Incomer and busbar" muted>
                {submission.result ? 'Add at least one feeder with a rating and submit again to get a suggested incomer and busbar.' : 'Submit your panel inputs to see the suggested incomer and busbar.'}
              </RecCard>
            )}
          </div>
        </StepCard>

        {/* 4 — price */}
        <StepCard id="pd-step-4" n={4} title="Quick price">
          <div className="grid gap-3.5 sm:grid-cols-3">
            {(
              [
                ['busbar', 'Busbar', 'cbus'],
                ['wiring', 'Wiring', 'cwire'],
                ['switchgear', 'Switchgear', 'csw'],
                ['accessories', 'Accessories', 'cacc'],
                ['labour', 'Labour', 'clab'],
              ] as const
            ).map(([key, label, topic]) => (
              <PdField
                key={key}
                id={`pd-${key}`}
                label={label}
                topic={topic}
                lang={lang}
                unit="₹"
                unitSide="start"
              >
                <Input
                  id={`pd-${key}`}
                  type="number"
                  min={0}
                  step={1}
                  inputMode="decimal"
                  placeholder="0"
                  value={fields[key]}
                  onChange={(e) => setField(key, e.target.value)}
                  className={cn(pdInputClass, 'pl-7')}
                />
              </PdField>
            ))}

            <PdField
              id="pd-fabcost"
              label="Fabrication (from step 2)"
              lang={lang}
              unit="₹"
              unitSide="start"
            >
              <Input
                id="pd-fabcost"
                readOnly
                tabIndex={-1}
                value={result.fabCost ? Math.round(result.fabCost).toLocaleString('en-IN') : '0'}
                className={cn(pdInputClass, 'bg-soft pl-7')}
              />
            </PdField>
          </div>

          <div className="mt-3.5 grid gap-3.5 sm:grid-cols-2">
            <PdField id="pd-profit" label="Profit" topic="profit" lang={lang} unit="%">
              <Input
                id="pd-profit"
                type="number"
                min={0}
                step={1}
                inputMode="decimal"
                value={fields.profit}
                onChange={(e) => setField('profit', e.target.value)}
                className={cn(pdInputClass, 'pr-10')}
              />
            </PdField>
            <PdField id="pd-gst" label="GST" topic="gst" lang={lang} unit="%">
              <Input
                id="pd-gst"
                type="number"
                min={0}
                step={1}
                inputMode="decimal"
                value={fields.gst}
                onChange={(e) => setField('gst', e.target.value)}
                className={cn(pdInputClass, 'pr-10')}
              />
            </PdField>
          </div>

          {submission.result && <Warnings list={result.warnings.price} />}

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <PdOut
              value={result.hasCost ? inr(result.cost) : '—'}
              label="Your cost per panel (internal)"
            />
            <PdOut
              value={result.hasCost ? inr(result.sell) : '—'}
              label="Selling price per panel, before GST"
            />
            <PdOut
              value={result.hasCost ? inr(result.withGst) : '—'}
              label={`Selling price per panel, with ${input.gstPct}% GST`}
              highlight
            />
            <PdOut
              value={result.hasCost ? inr(result.total) : '—'}
              label={`Total for ${qty} panel${qty > 1 ? 's' : ''}, with GST`}
              highlight
            />
          </div>

          {result.hasCost && result.rateMissing && (
            <p className="mt-3 rounded-lg bg-[#FDEDED] px-3 py-2.5 text-[13.5px] text-[#7A1F1F]">
              Fabrication rate is missing in step 2, so this price leaves out fabrication cost.
            </p>
          )}
        </StepCard>

        {/* 5 — summary */}
        {submission.result && <StepCard id="pd-step-5" n={5} title="WhatsApp summary">
          <label htmlFor="pd-summary" className="sr-only">
            Summary to send
          </label>
          <Textarea
            id="pd-summary"
            readOnly
            value={summary}
            className="min-h-[220px] w-full resize-y rounded-lg border-[1.5px] border-line bg-[#FAFCFF] px-3.5 py-3 font-mono text-sm leading-[1.55] text-body"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <ToolButton primary onClick={copySummary}>
              Copy summary
            </ToolButton>
            <ToolButton href={`https://wa.me/?text=${encodeURIComponent(summary)}`}>
              Open in WhatsApp
            </ToolButton>
            <span className="text-[13.5px] text-[#14532D]" aria-live="polite">
              {copied}
            </span>
          </div>
          <p className="mt-2.5 text-[13px] text-sub">
            Your costs and profit never appear in this summary.
          </p>
        </StepCard>}

        {/* 6 — saved jobs */}
        <StepCard id="pd-step-6" n={6} title="Saved jobs">
          <p className="-mt-3 mb-3 text-[15px] text-sub">
            ({jobs.length} of {MAX_JOBS})
          </p>

          <div className="grid gap-2">
            {jobs.length ? (
              jobs.map((j) => (
                <div
                  key={j.id}
                  className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5"
                >
                  <span className="min-w-0 flex-1">
                    <b className="font-display text-ink">{j.name}</b>
                    <small className="block text-[12.5px] text-sub">
                      Saved{' '}
                      {new Date(j.saved).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                      {j.id === jobId ? ' · open now' : ''}
                    </small>
                  </span>
                  <ToolButton
                    small
                    onClick={() => {
                      setJobId(j.id)
                      setIsDemo(false)
                      setState(j.data)
                      setSavedMsg('')
                      document.getElementById('pd-step-1')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    Open
                  </ToolButton>
                  <ToolButton small danger onClick={() => remove(j.id)}>
                    Delete
                  </ToolButton>
                </div>
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-line p-3.5 text-sm text-sub">
                No saved jobs yet. Fill in a panel and tap “Save this job”.
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <ToolButton primary onClick={onSave}>
              Save this job
            </ToolButton>
            <span className="text-[13.5px] text-[#14532D]" aria-live="polite">
              {savedMsg}
            </span>
          </div>
          <p className="mt-2.5 text-[13px] text-sub">
            Jobs are saved in this browser on this device.
          </p>
        </StepCard>

        <ProUpgrade />
      </div>
    </div>
  )
}

/* ---------- local helpers ---------- */

function ToolButton({
  children,
  onClick,
  href,
  primary,
  danger,
  small,
}: {
  children: React.ReactNode
  onClick?: () => void
  href?: string
  primary?: boolean
  danger?: boolean
  small?: boolean
}) {
  const className = cn(
    'inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] font-display font-semibold no-underline transition-colors',
    small ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2.5 text-sm',
    primary
      ? 'border-blue bg-blue text-white hover:bg-blue-dark'
      : 'border-line bg-white text-ink hover:border-ink',
    danger && 'hover:border-destructive hover:text-destructive',
  )

  if (href) {
    return (
      <Button asChild variant="outline" className={className}><a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a></Button>
    )
  }
  return (
    <Button variant="outline" type="button" onClick={onClick} className={className}>
      {children}
    </Button>
  )
}

function RecCard({
  title,
  children,
  muted,
}: {
  title: string
  children: React.ReactNode
  muted?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-lg border border-line border-l-4 px-3.5 py-3',
        muted ? 'border-l-line' : 'border-l-blue',
      )}
    >
      <b className={cn('font-display text-lg font-bold', muted ? 'text-sub' : 'text-ink')}>
        {title}
      </b>
      <p className="mt-1 text-[13.5px] text-sub">{children}</p>
    </div>
  )
}

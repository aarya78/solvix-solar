import { cmsValue, cmsTemplate } from '@/lib/cms'
import { X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HelpTip, pdInputClass } from '@/components/panel-designer/controls'
import type { Lang } from '@/data/panelDesignerText'
import {
  EXAMPLE_FEEDER,
  FEEDER_TYPES,
  POLES,
  type Feeder,
  type FeederType,
  type Poles,
} from '@/lib/panelDesigner'
import { cn } from '@/lib/utils'

type Props = {
  feeders: Feeder[]
  lang: Lang
  onChange: (next: Feeder[]) => void
}

const rowClass =
  'grid items-center gap-2 border-b border-line pb-2.5 sm:border-0 sm:pb-0 ' +
  'grid-cols-[1fr_1fr_40px] sm:grid-cols-[1.1fr_0.9fr_1fr_0.7fr_40px]'

export function FeederRows({ feeders, lang, onChange }: Props) {
  const empty = feeders.length === 0

  const update = (i: number, patch: Partial<Feeder>) => {
    const next = feeders.map((f, j) => (j === i ? { ...f, ...patch } : f))
    // A motor feeder has to be three phase; nudge the poles if it isn't.
    const row = next[i]!
    if (patch.type === 'Motor' && !/TP|FP/.test(row.poles)) row.poles = 'TP'
    onChange(next)
  }

  const remove = (i: number) => onChange(feeders.filter((_, j) => j !== i))

  const add = () => {
    const last = feeders[feeders.length - 1]
    onChange([
      ...feeders,
      last ? { ...last, qty: 1 } : { type: 'MCB', poles: 'TPN', rating: '', qty: 1 },
    ])
  }

  // When there are no feeders yet, show a greyed example row so the shape of
  // the input is obvious before anyone types.
  const rows: Feeder[] = empty ? [EXAMPLE_FEEDER] : feeders

  return (
    <div className="grid gap-2">
      <div
        className={cn(
          rowClass,
          'hidden font-display text-[12.5px] font-semibold tracking-[0.06em] text-sub uppercase sm:grid',
        )}
      >
        <span className="flex items-center gap-1.5">
          {cmsValue("designer.feederRows", "text_Type", "Type ")}<HelpTip topic="ftype" lang={lang} />
        </span>
        <span>{cmsValue("designer.feederRows", "text_Poles", "Poles")}</span>
        <span className="flex items-center gap-1.5">
          {cmsValue("designer.feederRows", "text_Rating", "Rating ")}<HelpTip topic="frate" lang={lang} />
        </span>
        <span>{cmsValue("designer.feederRows", "text_Qty", "Qty")}</span>
        <span />
      </div>

      {rows.map((f, i) => (
        <div
          key={i}
          className={cn(rowClass, empty && 'pointer-events-none opacity-50')}
          aria-hidden={empty}
        >
          <Select disabled={empty} value={f.type} onValueChange={(value) => update(i, { type: value as FeederType })}>
            <SelectTrigger aria-label={cmsTemplate("designer.feederRows", "template_Feeder_0_type", "Feeder {0} type", [i + 1])} className={cn(pdInputClass, 'py-2')}><SelectValue /></SelectTrigger>
            <SelectContent>{FEEDER_TYPES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
          </Select>

          <Select disabled={empty} value={f.poles} onValueChange={(value) => update(i, { poles: value as Poles })}>
            <SelectTrigger aria-label={cmsTemplate("designer.feederRows", "template_Feeder_0_poles", "Feeder {0} poles", [i + 1])} className={cn(pdInputClass, 'py-2')}><SelectValue /></SelectTrigger>
            <SelectContent>{POLES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
          </Select>

          <div className="relative">
            <Input
              disabled={empty}
              aria-label={cmsTemplate("designer.feederRows", "template_Feeder_0_rating", "Feeder {0} rating", [i + 1])}
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={f.rating}
              onChange={(e) =>
                update(i, { rating: e.target.value === '' ? '' : Number(e.target.value) })
              }
              className={cn(pdInputClass, "py-2 pr-10")}
            />
            <em className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-sub not-italic">
              {f.type === 'Motor' ? cmsValue("designer.feederRows", "text_HP", "HP") : 'A'}
            </em>
          </div>

          <Input
            disabled={empty}
            aria-label={cmsTemplate("designer.feederRows", "template_Feeder_0_quantity", "Feeder {0} quantity", [i + 1])}
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            value={f.qty}
            onChange={(e) =>
              update(i, { qty: e.target.value === '' ? '' : Number(e.target.value) })
            }
            className={cn(pdInputClass, 'py-2')}
          />

          <Button
            disabled={empty}
            variant="outline"
            type="button"
            onClick={() => remove(i)}
            aria-label={cmsTemplate("designer.feederRows", "template_Remove_feeder_0", "Remove feeder {0}", [i + 1])}
            className="grid size-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub transition-colors hover:border-destructive hover:text-destructive"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ))}

      {empty && (
        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-sub">
          <span>{cmsValue("designer.feederRows", "text_No_feeders_yet_Example_row", "No feeders yet. Example row shown above.")}</span>
          <Button
            variant="outline"
            type="button"
            onClick={() => onChange([{ ...EXAMPLE_FEEDER }])}
            className="cursor-pointer rounded-full border-[1.5px] border-line bg-white px-4 py-2 font-display text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            {cmsValue("designer.feederRows", "text_Use_this_example", "Use this example")}</Button>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <Button
          variant="outline"
          type="button"
          onClick={add}
          className="cursor-pointer rounded-full border-[1.5px] border-line bg-white px-4 py-2 font-display text-sm font-semibold text-ink transition-colors hover:border-ink"
        >
          {cmsValue("designer.feederRows", "text_Add_feeder", "+ Add feeder")}</Button>
      </div>
    </div>
  )
}

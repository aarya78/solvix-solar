import { cmsValue, cmsTemplate } from '@/lib/cms'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { Lang } from '@/data/panelDesignerText'
import { PANEL_TEXT } from '@/data/panelDesignerText'
import { cn } from '@/lib/utils'

/* ---------- the circled "?" help button ---------- */

export function HelpTip({ topic, lang }: { topic: string; lang: Lang }) {
  const tip = cmsValue("site.panelDesignerText", "panelText", PANEL_TEXT)[lang].tips[topic]
  if (!tip) return null

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          type="button"
          aria-label={cmsTemplate("designer.controls", "template_Help_0", "Help: {0}", [topic])}
          className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-[1.5px] border-[#A9B8CD] bg-white font-display text-[11.5px] leading-none font-bold text-sub transition-colors hover:border-blue hover:text-blue data-[state=open]:border-blue data-[state=open]:text-blue"
        >
          {cmsValue("designer.controls", "text_copy", "?")}</Button>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        className="w-[300px] border-0 bg-ink p-3.5 text-[13.5px] leading-[1.5] text-[#E6EDF7] shadow-[0_14px_34px_rgba(10,27,51,0.28)]"
      >
        <p className="mb-1.5 font-display font-semibold text-white">{tip[0]}</p>
        <p className="mb-1.5">{tip[1]}</p>
        <p className="text-amber-ink">{tip[2]}</p>
      </PopoverContent>
    </Popover>
  )
}

/* ---------- a labelled field with optional unit suffix/prefix ---------- */

export const pdInputClass = 'w-full min-w-0 font-display font-semibold tabular'

/* A select styled by the shared shadcn Select, with the page's option list. */
export function PdSelect({
  id,
  label,
  value,
  onValueChange,
  options,
}: {
  id?: string
  label: string
  value: string
  onValueChange: (value: string) => void
  options: { value: string; label: string }[]
}) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger id={id} aria-label={label} className={pdInputClass}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export function PdField({
  id,
  label,
  topic,
  lang,
  unit,
  unitSide = 'end',
  badge,
  children,
}: {
  id: string
  label: ReactNode
  topic?: string
  lang: Lang
  unit?: string
  unitSide?: 'start' | 'end'
  badge?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
        <label htmlFor={id}>{label}</label>
        {topic && <HelpTip topic={topic} lang={lang} />}
        {badge}
      </span>
      {unit ? (
        <div className="relative">
          {children}
          <em
            className={cn(
              'pointer-events-none absolute top-1/2 -translate-y-1/2 text-[13px] text-sub not-italic',
              unitSide === 'end' ? 'right-3' : 'left-3',
            )}
          >
            {unit}
          </em>
        </div>
      ) : (
        children
      )}
    </div>
  )
}

/* ---------- small two-option segmented control ---------- */

export function PdSeg<T extends string>({
  label,
  topic,
  lang,
  value,
  options,
  onChange,
}: {
  label: string
  topic?: string
  lang: Lang
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  const id = `pdseg-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={id} className="flex items-center gap-1.5 font-display text-sm font-semibold text-ink">
        {label}
        {topic && <HelpTip topic={topic} lang={lang} />}
      </span>
      <div className="flex gap-1.5" role="group" aria-labelledby={id}>
        {options.map((o) => (
          <Button
            variant="outline"
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex-1 cursor-pointer rounded-lg border-[1.5px] p-2.5 font-display text-[14.5px] font-semibold transition-colors',
              value === o.value
                ? 'border-blue bg-[#EAF2FF] text-blue'
                : 'border-line bg-white text-ink hover:border-ink',
            )}
          >
            {o.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

/* ---------- numbered step card ---------- */

export function StepCard({
  id,
  n,
  title,
  demo,
  children,
}: {
  id: string
  n: number
  title: string
  demo?: boolean
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className="mb-3.5 rounded-xl border border-line bg-white p-[clamp(20px,3vw,30px)]"
    >
      <h3 className="mb-4.5 flex items-center gap-3 text-xl font-semibold text-ink">
        <i className="grid size-7.5 shrink-0 place-items-center rounded-full bg-ink text-sm text-white not-italic">
          {n}
        </i>
        {title}
        {demo && (
          <span className="ml-auto rounded-full bg-[#FFF6E0] px-2.5 py-1 text-[11.5px] tracking-[0.14em] text-[#7A4A00]">
            {cmsValue("designer.controls", "text_DEMO", "DEMO")}</span>
        )}
      </h3>
      {children}
    </section>
  )
}

/* ---------- inline warnings ---------- */

export function Warnings({ list }: { list: string[] }) {
  if (!list.length) return null
  return (
    <div className="mt-3 grid gap-1.5">
      {list.map((m) => (
        <p key={m} className="rounded-md bg-[#FFF6E0] px-2.5 py-1.5 text-[13px] text-[#8A4B00]">
          {m}
        </p>
      ))}
    </div>
  )
}

/* ---------- result tiles ---------- */

export function PdOut({
  value,
  label,
  highlight,
  wide,
}: {
  value: ReactNode
  label: string
  highlight?: boolean
  wide?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-lg px-4 py-3.5',
        highlight ? 'bg-[#EAF2FF]' : 'bg-soft',
        wide && 'col-span-full',
      )}
    >
      <b
        className={cn(
          'block font-display text-[clamp(20px,2.4vw,26px)] font-bold tabular',
          highlight ? 'text-blue' : 'text-ink',
        )}
      >
        {value}
      </b>
      <span className="text-[13.5px] text-sub">{label}</span>
    </div>
  )
}

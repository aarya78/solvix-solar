import type { ReactNode } from 'react'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/* ---------- segmented control (the pill button group) ---------- */

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  className?: string
}) {
  const id = `seg-${label.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className={cn('mb-6.5 flex flex-col gap-2.5', className)}>
      <span id={id} className="font-display text-[15px] font-semibold text-ink">
        {label}
      </span>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby={id}>
        {options.map((o) => (
          <Button
            variant="outline"
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              'min-w-[120px] flex-1 cursor-pointer rounded-full border-[1.5px] p-3 font-display text-[15px] font-semibold transition-colors',
              value === o.value
                ? 'border-blue bg-[#EEF4FC] text-blue'
                : 'border-line bg-white text-body hover:border-ink',
            )}
          >
            {o.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

/* ---------- slider with a live readout ---------- */

export function SliderRow({
  id,
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
  hint,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  display: string
  onChange: (v: number) => void
  hint?: string
}) {
  return (
    <div className="mb-6.5 flex flex-col gap-2.5">
      <label htmlFor={id} className="font-display text-[15px] font-semibold text-ink">
        {label}
      </label>
      <div className="flex items-center gap-4">
        <Slider
          id={id}
          value={[value]}
          min={min}
          max={max}
          step={step}
          onValueChange={([v]) => onChange(v ?? min)}
          className="min-w-0 flex-1"
        />
        <output
          htmlFor={id}
          className="min-w-[96px] text-right font-display text-lg font-semibold text-blue tabular"
        >
          {display}
        </output>
      </div>
      {hint && <span className="text-[13px] text-sub">{hint}</span>}
    </div>
  )
}

/* ---------- results panel ---------- */

export function ResultGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2">{children}</div>
}

export function ResultCell({
  value,
  label,
  tone = 'plain',
}: {
  value: ReactNode
  label: string
  tone?: 'plain' | 'highlight' | 'bess'
}) {
  return (
    <div
      className={cn(
        'border-b border-line px-5.5 py-5 odd:border-r',
        tone === 'bess' && 'bg-[#FFF8EA]',
      )}
    >
      <b
        className={cn(
          'block font-display text-[clamp(26px,2.6vw,34px)] font-bold tabular',
          tone === 'highlight' ? 'text-blue' : tone === 'bess' ? 'text-[#8A5200]' : 'text-ink',
        )}
      >
        {value}
      </b>
      <span className="text-sm text-sub">{label}</span>
    </div>
  )
}

/* ---------- plain bordered box used by both columns ---------- */

export function CalcBox({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-lg border border-line bg-white p-8', className)}>{children}</div>
  )
}

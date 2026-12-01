import { useEffect, useState } from 'react'
import { useToolSubmission } from '@/hooks/useToolSubmission'
import { SubmitCalculation } from '@/components/account/SubmitCalculation'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  CalcBox,
  ResultCell,
  ResultGrid,
  Segmented,
  SliderRow,
} from '@/components/calculator/controls'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { CONTACT } from '@/data/navigation'
import { type WindResult, fmtKw, inr, nf, TURBINE_SIZES } from '@/lib/calculators'
import { cn } from '@/lib/utils'

const VERDICT_TONE = {
  lo: 'bg-[#FFF4E5] text-[#7A4A00]',
  mid: 'bg-[#EEF4FC] text-[#0B4C9C]',
  hi: 'bg-[#EFFAF3] text-[#14532D]',
} as const

export function WindPanel() {
  const [propertyType, setPropertyType] = useState<'home' | 'biz'>('home')
  const [mode, setMode] = useState<'bill' | 'size'>('bill')
  const [bill, setBill] = useState(3000)
  const [size, setSize] = useState(3)
  const [speed, setSpeed] = useState(4.5)
  const [tariff, setTariff] = useState(6.5)
  const [includeBess, setIncludeBess] = useState(true)

  const sizes = TURBINE_SIZES[propertyType]

  // Residential and commercial offer different turbine ranges, so reset the
  // selection to a sensible default whenever the property type changes.
  useEffect(() => {
    if (!sizes.includes(size as never)) {
      setSize(sizes[propertyType === 'home' ? 2 : 3]!)
    }
  }, [propertyType, sizes, size])

  const submission = useToolSubmission<WindResult>('wind', { propertyType, mode, bill, size, speed, tariff, includeBess })
  const r = submission.result

  const whatsapp = `${CONTACT.whatsappUrl}?text=${encodeURIComponent(
    `Hi Solvix, I'd like a wind site assessment. ${
      propertyType === 'home' ? 'Residential' : 'Commercial/Industrial'
    }, ${mode === 'bill' ? `monthly bill about ${inr(bill)}` : `turbine ${fmtKw(size)}`}, wind speed about ${speed} m/s. Calculator suggests ${r?.sizeLabel}.`,
  )}`

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <CalcBox>
        <Segmented
          label="Property type"
          value={propertyType}
          onChange={setPropertyType}
          options={[
            { value: 'home', label: 'Residential' },
            { value: 'biz', label: 'Commercial / Industrial' },
          ]}
        />

        <Segmented
          label="Calculate by"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'bill', label: 'Monthly bill' },
            { value: 'size', label: 'Turbine size' },
          ]}
        />

        {mode === 'bill' ? (
          <SliderRow
            id="wind-bill"
            label="Average monthly electricity bill"
            value={bill}
            min={500}
            max={500000}
            step={500}
            display={inr(bill)}
            onChange={setBill}
          />
        ) : (
          <div className="mb-6.5 flex flex-col gap-2.5">
            <label htmlFor="wind-size" className="font-display text-[15px] font-semibold text-ink">
              Turbine size
            </label>
            <Select value={String(size)} onValueChange={(value) => setSize(Number(value))}>
              <SelectTrigger id="wind-size" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{sizes.map((k) => <SelectItem key={k} value={String(k)}>{fmtKw(k)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        <SliderRow
          id="wind-speed"
          label="Average wind speed at hub height"
          value={speed}
          min={3}
          max={9}
          step={0.5}
          display={`${speed} m/s`}
          onChange={setSpeed}
          hint="Most of Chhattisgarh: about 3.5–4.5 m/s at 20 m. Open hilltops and coasts: 6 m/s and above. We measure your site before final design."
        />

        <SliderRow
          id="wind-tariff"
          label="Electricity tariff per unit"
          value={tariff}
          min={3}
          max={12}
          step={0.5}
          display={`₹${tariff}`}
          onChange={setTariff}
        />

        <label className="mb-6.5 flex cursor-pointer items-center gap-2.5 font-semibold">
          <Checkbox
            checked={includeBess}
            onCheckedChange={(v) => setIncludeBess(v === true)}
            aria-label="Include recommended battery storage"
          />
          Include recommended battery storage (BESS)
        </label>

        <SubmitCalculation busy={submission.busy} error={submission.error} canRetry={submission.canRetry} onSubmit={() => void submission.submit()} />
        {r && <Button asChild className="rounded-full px-6 py-6 text-[15px]">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            Book a wind site assessment
          </a>
        </Button>}
      </CalcBox>

      <CalcBox className="p-0">
        {r ? <>
        <ResultGrid>
          <ResultCell value={r.sizeLabel} label={r.sizeCaption} tone="highlight" />
          <ResultCell value={nf(r.unitsPerMonth)} label="Units generated / month" />
          <ResultCell value={inr(r.savePerMonth)} label="Estimated savings / month" />
          <ResultCell value={inr(r.savePerYear)} label="Estimated savings / year" />
          <ResultCell value={r.rotor} label={r.rotorLabel} />
          <ResultCell value={r.capacityFactor} label="Capacity factor at your wind speed" />
          <ResultCell value={r.bessValue} label={r.bessLabel} tone="bess" />
          <ResultCell value={r.solarEquivalent} label="Solar needed for the same units" tone="bess" />
        </ResultGrid>

        <p
          className={cn(
            'mx-5.5 mt-4 rounded-lg px-4 py-3.5 text-[15px] font-medium',
            VERDICT_TONE[r.verdict.tone],
          )}
        >
          {r.verdict.text}
        </p>

        <p className="px-5.5 py-4 text-[13px] text-sub">
          Estimate uses a standard wind-speed distribution and typical small-turbine efficiency,
          with output capped at rated power. Real output depends on height, obstacles and
          turbulence, so we confirm with an on-site wind measurement.
        </p>
        </> : <p className="p-8 text-sub">Choose your inputs, then submit to view your wind estimate. Each submission uses 5 credits.</p>}
      </CalcBox>
    </div>
  )
}

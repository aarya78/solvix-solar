import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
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

  const whatsapp = `${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(
    cmsTemplate("tools.wind", "template_Hi_Solvix_Id_like_a", "Hi Solvix, I'd like a wind site assessment. {0}, {1}, wind speed about {2} m/s. Calculator suggests {3}.", [propertyType === 'home' ? 'Residential' : 'Commercial/Industrial', mode === 'bill' ? `monthly bill about ${inr(bill)}` : `turbine ${fmtKw(size)}`, speed, r?.sizeLabel]),
  )}`

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <CalcBox>
        <Segmented
          label={cmsValue("tools.wind", "label_Property_type", "Property type")}
          value={propertyType}
          onChange={setPropertyType}
          options={[
            { value: 'home', label: cmsValue("tools.wind", "label_Residential", "Residential") },
            { value: 'biz', label: cmsValue("tools.wind", "label_Commercial_Industrial", "Commercial / Industrial") },
          ]}
        />

        <Segmented
          label={cmsValue("tools.wind", "label_Calculate_by", "Calculate by")}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'bill', label: cmsValue("tools.wind", "label_Monthly_bill", "Monthly bill") },
            { value: 'size', label: cmsValue("tools.wind", "label_Turbine_size", "Turbine size") },
          ]}
        />

        {mode === 'bill' ? (
          <SliderRow
            id="wind-bill"
            label={cmsValue("tools.wind", "label_Average_monthly_electricity_bill", "Average monthly electricity bill")}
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
              {cmsValue("tools.wind", "text_Turbine_size", "Turbine size")}</label>
            <Select value={String(size)} onValueChange={(value) => setSize(Number(value))}>
              <SelectTrigger id="wind-size" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{sizes.map((k) => <SelectItem key={k} value={String(k)}>{fmtKw(k)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        )}

        <SliderRow
          id="wind-speed"
          label={cmsValue("tools.wind", "label_Average_wind_speed_at_hub", "Average wind speed at hub height")}
          value={speed}
          min={3}
          max={9}
          step={0.5}
          display={cmsTemplate("tools.wind", "template_0_ms", "{0} m/s", [speed])}
          onChange={setSpeed}
          hint="Most of Chhattisgarh: about 3.5–4.5 m/s at 20 m. Open hilltops and coasts: 6 m/s and above. We measure your site before final design."
        />

        <SliderRow
          id="wind-tariff"
          label={cmsValue("tools.wind", "label_Electricity_tariff_per_unit", "Electricity tariff per unit")}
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
            aria-label={cmsValue("tools.wind", "aria_label_Include_recommended_battery_storage", "Include recommended battery storage")}
          />
          {cmsValue("tools.wind", "text_Include_recommended_battery_storage_BESS", "Include recommended battery storage (BESS)")}</label>

        <SubmitCalculation busy={submission.busy} error={submission.error} canRetry={submission.canRetry} onSubmit={() => void submission.submit()} />
        {r && <Button asChild className="rounded-full px-6 py-6 text-[15px]">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            {cmsValue("tools.wind", "text_Book_a_wind_site_assessment", "Book a wind site assessment")}</a>
        </Button>}
      </CalcBox>

      <CalcBox className="p-0">
        {r ? <>
        <ResultGrid>
          <ResultCell value={r.sizeLabel} label={r.sizeCaption} tone="highlight" />
          <ResultCell value={nf(r.unitsPerMonth)} label={cmsValue("tools.wind", "label_Units_generated_month", "Units generated / month")} />
          <ResultCell value={inr(r.savePerMonth)} label={cmsValue("tools.wind", "label_Estimated_savings_month", "Estimated savings / month")} />
          <ResultCell value={inr(r.savePerYear)} label={cmsValue("tools.wind", "label_Estimated_savings_year", "Estimated savings / year")} />
          <ResultCell value={r.rotor} label={r.rotorLabel} />
          <ResultCell value={r.capacityFactor} label={cmsValue("tools.wind", "label_Capacity_factor_at_your_wind", "Capacity factor at your wind speed")} />
          <ResultCell value={r.bessValue} label={r.bessLabel} tone="bess" />
          <ResultCell value={r.solarEquivalent} label={cmsValue("tools.wind", "label_Solar_needed_for_the_same", "Solar needed for the same units")} tone="bess" />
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
          {cmsValue("tools.wind", "text_Estimate_uses_a_standard_windspeed", "Estimate uses a standard wind-speed distribution and typical small-turbine efficiency, with output capped at rated power. Real output depends on height, obstacles and turbulence, so we confirm with an on-site wind measurement.")}</p>
        </> : <p className="p-8 text-sub">{cmsValue("tools.wind", "text_Choose_your_inputs_then_submit", "Choose your inputs, then submit to view your wind estimate. Each submission uses 5 credits.")}</p>}
      </CalcBox>
    </div>
  )
}

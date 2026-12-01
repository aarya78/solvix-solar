import { useState } from 'react'
import { useToolSubmission } from '@/hooks/useToolSubmission'
import { SubmitCalculation } from '@/components/account/SubmitCalculation'
import { Input } from '@/components/ui/input'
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
import {
  AREA_UNITS,
  type AreaUnit,
  type SolarResult,
  inr,
  nf,
  SUBSIDY,
} from '@/lib/calculators'

export function SolarPanel() {
  const [mode, setMode] = useState<'bill' | 'land'>('bill')
  const [propertyType, setPropertyType] = useState<'home' | 'biz'>('home')
  const [mount, setMount] = useState<'roof' | 'ground'>('ground')
  const [bill, setBill] = useState(3000)
  const [tariff, setTariff] = useState(6.5)
  const [area, setArea] = useState(1)
  const [unit, setUnit] = useState<AreaUnit>('acre')
  const [stateCode, setStateCode] = useState('CG')
  const [includeBess, setIncludeBess] = useState(true)

  const submission = useToolSubmission<SolarResult>('solar', { mode, propertyType, mount, bill, tariff, area, unit, stateCode, includeBess })
  const r = submission.result

  const description =
    mode === 'bill'
      ? `monthly bill about ${inr(bill)}`
      : `${area} ${AREA_UNITS[unit].label} of ${mount === 'roof' ? 'rooftop' : 'open land'}`

  const whatsapp = `${CONTACT.whatsappUrl}?text=${encodeURIComponent(
    `Hi Solvix, I'd like a free site survey. ${
      propertyType === 'home' ? 'Residential' : 'Commercial/Industrial'
    }, ${description}. Calculator suggests ${r?.kwLabel} solar${
      includeBess ? ` with ${r?.bessValue} BESS` : ''
    }.`,
  )}`

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <CalcBox>
        <Segmented
          label="Calculate by"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'bill', label: 'Monthly bill' },
            { value: 'land', label: 'Land / roof area' },
          ]}
        />

        <Segmented
          label="Property type"
          value={propertyType}
          onChange={setPropertyType}
          options={[
            { value: 'home', label: 'Residential' },
            { value: 'biz', label: 'Commercial / Industrial' },
          ]}
        />

        {mode === 'bill' ? (
          <SliderRow
            id="solar-bill"
            label="Average monthly electricity bill"
            value={bill}
            min={500}
            max={500000}
            step={500}
            display={inr(bill)}
            onChange={setBill}
          />
        ) : (
          <>
            <div className="mb-6.5 flex flex-col gap-2.5">
              <label htmlFor="solar-area" className="font-display text-[15px] font-semibold text-ink">
                Available area
              </label>
              <div className="flex items-center gap-4">
                <Input
                  id="solar-area"
                  type="number"
                  min={0}
                  step="any"
                  inputMode="decimal"
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="min-w-0 flex-1 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 font-display text-base font-semibold text-ink focus:border-blue focus:outline-none"
                />
                <Select value={unit} onValueChange={(value) => setUnit(value as AreaUnit)}>
                  <SelectTrigger aria-label="Area unit"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(AREA_UNITS).map(([key, u]) => <SelectItem key={key} value={key}>{u.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <Segmented
              label="Installation"
              value={mount}
              onChange={setMount}
              options={[
                { value: 'roof', label: 'Rooftop' },
                { value: 'ground', label: 'Ground-mounted (open land)' },
              ]}
            />
          </>
        )}

        {propertyType === 'home' && (
          <div className="mb-6.5 flex flex-col gap-2.5">
            <label htmlFor="solar-state" className="font-display text-[15px] font-semibold text-ink">
              State (for state top-up subsidy)
            </label>
            <Select value={stateCode} onValueChange={setStateCode}>
              <SelectTrigger id="solar-state" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{SUBSIDY.states.map((s) => <SelectItem key={s.code} value={s.code}>{s.name}</SelectItem>)}<SelectItem value="OT">Other state (central subsidy only)</SelectItem></SelectContent>
            </Select>
          </div>
        )}

        <SliderRow
          id="solar-tariff"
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
            Book a free site survey
          </a>
        </Button>}
      </CalcBox>

      <CalcBox className="p-0">
        {r ? <>
        <ResultGrid>
          <ResultCell value={r.kwLabel} label="Recommended solar size" tone="highlight" />
          <ResultCell value={nf(r.unitsPerMonth)} label="Units generated / month" />
          <ResultCell value={inr(r.savePerMonth)} label={r.saveLabel} />
          <ResultCell value={inr(r.savePerYear)} label={r.yearLabel} />
          <ResultCell value={r.areaValue} label={r.areaLabel} />
          <ResultCell value={r.subsidyValue} label={r.subsidyLabel} />
          <ResultCell value={r.bessValue} label={r.bessLabel} tone="bess" />
          <ResultCell value={r.backupValue} label={r.backupLabel} tone="bess" />
        </ResultGrid>
        <p className="px-5.5 py-4 text-[13px] text-sub">{r.note}</p>
        </> : <p className="p-8 text-sub">Choose your inputs, then submit to view your solar estimate. Each submission uses 5 credits.</p>}
      </CalcBox>
    </div>
  )
}

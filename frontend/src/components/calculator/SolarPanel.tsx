import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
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
  const [unit, setUnit] = useState<keyof typeof AREA_UNITS>('acre')
  const [stateCode, setStateCode] = useState(cmsValue("tools.solar", "text_CG", "CG"))
  const [includeBess, setIncludeBess] = useState(true)

  const submission = useToolSubmission<SolarResult>('solar', { mode, propertyType, mount, bill, tariff, area, unit, stateCode, includeBess })
  const r = submission.result

  const description =
    mode === 'bill'
      ? cmsTemplate("tools.solar", "template_monthly_bill_about_0", "monthly bill about {0}", [inr(bill)])
      : cmsTemplate("tools.solar", "template_0_1_of_2", "{0} {1} of {2}", [area, AREA_UNITS[unit].label, mount === 'roof' ? 'rooftop' : 'open land'])

  const whatsapp = `${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(
    cmsTemplate("tools.solar", "template_Hi_Solvix_Id_like_a", "Hi Solvix, I'd like a free site survey. {0}, {1}. Calculator suggests {2} solar{3}.", [propertyType === 'home' ? 'Residential' : 'Commercial/Industrial', description, r?.kwLabel, includeBess ? ` with ${r?.bessValue} BESS` : '']),
  )}`

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <CalcBox>
        <Segmented
          label={cmsValue("tools.solar", "label_Calculate_by", "Calculate by")}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'bill', label: cmsValue("tools.solar", "label_Monthly_bill", "Monthly bill") },
            { value: 'land', label: cmsValue("tools.solar", "label_Land_roof_area", "Land / roof area") },
          ]}
        />

        <Segmented
          label={cmsValue("tools.solar", "label_Property_type", "Property type")}
          value={propertyType}
          onChange={setPropertyType}
          options={[
            { value: 'home', label: cmsValue("tools.solar", "label_Residential", "Residential") },
            { value: 'biz', label: cmsValue("tools.solar", "label_Commercial_Industrial", "Commercial / Industrial") },
          ]}
        />

        {mode === 'bill' ? (
          <SliderRow
            id="solar-bill"
            label={cmsValue("tools.solar", "label_Average_monthly_electricity_bill", "Average monthly electricity bill")}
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
                {cmsValue("tools.solar", "text_Available_area", "Available area")}</label>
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
                <Select value={unit} onValueChange={(value) => setUnit(value as keyof typeof AREA_UNITS)}>
                  <SelectTrigger aria-label={cmsValue("tools.solar", "aria_label_Area_unit", "Area unit")}><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(AREA_UNITS).map(([key, u]) => <SelectItem key={key} value={key}>{u.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <Segmented
              label={cmsValue("tools.solar", "label_Installation", "Installation")}
              value={mount}
              onChange={setMount}
              options={[
                { value: 'roof', label: cmsValue("tools.solar", "label_Rooftop", "Rooftop") },
                { value: 'ground', label: cmsValue("tools.solar", "label_Groundmounted_open_land", "Ground-mounted (open land)") },
              ]}
            />
          </>
        )}

        {propertyType === 'home' && (
          <div className="mb-6.5 flex flex-col gap-2.5">
            <label htmlFor="solar-state" className="font-display text-[15px] font-semibold text-ink">
              {cmsValue("tools.solar", "text_State_for_state_topup_subsidy", "State (for state top-up subsidy)")}</label>
            <Select value={stateCode} onValueChange={setStateCode}>
              <SelectTrigger id="solar-state" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{SUBSIDY.states.map((s) => <SelectItem key={s.code} value={s.code}>{s.name}</SelectItem>)}<SelectItem value="OT">{cmsValue("tools.solar", "text_Other_state_central_subsidy_only", "Other state (central subsidy only)")}</SelectItem></SelectContent>
            </Select>
          </div>
        )}

        <SliderRow
          id="solar-tariff"
          label={cmsValue("tools.solar", "label_Electricity_tariff_per_unit", "Electricity tariff per unit")}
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
            aria-label={cmsValue("tools.solar", "aria_label_Include_recommended_battery_storage", "Include recommended battery storage")}
          />
          {cmsValue("tools.solar", "text_Include_recommended_battery_storage_BESS", "Include recommended battery storage (BESS)")}</label>

        <SubmitCalculation busy={submission.busy} error={submission.error} canRetry={submission.canRetry} onSubmit={() => void submission.submit()} />
        {r && <Button asChild className="rounded-full px-6 py-6 text-[15px]">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            {cmsValue("tools.solar", "text_Book_a_free_site_survey", "Book a free site survey")}</a>
        </Button>}
      </CalcBox>

      <CalcBox className="p-0">
        {r ? <>
        <ResultGrid>
          <ResultCell value={r.kwLabel} label={cmsValue("tools.solar", "label_Recommended_solar_size", "Recommended solar size")} tone="highlight" />
          <ResultCell value={nf(r.unitsPerMonth)} label={cmsValue("tools.solar", "label_Units_generated_month", "Units generated / month")} />
          <ResultCell value={inr(r.savePerMonth)} label={r.saveLabel} />
          <ResultCell value={inr(r.savePerYear)} label={r.yearLabel} />
          <ResultCell value={r.areaValue} label={r.areaLabel} />
          <ResultCell value={r.subsidyValue} label={r.subsidyLabel} />
          <ResultCell value={r.bessValue} label={r.bessLabel} tone="bess" />
          <ResultCell value={r.backupValue} label={r.backupLabel} tone="bess" />
        </ResultGrid>
        <p className="px-5.5 py-4 text-[13px] text-sub">{r.note}</p>
        </> : <p className="p-8 text-sub">{cmsValue("tools.solar", "text_Choose_your_inputs_then_submit", "Choose your inputs, then submit to view your solar estimate. Each submission uses 5 credits.")}</p>}
      </CalcBox>
    </div>
  )
}

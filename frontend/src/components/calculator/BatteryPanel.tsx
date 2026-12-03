import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
import { useState } from 'react'
import { useToolSubmission } from '@/hooks/useToolSubmission'
import { SubmitCalculation } from '@/components/account/SubmitCalculation'
import { Input } from '@/components/ui/input'
import {
  CalcBox,
  ResultCell,
  ResultGrid,
  Segmented,
  SliderRow,
} from '@/components/calculator/controls'
import { Button } from '@/components/ui/button'
import { CONTACT } from '@/data/navigation'
import { type BatteryResult, type Chemistry } from '@/lib/calculators'

export function BatteryPanel() {
  const [load, setLoad] = useState(100)
  const [hours, setHours] = useState(8)
  const [loadPct, setLoadPct] = useState(100)
  const [daytimeHours, setDaytimeHours] = useState(8)
  const [source, setSource] = useState<'solar' | 'wind' | 'hybrid'>('solar')
  const [windSpeed, setWindSpeed] = useState(5)
  const [windShare, setWindShare] = useState(30)
  const [chemistry, setChemistry] = useState<Chemistry>('lfp')

  const submission = useToolSubmission<BatteryResult>('battery', { load, hours, loadPct, daytimeHours, source, windSpeed, windShare, chemistry })
  const r = submission.result

  const whatsapp = `${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(
    cmsTemplate("tools.battery", "template_Hi_Solvix_I_need_battery", "Hi Solvix, I need battery backup: {0} kW load for {1} hours ({2}% average load), {3}. Calculator suggests {4} battery, {5} inverter and {6} plant; charging time {7}.", [load, hours, loadPct, chemistry === 'lfp' ? 'lithium' : 'lead-acid', r?.capacity, r?.pcs, r?.plant, r?.chargeTime]),
  )}`

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <CalcBox>
        <div className="mb-6.5 flex flex-col gap-2.5">
          <label htmlFor="bat-load" className="font-display text-[15px] font-semibold text-ink">
            {cmsValue("tools.battery", "text_Load_to_back_up_kW", "Load to back up (kW)")}</label>
          <div className="flex items-center gap-4">
            <Input
              id="bat-load"
              type="number"
              min={0.1}
              step="any"
              inputMode="decimal"
              value={load}
              onChange={(e) => setLoad(Number(e.target.value))}
              className="min-w-0 flex-1 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 font-display text-base font-semibold text-ink focus:border-blue focus:outline-none"
            />
            <span className="font-semibold">{cmsValue("tools.battery", "text_kW", "kW")}</span>
          </div>
        </div>

        <SliderRow
          id="bat-hours"
          label={cmsValue("tools.battery", "label_Backup_needed", "Backup needed")}
          value={hours}
          min={0.5}
          max={24}
          step={0.5}
          display={cmsTemplate("tools.battery", "template_0_hrs", "{0} hrs", [hours])}
          onChange={setHours}
        />

        <SliderRow
          id="bat-pct"
          label={cmsValue("tools.battery", "label_Average_load_during_backup", "Average load during backup")}
          value={loadPct}
          min={30}
          max={100}
          step={5}
          display={`${loadPct}%`}
          onChange={setLoadPct}
          hint="Most sites don't run every machine at full load. 60–80% is typical; use 100% for a fixed load."
        />

        <SliderRow
          id="bat-day"
          label={cmsValue("tools.battery", "label_Hours_the_same_load_also", "Hours the same load also runs in daytime (on the plant)")}
          value={daytimeHours}
          min={0}
          max={12}
          step={1}
          display={cmsTemplate("tools.battery", "template_0_hrs", "{0} hrs", [daytimeHours])}
          onChange={setDaytimeHours}
          hint="Set 0 if the plant should only charge the battery."
        />

        <Segmented
          label={cmsValue("tools.battery", "label_Charge_the_battery_from", "Charge the battery from")}
          value={source}
          onChange={setSource}
          options={[
            { value: 'solar', label: cmsValue("tools.battery", "label_Solar", "Solar") },
            { value: 'wind', label: cmsValue("tools.battery", "label_Wind", "Wind") },
            { value: 'hybrid', label: cmsValue("tools.battery", "label_Solar_Wind", "Solar + Wind") },
          ]}
        />

        {source !== 'solar' && (
          <SliderRow
            id="bat-ws"
            label={cmsValue("tools.battery", "label_Average_wind_speed_at_site", "Average wind speed at site")}
            value={windSpeed}
            min={3}
            max={9}
            step={0.5}
            display={cmsTemplate("tools.battery", "template_0_ms", "{0} m/s", [windSpeed])}
            onChange={setWindSpeed}
          />
        )}

        {source === 'hybrid' && (
          <SliderRow
            id="bat-share"
            label={cmsValue("tools.battery", "label_Share_of_energy_from_wind", "Share of energy from wind")}
            value={windShare}
            min={10}
            max={90}
            step={5}
            display={`${windShare}%`}
            onChange={setWindShare}
            hint="Solar covers the rest. Wind's night and monsoon output means a hybrid needs less of each."
          />
        )}

        <Segmented
          label={cmsValue("tools.battery", "label_Battery_type", "Battery type")}
          value={chemistry}
          onChange={setChemistry}
          options={[
            { value: 'lfp', label: cmsValue("tools.battery", "label_Lithium_LFP", "Lithium (LFP)") },
            { value: 'la', label: cmsValue("tools.battery", "label_Leadacid", "Lead-acid") },
          ]}
        />

        <SubmitCalculation busy={submission.busy} error={submission.error} canRetry={submission.canRetry} onSubmit={() => void submission.submit()} />
        {r && <Button asChild className="rounded-full px-6 py-6 text-[15px]">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            {cmsValue("tools.battery", "text_Get_a_battery_quotation", "Get a battery quotation")}</a>
        </Button>}
      </CalcBox>

      <CalcBox className="p-0">
        {r ? <>
        <ResultGrid>
          <ResultCell value={r.capacity} label={cmsValue("tools.battery", "label_Battery_capacity_to_install", "Battery capacity to install")} tone="highlight" />
          <ResultCell value={r.plant} label={r.plantLabel} tone="highlight" />
          <ResultCell value={r.energyUsed} label={cmsValue("tools.battery", "label_Energy_the_load_uses_in", "Energy the load uses in backup")} />
          <ResultCell value={r.pcs} label={cmsValue("tools.battery", "label_Inverter_PCS_rating", "Inverter / PCS rating")} />
          <ResultCell value={r.ah} label={r.ahLabel} />
          <ResultCell value={r.modules} label={r.modulesLabel} tone="bess" />
          <ResultCell value={r.recharge} label={cmsValue("tools.battery", "label_Capacity_just_to_recharge_the", "Capacity just to recharge the battery")} tone="bess" />
          <ResultCell value={r.area} label={r.areaLabel} />
          <ResultCell value={r.chargeTime} label={r.chargeTimeLabel} tone="highlight" />
          <ResultCell value={r.gridChargeTime} label={r.gridChargeTimeLabel} />
          <ResultCell value={r.cRate} label={cmsValue("tools.battery", "label_Discharge_rate_Crate", "Discharge rate (C-rate)")} />
          <ResultCell value={r.life} label={r.lifeLabel} />
        </ResultGrid>
        <p className="px-5.5 py-4 text-[13px] text-sub">{r.note}</p>
        </> : <p className="p-8 text-sub">{cmsValue("tools.battery", "text_Choose_your_inputs_then_submit", "Choose your inputs, then submit to view your storage estimate. Each submission uses 5 credits.")}</p>}
      </CalcBox>
    </div>
  )
}

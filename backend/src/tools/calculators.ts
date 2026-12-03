import {solarConfig,windConfig,batteryConfig,renderText,behavior,type SolarConfig,type WindConfig,type BatteryConfig} from './config.js'
/**
 * Shared sizing maths for the Solar, Wind and Battery calculators.
 *
 * Ported verbatim from the original site's inline script so the numbers it
 * quotes customers do not change. Kept as pure functions, separate from the
 * React components, so the formulas can be checked on their own.
 */

/* ---------- shared formatting ---------- */

export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`
export const nf = (n: number) => Math.round(n).toLocaleString('en-IN')

/** 0.5 -> "0.5 kW", 1500 -> "1.5 MW" */
export function fmtKw(kw: number): string {
  if (kw >= 1000) {
    return `${(kw / 1000).toFixed(kw >= 10000 ? 1 : 2).replace(/\.?0+$/, '')} MW`
  }
  return `${kw % 1 ? kw.toFixed(1) : kw} kW`
}

export function fmtKwh(k: number): string {
  if (k >= 1000) return `${(k / 1000).toFixed(2).replace(/\.?0+$/, '')} MWh`
  return `${k < 10 ? k.toFixed(1) : nf(k)} kWh`
}

/* ---------- solar ---------- */

/** Square metres per unit of the area selector. */
export const AREA_UNITS = {
  acre: { label: 'Acre', m2: 4046.86 },
  hectare: { label: 'Hectare', m2: 10000 },
  sqft: { label: 'Sq ft', m2: 0.092903 },
  sqm: { label: 'Sq m', m2: 1 },
  dismil: { label: 'Decimal (dismil)', m2: 40.4686 },
} as const
export type AreaUnit = string

/** ~100 sq ft per kW on a rooftop, ~4 acres per MW ground-mounted. */


/** PM Surya Ghar central rates, plus state top-ups. */
export const SUBSIDY = {
  c1: 30000, // per kW for the first 2 kW
  c2: 18000, // for the 3rd kW
  cap: 78000, // central maximum
  states: [
    { code: 'CG', name: 'Chhattisgarh', perKw: 15000, cap: 30000 },
    { code: 'UP', name: 'Uttar Pradesh', perKw: 15000, cap: 30000 },
  ],
} as const

export type SolarInput = {
  mode: string
  propertyType: string
  mount: string
  bill: number
  tariff: number
  area: number
  unit: AreaUnit
  stateCode: string
  includeBess: boolean
}

export type SolarResult = {
  kw: number
  kwLabel: string
  unitsPerMonth: number
  savePerMonth: number
  savePerYear: number
  saveLabel: string
  yearLabel: string
  areaValue: string
  areaLabel: string
  subsidyValue: string
  subsidyLabel: string
  bessValue: string
  bessLabel: string
  backupValue: string
  backupLabel: string
  note: string
}

export function calcSolar(i: SolarInput, c:SolarConfig=solarConfig): SolarResult {
  i={...i,mode:behavior(c.options.mode,i.mode),propertyType:behavior(c.options.propertyType,i.propertyType),mount:behavior(c.options.mount,i.mount)}
  const p=c.parameters
  let kw: number
  let units: number | null = null

  if (i.mode === 'bill') {
    units = i.bill / i.tariff
    // Round up to the next half kW, never below 1 kW.
    kw = Math.max(p.billMinKw, Math.ceil((units / p.generationPerKwMonth) * p.billRoundingFactor) / p.billRoundingFactor)
  } else {
    const m2 = Math.max(0, i.area || 0) * c.areaUnits.find(unit=>unit.value===i.unit)!.m2
    const raw = m2 / (i.mount==='roof'?p.roofM2PerKw:p.groundM2PerKw)
    kw = raw < p.smallArrayLimit ? Math.floor(raw * p.billRoundingFactor) / p.billRoundingFactor : raw < p.mediumArrayLimit ? Math.floor(raw) : Math.floor(raw / p.largeArrayStep) * p.largeArrayStep
  }

  // ~4 units per kW per day, typical for Chhattisgarh.
  const gen = kw * p.generationPerKwMonth
  const save = (units === null ? gen : Math.min(gen, units)) * i.tariff

  /* --- roof area or CO2 avoided --- */
  let areaValue: string
  let areaLabel: string
  if (i.mode === 'bill') {
    areaValue = renderText(c.text.text_0_sq_ft, [nf(kw * p.roofSqftPerKw)])
    areaLabel =
      i.propertyType === 'home' ? c.text.text_Shadowfree_roof_needed : c.text.text_Shadowfree_roof_or_land
  } else {
    areaValue = renderText(c.text.text_0_t, [nf((gen * 12 * p.co2KgPerKwh) / 1000)])
    areaLabel = c.text.text_CO_avoided_year
  }

  /* --- subsidy --- */
  let subsidyValue: string
  let subsidyLabel: string
  if (i.propertyType === 'home' && (i.mode === 'bill' || i.mount === 'roof')) {
    const central = Math.min(
      c.centralCap,
      c.subsidySlabs.reduce((total,slab)=>total+slab.perKw*Math.max(0,Math.min(kw,slab.toKw)-slab.fromKw),0),
    )
    const state = c.states.find((s) => s.code === i.stateCode)
    const top = state ? Math.min(state.cap, state.perKw * Math.floor(kw)) : 0
    subsidyValue = inr(central + top)
    subsidyLabel =
      top && state
        ? renderText(c.text.text_Central_0_1_2, [inr(central), state.name, inr(top)])
        : c.text.text_PM_Surya_Ghar_central
  } else if (i.propertyType === 'home') {
    subsidyValue = c.text.text_PMKUSUM
    subsidyLabel = c.text.text_Check_eligibility_for_farmers
  } else {
    subsidyValue = c.text.text_Tax_benefit
    subsidyLabel = c.text.text_Accelerated_depreciation_for_businesses
  }

  /* --- battery storage --- */
  let bessValue = c.text.bessValue_
  let bessLabel = c.text.bessLabel_Battery_storage_not_included
  let backupValue = c.text.backupValue_
  let backupLabel = c.text.backupLabel_Tick_the_box_to

  if (i.includeBess && kw > 0) {
    if (i.propertyType === 'home') {
      const kwh = Math.max(p.homeBatteryMinimum, Math.round((kw * p.homeBatteryPerKw) / p.homeBatteryStep) * p.homeBatteryStep)
      bessValue = renderText(c.text.text_0_kWh, [kwh])
      bessLabel = c.text.text_Recommended_BESS_lithium_hybrid
      backupValue = renderText(c.text.text_0_hrs, [Math.round(kwh * p.usableBatteryFraction)])
      backupLabel = c.text.text_Backup_at_1_kW
    } else {
      let kwh = (gen / p.daysPerMonth) * p.businessStorageFraction
      kwh = kwh < p.batteryLargeThreshold ? Math.max(p.batteryMinimum, Math.round(kwh / p.batterySmallStep) * p.batterySmallStep) : Math.round(kwh / p.batteryLargeStep) * p.batteryLargeStep
      const power = Math.round(kwh / p.storageHours)
      bessValue = kwh >= 1000 ? renderText(c.text.text_0_MWh, [(kwh / 1000).toFixed(1).replace(/\.0$/, '')]) : renderText(c.text.text_0_kWh, [nf(kwh)])
      bessLabel = c.text.text_Recommended_BESS_30_of
      backupValue = power >= 1000 ? renderText(c.text.text_0_MW, [(power / 1000).toFixed(1)]) : renderText(c.text.text_0_kW, [nf(power)])
      backupLabel = c.text.text_Battery_power_rating_2hour
    }
  }

  const note =
    c.text.note_Estimates_use_4_units +
    (i.propertyType === 'home'
      ? c.text.note_Central_PM_Surya_Ghar
      : c.text.note_Commercial_BESS_is_sized)

  return {
    kw,
    kwLabel: kw > 0 ? fmtKw(kw) : c.text.kwLabel_,
    unitsPerMonth: gen,
    savePerMonth: save,
    savePerYear: save * 12,
    saveLabel:
      i.mode === 'bill' ? c.text.saveLabel_Estimated_savings_month : c.text.saveLabel_Energy_value_month_at,
    yearLabel: i.mode === 'bill' ? c.text.yearLabel_Estimated_savings_year : c.text.yearLabel_Energy_value_year,
    areaValue,
    areaLabel,
    subsidyValue,
    subsidyLabel,
    bessValue,
    bessLabel,
    backupValue,
    backupLabel,
    note,
  }
}

/* ---------- wind ---------- */

export const TURBINE_SIZES = {
  home: [1, 2, 3, 5, 10, 20],
  biz: [10, 20, 30, 50, 100, 250, 500, 1000],
} as const

export type WindInput = {
  propertyType: string
  mode: string
  bill: number
  size: number
  speed: number
  tariff: number
  includeBess: boolean
}

export type WindResult = {
  sizeLabel: string
  sizeCaption: string
  unitsPerMonth: number
  savePerMonth: number
  savePerYear: number
  rotor: string
  rotorLabel: string
  capacityFactor: string
  bessValue: string
  bessLabel: string
  solarEquivalent: string
  verdict: { tone: 'lo' | 'mid' | 'hi'; text: string }
}

export function calcWind(i: WindInput, c:WindConfig=windConfig): WindResult {
  i={...i,mode:behavior(c.options.mode,i.mode),propertyType:behavior(c.options.propertyType,i.propertyType)}
  const p=c.parameters
  // Cube law, capped at a realistic ceiling for small turbines.
  const cf = Math.min(p.capacityFactorCap, p.cubeCoefficient * i.speed ** p.windExponent)
  const perKw = cf * p.hoursPerMonth

  const sizes = [...c.turbineSizes[i.propertyType as 'home'|'biz']].sort((a,b)=>a-b)
  let kw: number
  let need: number | null = null
  let count = 1

  if (i.mode === 'bill') {
    need = i.bill / i.tariff
    const required = need / perKw
    const fit = sizes.find((k) => k >= required)
    if (fit) {
      kw = fit
    } else {
      const top = sizes[sizes.length - 1]!
      count = Math.ceil(required / top)
      kw = top
    }
  } else {
    kw = i.size
  }

  const total = kw * count
  const gen = total * perKw
  const save = (need === null ? gen : Math.min(gen, need)) * i.tariff

  // Swept-area back-calculation at ~285 W/m².
  const diameter = Math.sqrt((4 * ((kw * 1000) / p.rotorWattsPerM2)) / Math.PI)
  const hub = [...c.hubHeights].sort((a,b)=>a.maxKw-b.maxKw).find(row=>kw<=row.maxKw)?.label??c.hubHeights.at(-1)!.label

  const solarKw = gen / p.solarUnitsPerKwMonth
  const solarEquivalent = fmtKw(
    solarKw >= 10 ? Math.round(solarKw) : Math.max(0.5, Math.round(solarKw * 2) / 2),
  )

  let bessValue = c.text.bessValue_
  let bessLabel = c.text.bessLabel_Battery_storage_not_included
  if (i.includeBess) {
    const daily = gen / p.daysPerMonth
    let kwh: number
    if (i.propertyType === 'home') {
      kwh = Math.max(p.homeBatteryMinimum, Math.round((daily * p.homeStorageFraction) / p.homeBatteryStep) * p.homeBatteryStep)
      bessLabel = renderText(c.text.text_Recommended_BESS_0_hrs, [Math.round(kwh * p.usableBatteryFraction)])
    } else {
      kwh = daily * p.businessStorageFraction
      kwh = kwh < p.batteryLargeThreshold ? Math.max(p.batteryMinimum, Math.round(kwh / p.batterySmallStep) * p.batterySmallStep) : Math.round(kwh / p.batteryLargeStep) * p.batteryLargeStep
      bessLabel = renderText(c.text.text_Recommended_BESS_0_kW, [nf(kwh / p.storageHours)])
    }
    bessValue = kwh >= 1000 ? renderText(c.text.text_0_MWh, [(kwh / 1000).toFixed(1).replace(/\.0$/, '')]) : renderText(c.text.text_0_kWh, [nf(kwh)])
  }

  const verdict: WindResult['verdict'] =
    i.speed < p.lowWindThreshold
      ? {
          tone: 'lo',
          text: c.text.text_Lowwind_site_Wind_alone,
        }
      : i.speed < p.goodWindThreshold
        ? {
            tone: 'mid',
            text: c.text.text_Moderate_wind_Wind_works,
          }
        : {
            tone: 'hi',
            text: c.text.text_Good_wind_resource_A,
          }

  return {
    sizeLabel: renderText(c.text.sizeLabel_01, [count > 1 ? renderText(c.text.sizeLabel_0, [count]) : '', fmtKw(kw)]),
    sizeCaption: count > 1 ? c.text.sizeCaption_Recommended_turbines : c.text.sizeCaption_Recommended_turbine_size,
    unitsPerMonth: gen,
    savePerMonth: save,
    savePerYear: save * 12,
    rotor: renderText(c.text.rotor_0_m, [diameter < 10 ? diameter.toFixed(1) : Math.round(diameter)]),
    rotorLabel: renderText(c.text.rotorLabel_Rotor_diameter_tower_0, [hub]),
    capacityFactor: renderText(c.text.capacityFactor_0, [Math.round(cf * 100)]),
    bessValue,
    bessLabel,
    solarEquivalent,
    verdict,
  }
}

/* ---------- battery backup ---------- */


export type Chemistry = string

export type BatteryInput = {
  load: number
  hours: number
  loadPct: number
  daytimeHours: number
  source: string
  windSpeed: number
  windShare: number
  chemistry: Chemistry
}

export type BatteryResult = {
  capacity: string
  plant: string
  plantLabel: string
  energyUsed: string
  pcs: string
  ah: string
  ahLabel: string
  modules: string
  modulesLabel: string
  recharge: string
  area: string
  areaLabel: string
  chargeTime: string
  chargeTimeLabel: string
  gridChargeTime: string
  gridChargeTimeLabel: string
  cRate: string
  life: string
  lifeLabel: string
  note: string
}

/** Round a solar array up to a sensible commercial size. */
const roundSolar = (k: number, c:BatteryConfig) => (k >= c.parameters.solarRoundLimit ? Math.ceil(k / c.parameters.solarLargeStep) * c.parameters.solarLargeStep : Math.max(c.parameters.solarMinimum, Math.ceil(k * c.parameters.solarRoundingFactor) / c.parameters.solarRoundingFactor))

/** Pick turbine count and unit size for a required wind capacity. */
function pickWind(k: number, c:BatteryConfig) {
  if (k <= 0) return { txt: '—', tot: 0, unit: 0, n: 0 }
  const small = [...c.smallTurbines].sort((a,b)=>a-b)
  const one = small.find((x) => x >= k)
  if (one) return { txt: fmtKw(one), tot: one, unit: one, n: 1 }
  const unit = k <= c.parameters.largeWindThreshold ? c.parameters.mediumTurbineKw : c.parameters.largeTurbineKw
  const n = Math.ceil(k / unit)
  return { txt: `${n} × ${fmtKw(unit)}`, tot: n * unit, unit, n }
}

export function calcBattery(i: BatteryInput, c:BatteryConfig=batteryConfig): BatteryResult {
  const chemistry=c.chemistries.find(row=>row.value===i.chemistry)!
  i={...i,source:behavior(c.options.source,i.source),chemistry:chemistry.behavior}
  const p=c.parameters
  const kw = Math.max(0, i.load || 0)
  const pct = i.loadPct / 100
  const L = chemistry

  const use = kw * i.hours * pct
  // Usable depth of discharge, round-trip efficiency, plus 15% ageing margin.
  const cap = (use / (L.dod * L.eff)) * p.ageingMargin
  const pNeed = Math.max(kw * p.loadSurgeFactor, use / L.eff / p.refillSunHours)
  const pcs = pNeed < p.pcsSmallLimit ? Math.max(1, Math.ceil(pNeed)) : Math.ceil(pNeed / p.pcsStep) * p.pcsStep
  const voltage = cap <= p.lowVoltageLimit ? p.lowVoltage : cap <= p.mediumVoltageLimit ? p.mediumVoltage : p.highVoltage

  let modules: string
  let modulesLabel: string
  if (i.chemistry === 'la') {
    const n = Math.ceil(cap / p.leadModuleKwh)
    modules = renderText(c.text.text_0_12_V_200, [nf(n)])
    modulesLabel = c.text.text_Leadacid_batteries_24_kWh
  } else if (cap <= p.smallLithiumLimit) {
    const n = Math.ceil(cap / p.smallLithiumModuleKwh)
    modules = renderText(c.text.text_0_512_kWh, [n])
    modulesLabel = c.text.text_Lithium_modules_48_V
  } else if (cap <= p.mediumLithiumLimit) {
    const n = Math.ceil(cap / p.mediumLithiumModuleKwh)
    modules = renderText(c.text.text_0_215_kWh, [n])
    modulesLabel = renderText(c.text.text_Commercial_BESS_cabinets_0, [fmtKwh(n * p.mediumLithiumModuleKwh)])
  } else {
    const n = Math.ceil(cap / p.largeLithiumModuleKwh)
    modules = renderText(c.text.text_0_5_MWh, [n])
    modulesLabel = c.text.text_Utility_BESS_containers
  }

  const cfw = Math.min(p.capacityFactorCap, p.cubeCoefficient * i.windSpeed ** p.windExponent)
  const windPerKwDay = cfw * 24
  const share = i.windShare / 100

  const eDay = kw * pct * i.daytimeHours
  const eRecharge = use / L.eff
  const eTotal = eDay + eRecharge

  let solarK = 0
  let windK = 0
  if (i.source === 'solar') solarK = eTotal / p.solarUnitsPerKwDay
  else if (i.source === 'wind') windK = eTotal / windPerKwDay
  else {
    solarK = (eTotal * (1 - share)) / p.solarUnitsPerKwDay
    windK = (eTotal * share) / windPerKwDay
  }

  const sP = solarK ? roundSolar(solarK,c) : 0
  const wP = pickWind(windK,c)

  const parts: string[] = []
  if (sP) parts.push(renderText(c.text.text_0p_solar, [fmtKw(sP)]))
  if (wP.tot) parts.push(renderText(c.text.text_0_wind, [wP.txt]))

  const plantLabel =
    i.source === 'solar'
      ? renderText(c.text.plantLabel_Suggested_solar_plant_01p, [i.daytimeHours ? renderText(c.text.plantLabel_0p_daytime_load, [fmtKw(Math.round(eDay / p.solarUnitsPerKwDay))]) : '', fmtKw(Math.round(eRecharge / p.solarUnitsPerKwDay))])
      : i.source === 'wind'
        ? renderText(c.text.plantLabel_Suggested_wind_plant_at, [i.windSpeed, Math.round(cfw * 100)])
        : renderText(c.text.plantLabel_Suggested_hybrid_plant_0, [Math.round((1 - share) * 100), Math.round(
            share * 100,
          )])

  const recharge =
    i.source === 'solar'
      ? renderText(c.text.recharge_0p_solar, [fmtKw(roundSolar(eRecharge / p.solarUnitsPerKwDay,c))])
      : i.source === 'wind'
        ? pickWind(eRecharge / windPerKwDay,c).txt
        : renderText(c.text.recharge_0p_solar_1_wind, [fmtKw(roundSolar((eRecharge * (1 - share)) / p.solarUnitsPerKwDay,c)), pickWind((eRecharge * share) / windPerKwDay,c).txt])

  let area: string
  let areaLabel: string
  if (sP) {
    area = renderText(c.text.text_0_sq_ft, [nf(sP * p.roofSqftPerKw)])
    areaLabel = renderText(c.text.text_Solar_rooftop_space_or, [((sP * p.groundAcresPerMw) / 1000).toFixed(sP >= 250 ? 1 : 2), wP.tot ? c.text.text_plus_wind_turbines : ''])
  } else {
    const d = Math.sqrt((4 * ((wP.unit * 1000) / p.rotorWattsPerM2)) / Math.PI)
    area = renderText(c.text.text_0_m_rotor, [d < 10 ? d.toFixed(1) : Math.round(d)])
    areaLabel = renderText(c.text.text_Each_turbine_tower_01, [wP.unit <= 10 ? c.text.text_1218_m : wP.unit <= 100 ? c.text.text_2030_m : c.text.text_4060_m, wP.n > 1 ? c.text.text_space_turbines_5_rotor : ''])
  }

  /* --- charging time --- */
  const pCap = Math.min(pcs, cap * L.cMax)
  // Average surplus over roughly 6 sun hours.
  const solarAvail = sP ? Math.max(0, sP * p.solarSurplusFactor - (i.daytimeHours ? kw * pct : 0)) : 0
  const windAvail = wP.tot ? Math.max(0, (wP.tot * cfw * 24 - (sP ? 0 : eDay)) / 24) : 0
  const pPlant = solarAvail + windAvail
  const pChg = Math.min(pCap, pPlant)

  const fh = (t: number) =>
    !isFinite(t) || t <= 0 ? c.text.fh_ : t < 1 ? renderText(c.text.fh_0_min, [Math.round(t * 60)]) : renderText(c.text.fh_0_hrs, [t < 10 ? t.toFixed(1) : Math.round(t)])

  const tPlant = pChg > 0 ? eRecharge / pChg : Infinity
  const tGrid = pCap > 0 ? eRecharge / pCap : Infinity

  const limit =
    pChg === pCap
      ? renderText(c.text.limit_limited_by_0, [pCap === pcs ? renderText(c.text.limit_invertercharger_rating_0, [fmtKw(pcs)]) : renderText(c.text.limit_battery_charge_rate_0C, [L.cMax])])
      : renderText(c.text.limit_at_0_average_surplus, [fmtKw(Math.round(pPlant))])

  const srcName = i.source === 'solar' ? c.text.srcName_solar : i.source === 'wind' ? c.text.srcName_wind : c.text.srcName_solar_wind
  let fits = ''
  if (i.source === 'solar' && isFinite(tPlant)) {
    fits = tPlant <= p.sunnyDayHours ? c.text.text_fits_in_one_sunny : c.text.text_needs_more_than_one
  }

  const lowWind = i.source !== 'solar' && i.windSpeed < p.lowWindThreshold

  const note =
    renderText(c.text.note_Formula_0_kW_1, [kw, i.hours, Math.round(pct * 100), fmtKwh(use)]) +
    renderText(c.text.note_Divided_by_0_usable, [L.dod, L.eff, fmtKwh(cap)]) +
    c.text.note_InverterPCS_is_sized_for +
    renderText(c.text.note_Charging_time_0_kWh, [nf(eRecharge), i.chemistry === 'lfp' ? c.text.note_05C : c.text.note_015C]) +
    renderText(c.text.note_Plant_must_supply_0, [nf(eTotal), nf(eDay), nf(eRecharge)]) +
    renderText(c.text.note_Solar_gives_4_units, [windPerKwDay.toFixed(1), i.windSpeed]) +
    (lowWind ? c.text.note_Low_wind_at_this : '')

  return {
    capacity: fmtKwh(cap),
    plant: parts.join(' + ') || c.text.plant_,
    plantLabel,
    energyUsed: fmtKwh(use),
    pcs: fmtKw(pcs),
    ah: renderText(c.text.ah_0_Ah, [nf((cap * 1000) / voltage)]),
    ahLabel: renderText(c.text.ahLabel_Battery_bank_at_0, [voltage]),
    modules,
    modulesLabel,
    recharge,
    area,
    areaLabel,
    chargeTime: fh(tPlant),
    chargeTimeLabel: renderText(c.text.chargeTimeLabel_Charging_time_from_0, [srcName, limit, fits]),
    gridChargeTime: fh(tGrid),
    gridChargeTimeLabel: renderText(c.text.gridChargeTimeLabel_Charging_time_from_grid, [fmtKw(Math.round(pCap))]),
    cRate: renderText(c.text.cRate_0_C, [(cap ? (kw * pct) / cap : 0).toFixed(2)]),
    life: L.life,
    lifeLabel: renderText(c.text.lifeLabel_Expected_battery_life_0, [L.cycles]),
    note,
  }
}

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
export type AreaUnit = keyof typeof AREA_UNITS

/** ~100 sq ft per kW on a rooftop, ~4 acres per MW ground-mounted. */
const PER_KW_M2 = { roof: 9.29, ground: 16.19 } as const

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
  mode: 'bill' | 'land'
  propertyType: 'home' | 'biz'
  mount: 'roof' | 'ground'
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

export function calcSolar(i: SolarInput): SolarResult {
  let kw: number
  let units: number | null = null

  if (i.mode === 'bill') {
    units = i.bill / i.tariff
    // Round up to the next half kW, never below 1 kW.
    kw = Math.max(1, Math.ceil((units / 120) * 2) / 2)
  } else {
    const m2 = Math.max(0, i.area || 0) * AREA_UNITS[i.unit].m2
    const raw = m2 / PER_KW_M2[i.mount]
    kw = raw < 10 ? Math.floor(raw * 2) / 2 : raw < 1000 ? Math.floor(raw) : Math.floor(raw / 10) * 10
  }

  // ~4 units per kW per day, typical for Chhattisgarh.
  const gen = kw * 120
  const save = (units === null ? gen : Math.min(gen, units)) * i.tariff

  /* --- roof area or CO2 avoided --- */
  let areaValue: string
  let areaLabel: string
  if (i.mode === 'bill') {
    areaValue = `~${nf(kw * 100)} sq ft`
    areaLabel =
      i.propertyType === 'home' ? 'Shadow-free roof needed' : 'Shadow-free roof or land needed'
  } else {
    areaValue = `${nf((gen * 12 * 0.71) / 1000)} t`
    areaLabel = 'CO₂ avoided / year'
  }

  /* --- subsidy --- */
  let subsidyValue: string
  let subsidyLabel: string
  if (i.propertyType === 'home' && (i.mode === 'bill' || i.mount === 'roof')) {
    const central = Math.min(
      SUBSIDY.cap,
      SUBSIDY.c1 * Math.min(kw, 2) + SUBSIDY.c2 * Math.max(0, Math.min(kw, 3) - 2),
    )
    const state = SUBSIDY.states.find((s) => s.code === i.stateCode)
    const top = state ? Math.min(state.cap, state.perKw * Math.floor(kw)) : 0
    subsidyValue = inr(central + top)
    subsidyLabel =
      top && state
        ? `Central ${inr(central)} + ${state.name} ${inr(top)}`
        : 'PM Surya Ghar central subsidy'
  } else if (i.propertyType === 'home') {
    subsidyValue = 'PM-KUSUM'
    subsidyLabel = 'Check eligibility for farmers & land owners'
  } else {
    subsidyValue = 'Tax benefit'
    subsidyLabel = 'Accelerated depreciation for businesses'
  }

  /* --- battery storage --- */
  let bessValue = '—'
  let bessLabel = 'Battery storage not included'
  let backupValue = '—'
  let backupLabel = 'Tick the box to size a battery'

  if (i.includeBess && kw > 0) {
    if (i.propertyType === 'home') {
      const kwh = Math.max(2.5, Math.round((kw * 1.67) / 2.5) * 2.5)
      bessValue = `${kwh} kWh`
      bessLabel = 'Recommended BESS (lithium, hybrid inverter)'
      backupValue = `~${Math.round(kwh * 0.9)} hrs`
      backupLabel = 'Backup at 1 kW essential load (fans, lights, fridge)'
    } else {
      let kwh = (gen / 30) * 0.3
      kwh = kwh < 500 ? Math.max(5, Math.round(kwh / 5) * 5) : Math.round(kwh / 50) * 50
      const power = Math.round(kwh / 2)
      bessValue = kwh >= 1000 ? `${(kwh / 1000).toFixed(1).replace(/\.0$/, '')} MWh` : `${nf(kwh)} kWh`
      bessLabel = 'Recommended BESS (~30% of daily solar)'
      backupValue = power >= 1000 ? `${(power / 1000).toFixed(1)} MW` : `${nf(power)} kW`
      backupLabel = 'Battery power rating · 2-hour peak shaving & backup'
    }
  }

  const note =
    'Estimates use ~4 units per kW per day (typical for Chhattisgarh), ~100 sq ft per kW on rooftops and ~4 acres per MW on open land. ' +
    (i.propertyType === 'home'
      ? 'Central PM Surya Ghar: ₹30,000/kW for the first 2 kW, ₹18,000 for the 3rd kW, up to ₹78,000. Chhattisgarh adds ₹15,000 for 1 kW and ₹30,000 for 2 kW and above; Uttar Pradesh adds ₹15,000/kW up to ₹30,000. State amounts change, so we confirm with your DISCOM. Residential BESS assumes ~90% usable battery capacity.'
      : 'Commercial BESS is sized to store about 30% of daily solar generation for evening peak shaving and backup.')

  return {
    kw,
    kwLabel: kw > 0 ? fmtKw(kw) : '—',
    unitsPerMonth: gen,
    savePerMonth: save,
    savePerYear: save * 12,
    saveLabel:
      i.mode === 'bill' ? 'Estimated savings / month' : 'Energy value / month (at your tariff)',
    yearLabel: i.mode === 'bill' ? 'Estimated savings / year' : 'Energy value / year',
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
  propertyType: 'home' | 'biz'
  mode: 'bill' | 'size'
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

export function calcWind(i: WindInput): WindResult {
  // Cube law, capped at a realistic ceiling for small turbines.
  const cf = Math.min(0.33, 0.001 * i.speed ** 3)
  const perKw = cf * 720

  const sizes = TURBINE_SIZES[i.propertyType]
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
  const diameter = Math.sqrt((4 * ((kw * 1000) / 285)) / Math.PI)
  const hub = kw <= 10 ? '12–18 m' : kw <= 100 ? '20–30 m' : '40–60 m'

  const solarKw = gen / 120
  const solarEquivalent = fmtKw(
    solarKw >= 10 ? Math.round(solarKw) : Math.max(0.5, Math.round(solarKw * 2) / 2),
  )

  let bessValue = '—'
  let bessLabel = 'Battery storage not included'
  if (i.includeBess) {
    const daily = gen / 30
    let kwh: number
    if (i.propertyType === 'home') {
      kwh = Math.max(2.5, Math.round((daily * 0.4) / 2.5) * 2.5)
      bessLabel = `Recommended BESS · ~${Math.round(kwh * 0.9)} hrs at 1 kW`
    } else {
      kwh = daily * 0.3
      kwh = kwh < 500 ? Math.max(5, Math.round(kwh / 5) * 5) : Math.round(kwh / 50) * 50
      bessLabel = `Recommended BESS · ${nf(kwh / 2)} kW, 2-hour`
    }
    bessValue = kwh >= 1000 ? `${(kwh / 1000).toFixed(1).replace(/\.0$/, '')} MWh` : `${nf(kwh)} kWh`
  }

  const verdict: WindResult['verdict'] =
    i.speed < 4.5
      ? {
          tone: 'lo',
          text: 'Low-wind site. Wind alone will not pay back well here — a solar–wind hybrid is the better choice, with wind adding night and monsoon generation.',
        }
      : i.speed < 5.5
        ? {
            tone: 'mid',
            text: 'Moderate wind. Wind works best paired with solar and a battery for steadier round-the-clock power.',
          }
        : {
            tone: 'hi',
            text: 'Good wind resource. A standalone wind system is viable; adding solar and storage maximises savings.',
          }

  return {
    sizeLabel: `${count > 1 ? `${count} × ` : ''}${fmtKw(kw)}`,
    sizeCaption: count > 1 ? 'Recommended turbines' : 'Recommended turbine size',
    unitsPerMonth: gen,
    savePerMonth: save,
    savePerYear: save * 12,
    rotor: `~${diameter < 10 ? diameter.toFixed(1) : Math.round(diameter)} m`,
    rotorLabel: `Rotor diameter · tower ${hub}`,
    capacityFactor: `${Math.round(cf * 100)}%`,
    bessValue,
    bessLabel,
    solarEquivalent,
    verdict,
  }
}

/* ---------- battery backup ---------- */

const CHEMISTRY = {
  lfp: { dod: 0.9, eff: 0.9, life: '10–15 yrs', cycles: '~6,000 cycles', cMax: 0.5 },
  la: { dod: 0.5, eff: 0.85, life: '3–5 yrs', cycles: '~1,200 cycles', cMax: 0.15 },
} as const
export type Chemistry = keyof typeof CHEMISTRY

export type BatteryInput = {
  load: number
  hours: number
  loadPct: number
  daytimeHours: number
  source: 'solar' | 'wind' | 'hybrid'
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
const roundSolar = (k: number) => (k >= 10 ? Math.ceil(k / 5) * 5 : Math.max(1, Math.ceil(k * 2) / 2))

/** Pick turbine count and unit size for a required wind capacity. */
function pickWind(k: number) {
  if (k <= 0) return { txt: '—', tot: 0, unit: 0, n: 0 }
  const small = [1, 2, 3, 5, 10, 20]
  const one = small.find((x) => x >= k)
  if (one) return { txt: fmtKw(one), tot: one, unit: one, n: 1 }
  const unit = k <= 1000 ? 100 : 500
  const n = Math.ceil(k / unit)
  return { txt: `${n} × ${fmtKw(unit)}`, tot: n * unit, unit, n }
}

export function calcBattery(i: BatteryInput): BatteryResult {
  const kw = Math.max(0, i.load || 0)
  const pct = i.loadPct / 100
  const L = CHEMISTRY[i.chemistry]

  const use = kw * i.hours * pct
  // Usable depth of discharge, round-trip efficiency, plus 15% ageing margin.
  const cap = (use / (L.dod * L.eff)) * 1.15
  const pNeed = Math.max(kw * 1.25, use / L.eff / 5.5)
  const pcs = pNeed < 20 ? Math.max(1, Math.ceil(pNeed)) : Math.ceil(pNeed / 5) * 5
  const voltage = cap <= 15 ? 48 : cap <= 250 ? 512 : 768

  let modules: string
  let modulesLabel: string
  if (i.chemistry === 'la') {
    const n = Math.ceil(cap / 2.4)
    modules = `${nf(n)} × 12 V 200 Ah`
    modulesLabel = 'Lead-acid batteries (2.4 kWh each)'
  } else if (cap <= 60) {
    const n = Math.ceil(cap / 5.12)
    modules = `${n} × 5.12 kWh`
    modulesLabel = 'Lithium modules (48 V 100 Ah)'
  } else if (cap <= 3000) {
    const n = Math.ceil(cap / 215)
    modules = `${n} × 215 kWh`
    modulesLabel = `Commercial BESS cabinets (${fmtKwh(n * 215)} total)`
  } else {
    const n = Math.ceil(cap / 5000)
    modules = `${n} × 5 MWh`
    modulesLabel = 'Utility BESS containers'
  }

  const cfw = Math.min(0.33, 0.001 * i.windSpeed ** 3)
  const windPerKwDay = cfw * 24
  const share = i.windShare / 100

  const eDay = kw * pct * i.daytimeHours
  const eRecharge = use / L.eff
  const eTotal = eDay + eRecharge

  let solarK = 0
  let windK = 0
  if (i.source === 'solar') solarK = eTotal / 4
  else if (i.source === 'wind') windK = eTotal / windPerKwDay
  else {
    solarK = (eTotal * (1 - share)) / 4
    windK = (eTotal * share) / windPerKwDay
  }

  const sP = solarK ? roundSolar(solarK) : 0
  const wP = pickWind(windK)

  const parts: string[] = []
  if (sP) parts.push(`${fmtKw(sP)}p solar`)
  if (wP.tot) parts.push(`${wP.txt} wind`)

  const plantLabel =
    i.source === 'solar'
      ? `Suggested solar plant · ${
          i.daytimeHours ? `${fmtKw(Math.round(eDay / 4))}p daytime load + ` : ''
        }${fmtKw(Math.round(eRecharge / 4))}p battery charging`
      : i.source === 'wind'
        ? `Suggested wind plant · at ${i.windSpeed} m/s (${Math.round(cfw * 100)}% capacity factor)`
        : `Suggested hybrid plant · ${Math.round((1 - share) * 100)}% solar / ${Math.round(
            share * 100,
          )}% wind energy`

  const recharge =
    i.source === 'solar'
      ? `${fmtKw(roundSolar(eRecharge / 4))}p solar`
      : i.source === 'wind'
        ? pickWind(eRecharge / windPerKwDay).txt
        : `${fmtKw(roundSolar((eRecharge * (1 - share)) / 4))}p solar + ${
            pickWind((eRecharge * share) / windPerKwDay).txt
          } wind`

  let area: string
  let areaLabel: string
  if (sP) {
    area = `${nf(sP * 100)} sq ft`
    areaLabel = `Solar rooftop space · or ~${((sP * 4) / 1000).toFixed(sP >= 250 ? 1 : 2)} acre open land${
      wP.tot ? ' · plus wind turbines' : ''
    }`
  } else {
    const d = Math.sqrt((4 * ((wP.unit * 1000) / 285)) / Math.PI)
    area = `~${d < 10 ? d.toFixed(1) : Math.round(d)} m rotor`
    areaLabel = `Each turbine · tower ${
      wP.unit <= 10 ? '12–18 m' : wP.unit <= 100 ? '20–30 m' : '40–60 m'
    }${wP.n > 1 ? ' · space turbines ~5 rotor widths apart' : ''}`
  }

  /* --- charging time --- */
  const pCap = Math.min(pcs, cap * L.cMax)
  // Average surplus over roughly 6 sun hours.
  const solarAvail = sP ? Math.max(0, sP * 0.67 - (i.daytimeHours ? kw * pct : 0)) : 0
  const windAvail = wP.tot ? Math.max(0, (wP.tot * cfw * 24 - (sP ? 0 : eDay)) / 24) : 0
  const pPlant = solarAvail + windAvail
  const pChg = Math.min(pCap, pPlant)

  const fh = (t: number) =>
    !isFinite(t) || t <= 0 ? '—' : t < 1 ? `${Math.round(t * 60)} min` : `~${t < 10 ? t.toFixed(1) : Math.round(t)} hrs`

  const tPlant = pChg > 0 ? eRecharge / pChg : Infinity
  const tGrid = pCap > 0 ? eRecharge / pCap : Infinity

  const limit =
    pChg === pCap
      ? `limited by ${
          pCap === pcs ? `inverter/charger rating (${fmtKw(pcs)})` : `battery charge rate (${L.cMax}C)`
        }`
      : `at ~${fmtKw(Math.round(pPlant))} average surplus from the plant`

  const srcName = i.source === 'solar' ? 'solar' : i.source === 'wind' ? 'wind' : 'solar + wind'
  let fits = ''
  if (i.source === 'solar' && isFinite(tPlant)) {
    fits = tPlant <= 6.5 ? ' · fits in one sunny day ✓' : ' · needs more than one sunny day — add solar or a bigger charger'
  }

  const lowWind = i.source !== 'solar' && i.windSpeed < 4.5

  const note =
    `Formula: ${kw} kW × ${i.hours} h × ${Math.round(pct * 100)}% load = ${fmtKwh(use)} used. ` +
    `Divided by ${L.dod} usable depth of discharge and ${L.eff} efficiency, plus 15% ageing margin = ${fmtKwh(cap)}. ` +
    `Inverter/PCS is sized for the larger of 1.25 × load (motor starts) and the power needed to refill the battery in ~5.5 sun hours. ` +
    `Charging time = ${nf(eRecharge)} kWh to refill ÷ charging power (the lowest of plant surplus, inverter rating and the battery's safe charge rate of ${
      i.chemistry === 'lfp' ? '0.5C' : '0.15C'
    }). ` +
    `Plant must supply ${nf(eTotal)} kWh a day (${nf(eDay)} kWh daytime load + ${nf(eRecharge)} kWh to refill the battery). ` +
    `Solar gives ~4 units per kWp per day; wind gives ~${windPerKwDay.toFixed(1)} units per kW per day at ${i.windSpeed} m/s.` +
    (lowWind ? ' Low wind at this site: a bigger solar share will cost less.' : '')

  return {
    capacity: fmtKwh(cap),
    plant: parts.join(' + ') || '—',
    plantLabel,
    energyUsed: fmtKwh(use),
    pcs: fmtKw(pcs),
    ah: `${nf((cap * 1000) / voltage)} Ah`,
    ahLabel: `Battery bank at ${voltage} V DC`,
    modules,
    modulesLabel,
    recharge,
    area,
    areaLabel,
    chargeTime: fh(tPlant),
    chargeTimeLabel: `Charging time from ${srcName} · ${limit}${fits}`,
    gridChargeTime: fh(tGrid),
    gridChargeTimeLabel: `Charging time from grid / DG at ${fmtKw(Math.round(pCap))} (0–100%)`,
    cRate: `${(cap ? (kw * pct) / cap : 0).toFixed(2)} C`,
    life: L.life,
    lifeLabel: `Expected battery life · ${L.cycles}`,
    note,
  }
}

import type { PanelDesignerConfig } from '@/lib/panelDesignerConfig'

/* Figures for the Panel Designer page. The formula and method are unchanged; the
   numbers it uses (steel density, busbar densities and factors, wire length per way,
   floor base, incomer ratings) come from the published config. Unit conversions
   (mm to m, 1e6, percent) stay in code. */

export type PdFeeder = { id: number; type: string; poles: '1P' | '2P' | '3P' | '4P'; rating: number; qty: number }
export type PdExtra = { id: number; label: string; amount: number }

export type PdInputs = {
  feeders: PdFeeder[]
  diversity: number
  h: number
  w: number
  d: number
  wastage: number
  tBody: number
  tDoor: number
  tPlate: number
  tGland: number
  busMat: 'al' | 'cu'
  rates: { fab: number; pc: number; cnc: number; bus: number; wire: number; ctl: number; acc: number; lab: number; test: number }
  mounting: 'wall' | 'floor'
  swBy: 'cust' | 'us'
  rSw: number
  swMargin: number
  profit: number
  gst: number
  extras: PdExtra[]
  qty: number
}

export function computeFigures(i: PdInputs, c: PanelDesignerConfig) {
  const P = c.parameters
  const ways = i.feeders.reduce((s, f) => s + f.qty, 0)
  const connected = i.feeders.reduce((s, f) => s + f.rating * f.qty, 0)
  const design = connected * i.diversity
  const incomer = c.incomerRatingsA.find((a) => a >= design) ?? P.incomerFallbackA

  // sheet area → weight → fabrication
  const m2 = ((2 * (i.h * i.d) + 2 * (i.w * i.d) + i.h * i.w) / 1e6) * i.wastage
  const bodyKg = m2 * i.tBody * P.steelDensity
  const doorKg = ((i.h * i.w) / 1e6) * i.tDoor * P.steelDensity
  const plateKg = ((i.h * i.w) / 1e6) * i.tPlate * P.steelDensity
  const glandKg = ((i.w * i.d) / 1e6) * i.tGland * P.steelDensity
  const steelKg = bodyKg + doorKg + plateKg + glandKg

  const busDensity = i.busMat === 'al' ? P.busbarDensityAl : P.busbarDensityCu
  const busKg = (incomer / busDensity / 1000) * (i.w / 1000) * P.busbarPhases * (i.busMat === 'al' ? P.busbarWeightFactorAl : P.busbarWeightFactorCu)

  const fab = steelKg * i.rates.fab
  const paint = m2 * i.rates.pc
  const bus = busKg * i.rates.bus
  const wire = ways * P.wireLengthPerWayM * i.rates.wire
  const base = i.mounting === 'floor' ? P.floorBaseCost : 0
  const switchgear = i.swBy === 'us' ? i.rSw * (1 + i.swMargin / 100) : 0

  const cost = fab + paint + i.rates.cnc + bus + wire + i.rates.ctl + i.rates.acc + i.rates.lab + i.rates.test + base + switchgear
  const sell = cost * (1 + i.profit / 100)
  const sellGst = sell * (1 + i.gst / 100)
  const extrasTotal = i.extras.reduce((s, e) => s + e.amount, 0)
  const orderTotal = (sell * i.qty + extrasTotal) * (1 + i.gst / 100)

  // phase balance across R/Y/B
  const phases = [0, 0, 0]
  i.feeders.forEach((f, idx) => {
    if (f.poles === '1P') {
      for (let k = 0; k < f.qty; k++) phases[(idx + k) % 3] += f.rating
    } else {
      const each = (f.rating * f.qty) / P.busbarPhases
      phases[0] += each
      phases[1] += each
      phases[2] += each
    }
  })

  return { ways, connected, design, incomer, m2, steelKg, busKg, fab, paint, bus, wire, base, switchgear, cost, sell, sellGst, extrasTotal, orderTotal, phases }
}

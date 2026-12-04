import {panelConfig,renderText,behavior,type PanelConfig} from './config.js'
/**
 * Shared Solvix Panel Designer (Basic) engineering and costing maths.
 *
 * Ported verbatim from the original site so quoted weights, incomer ratings,
 * busbar sizes and prices stay identical. Pure functions, no DOM.
 */

export type Mount = string
export type BusbarMaterial = string
export type FeederType = string
export type Poles = string

export const POLES: Poles[] = ['SP', 'DP', 'TP', 'TPN', 'FP']
export const FEEDER_TYPES: FeederType[] = ['MCB', 'MCCB', 'Motor']

export type Feeder = {
  type: FeederType
  poles: Poles
  rating: number | ''
  qty: number | ''
}

export const EXAMPLE_FEEDER: Feeder = { type: 'MCB', poles: 'TPN', rating: 32, qty: 4 }

/** Standard breaker ratings, in amps. */

/** Stock busbar sections as [width, thickness] in mm. */

/** Current density in A/mm². */
export const DENSITY: Record<BusbarMaterial, number> = { al: 0.8, cu: 1.6 }

export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

const threePhase = (p: Poles) => p === 'TP' || p === 'TPN' || p === 'FP'

/* ---------- sheet weight ---------- */

export type WeightRow = { label: string; kg: number }

/**
 * Developed sheet weight of the enclosure, in kg, at 7.85 g/cm³ for CRCA.
 * `f` is the 25 mm flange added to every folded edge.
 */
export function sheetWeight(
  H: number,
  W: number,
  D: number,
  t: number,
  doors: number,
  mount: Mount,
  c:PanelConfig=panelConfig,
  density=c.enclosureMaterials[0]!.density,
): WeightRow[] {
  mount=behavior(c.mounts,mount)
  const p=c.parameters
  const f = p.flangeMm
  const kg = (areaMm2: number) => (areaMm2 / 1e6) * t * density

  const glandW = Math.max(0, W - p.glandWidthClearanceMm)
  const glandD = Math.max(0, D - p.glandDepthClearanceMm)
  // A floor panel is open top and bottom; a wall panel only at the bottom.
  const glandCount = mount === 'floor' ? 2 : 1
  const cutout = Math.max(0, glandW - p.glandCutoutClearanceMm) * Math.max(0, glandD - p.glandCutoutClearanceMm)

  const rows: WeightRow[] = [
    { label: c.text.label_Body_back, kg: kg((H + 2 * f) * (W + 2 * f)) },
    { label: c.text.label_Body_2_sides, kg: kg(2 * (H + 2 * f) * (D + 2 * f)) },
    {
      label: c.text.label_Body_top_and_bottom,
      kg: kg(2 * (W + 2 * f) * (D + 2 * f) - glandCount * cutout),
    },
    {
      label: renderText(c.text.label_0_door1, [doors, doors > 1 ? c.text.label_s : '']),
      kg: kg(doors * (H + 2 * f) * (W / doors + 2 * f)),
    },
    {
      label: c.text.label_Mounting_plate,
      kg: kg(Math.max(0, H - p.plateClearanceMm + p.plateFlangeMm) * Math.max(0, W - p.plateClearanceMm + p.plateFlangeMm)),
    },
    {
      label: renderText(c.text.label_0_gland_plate1, [glandCount, glandCount > 1 ? c.text.label_s : '']),
      kg: kg(glandCount * glandW * glandD),
    },
  ]

  if (mount === 'floor') {
    rows.push({ label: c.text.label_Base_frame_100_mm, kg: kg(2 * (W + D) * p.baseDevelopedMm) })
  }

  return rows
}

/* ---------- feeders, incomer and busbar ---------- */

type FeederLoad = { eq: number; dev: number; neutral: boolean }

export function feederLoad(f: Feeder,c:PanelConfig=panelConfig): FeederLoad | null {
  f={...f,type:behavior(c.options['feeders.type'],f.type),poles:behavior(c.options['feeders.poles'],f.poles)}
  const rating = Number(f.rating) || 0
  const qty = Math.max(0, Math.round(Number(f.qty) || 0))
  if (!rating || !qty) return null

  let current: number
  let device: number

  if (f.type === 'Motor') {
    // ~1.4 A per HP on three phase, ~5 A per HP single phase; 125% for starting.
    current = threePhase(f.poles) ? rating * c.parameters.motorThreePhaseAmpsPerHp : rating * c.parameters.motorSinglePhaseAmpsPerHp
    device = current * c.parameters.motorStartFactor
  } else {
    current = rating
    device = rating
  }

  // Single-phase loads spread across the three phases.
  const perPhase = threePhase(f.poles) ? current : current / 3

  return {
    eq: perPhase * qty,
    dev: device,
    neutral: f.poles === 'TPN' || f.poles === 'FP' || !threePhase(f.poles),
  }
}

export type Busbar = { w: number; t: number; runs: number; a: number }

/** Smallest stock section (allowing up to 4 parallel runs) meeting the area. */
export function pickBusbar(area: number, material: BusbarMaterial,c:PanelConfig=panelConfig): Busbar | null {
  let best: Busbar | null = null
  for (const runs of Array.from({length:Math.floor(c.parameters.maxBusbarRuns)},(_,index)=>index+1)) {
    for (const {width:w,thickness:t} of c.busbarMaterials.find(row=>row.value===material)!.sections) {
      const a = w * t * runs
      if (a >= area && (!best || a < best.a - 1e-9 || (a === best.a && runs < best.runs))) {
        best = { w, t, runs, a }
      }
    }
    if (best) break
  }
  return best
}

export type Recommendation = {
  incomer: number
  kind: string
  poles: '3P' | '4P'
  connected: number
  demand: number
  largest: number
  bar: Busbar | null
  neutralBar: Busbar | null
  materialName: string
  area: number
  minDepth: number
}

export function recommend(
  feeders: Feeder[],
  diversity: number,
  material: BusbarMaterial,
  c:PanelConfig=panelConfig,
): Recommendation | null {
  const loads = feeders.map(feeder=>feederLoad(feeder,c)).filter((x): x is FeederLoad => x !== null)
  if (!loads.length) return null

  const connected = loads.reduce((s, x) => s + x.eq, 0)
  const demand = connected * (diversity > 0 ? diversity : 1)
  const largest = Math.max(...loads.map((x) => x.dev))

  // Must clear both the diversified demand and the biggest single outgoing.
  const ratings=[...c.standardRatings].sort((a,b)=>a-b)
  const incomer = ratings.find((s) => s >= demand && s > largest) ?? ratings[ratings.length - 1]!
  const fourPole = loads.some((x) => x.neutral)
  const kind = incomer <= c.parameters.mcbMaxAmps ? c.text.kind_MCB_isolator : incomer <= c.parameters.mccbMaxAmps ? c.text.kind_MCCB : c.text.kind_ACB

  const metal=c.busbarMaterials.find(row=>row.value===material)!
  const area = incomer / metal.currentDensity
  const bar = pickBusbar(area, material,c)
  const neutralBar = fourPole && bar ? pickBusbar(area / 2, material,c) : null

  const p=c.parameters
  const minDepth = incomer>p.mccbMaxAmps ? p.acbDepthMm : incomer>p.largeDepthThresholdAmps ? p.largeDepthMm : incomer>p.mcbMaxAmps ? p.mccbDepthMm : p.smallDepthMm

  return {
    incomer,
    kind,
    poles: fourPole ? '4P' : '3P',
    connected,
    demand,
    largest,
    bar,
    neutralBar,
    materialName: metal.abbreviation,
    area,
    minDepth,
  }
}

export const describeBusbar = (b: Busbar) =>
  `${b.runs > 1 ? `${b.runs} × ` : ''}${b.w} × ${b.t} mm`

/* ---------- full calculation ---------- */

export type PanelInput = {
  name: string
  qty: number
  H: number
  W: number
  D: number
  t: number
  doors: number
  mount: Mount
  wastage: number
  fabRate: number
  diversity: number
  material: BusbarMaterial
  feeders: Feeder[]
  costs: { busbar: number; wiring: number; switchgear: number; accessories: number; labour: number }
  profitPct: number
  gstPct: number
  enclosureMaterial?:string
  finish?:string
  sheetRate?:number
  finishRate?:number
  features?:{id:string;label:string;qty:number;unitCost:number}[]
}

export type PanelResult = {
  sizeOk: boolean
  rateMissing: boolean
  rows: WeightRow[]
  net: number
  billed: number
  fabCost: number
  rec: Recommendation | null
  cost: number
  sell: number
  withGst: number
  total: number
  hasCost: boolean
  warnings: { size: string[]; weight: string[]; feeders: string[]; price: string[] }
  breakdown:{material:number;fabrication:number;finish:number;features:number;components:number;wastageKg:number;profit:number;gst:number;total:number}
}

export function calcPanel(i: PanelInput,c:PanelConfig=panelConfig): PanelResult {
  const p=c.parameters
  const mountBehavior=behavior(c.mounts,i.mount)
  const density=c.enclosureMaterials.find(row=>row.value===i.enclosureMaterial)?.density??c.enclosureMaterials[0]!.density
  const sizeOk = i.H > 0 && i.W > 0 && i.D > 0 && i.t > 0
  const qty = Math.max(1, Math.round(i.qty || 1))

  /* step 1 */
  const sizeWarnings: string[] = []
  if (i.t > 0 && (i.t < p.usualThicknessMin || i.t > p.usualThicknessMax)) {
    sizeWarnings.push(
      renderText(c.text.text_Sheet_thickness_0_mm, [i.t]),
    )
  }
  if (sizeOk && mountBehavior === 'wall' && i.H > p.wallHeightWarningMm) {
    sizeWarnings.push(renderText(c.text.text_A_wall_panel_0, [i.H]))
  }
  if (sizeOk && (i.H < p.smallDimensionWarningMm || i.W < p.smallDimensionWarningMm)) {
    sizeWarnings.push(c.text.text_Height_or_width_below)
  }

  /* step 2 */
  const rows = sizeOk ? sheetWeight(i.H, i.W, i.D, i.t, i.doors, i.mount,c,density) : []
  const net = rows.reduce((s, r) => s + r.kg, 0)

  const weightWarnings: string[] = []
  if (i.wastage > 0 && (i.wastage < p.wastageWarningMin || i.wastage > p.wastageWarningMax)) {
    weightWarnings.push(renderText(c.text.text_Wastage_factor_0_is, [i.wastage]))
  }
  const rateMissing = !(i.fabRate > 0)
  if (rateMissing) {
    weightWarnings.push(c.text.text_Fabrication_rate_not_entered)
  }

  const billed = sizeOk ? net * (i.wastage > 0 ? i.wastage : 1) : 0
  const fabCost = sizeOk && !rateMissing ? billed * i.fabRate : 0

  /* step 3 */
  const feederWarnings: string[] = []
  if (i.diversity > 0 && (i.diversity < p.diversityWarningMin || i.diversity > p.diversityWarningMax)) {
    feederWarnings.push(
      renderText(c.text.text_Diversity_0_is_outside, [i.diversity]),
    )
  }
  const rec = recommend(i.feeders, i.diversity, i.material,c)
  if (rec && sizeOk && i.D < rec.minDepth) {
    feederWarnings.push(
      renderText(c.text.text_Depth_0_mm_may, [i.D, rec.kind, rec.incomer, rec.minDepth]),
    )
  }

  /* step 4 */
  const lineTotal =
    Math.max(0, i.costs.busbar) +
    Math.max(0, i.costs.wiring) +
    Math.max(0, i.costs.switchgear) +
    Math.max(0, i.costs.accessories) +
    Math.max(0, i.costs.labour)

  const materialCost=billed*Math.max(0,i.sheetRate??0)
  const finishCost=sizeOk?net/(density*i.t)*Math.max(0,i.finishRate??0):0
  const featureCost=(i.features??[]).reduce((sum,row)=>sum+Math.max(0,row.qty)*Math.max(0,row.unitCost),0)
  const cost = fabCost + lineTotal + materialCost + finishCost + featureCost
  const profit = Math.max(0, i.profitPct || 0)
  const gst = Math.max(0, i.gstPct || 0)
  const sell = cost * (1 + profit / 100)
  const withGst = sell * (1 + gst / 100)
  const total = withGst * qty

  const priceWarnings: string[] = []
  if (profit > p.profitWarningPct) {
    priceWarnings.push(renderText(c.text.text_Profit_0_is_above, [profit]))
  }
  if (gst && !c.gstSlabs.includes(gst)) {
    priceWarnings.push(renderText(c.text.text_GST_0_is_not, [gst]))
  }

  return {
    sizeOk,
    rateMissing,
    rows,
    net,
    billed,
    fabCost,
    rec,
    cost,
    sell,
    withGst,
    total,
    breakdown:{material:materialCost,fabrication:fabCost,finish:finishCost,features:featureCost,components:lineTotal,wastageKg:billed-net,profit:sell-cost,gst:withGst-sell,total},
    hasCost: cost > 0,
    warnings: {
      size: sizeWarnings,
      weight: weightWarnings,
      feeders: feederWarnings,
      price: priceWarnings,
    },
  }
}

/* ---------- WhatsApp summary ---------- */

/** Customer-facing summary. Costs and profit are deliberately left out. */
export function buildSummary(i: PanelInput, r: PanelResult,c:PanelConfig=panelConfig): string {
  const qty = Math.max(1, Math.round(i.qty || 1))
  const name = i.name.trim() || c.text.name_LT_panel
  const L: string[] = [renderText(c.text.L_01, [name, qty > 1 ? renderText(c.text.L_0_nos, [qty]) : ''])]

  if (r.sizeOk) {
    L.push(
      renderText(c.text.text_Size_0_H_1, [i.H, i.W, i.D, i.mount === 'floor' ? c.text.text_floor : c.text.text_wall]),
      renderText(c.text.text_Sheet_0_mm_CRCA, [i.t, i.doors, i.doors > 1 ? c.text.text_s : '']),
      renderText(c.text.text_Approx_sheet_weight_0, [r.billed.toFixed(0)]),
    )
  }

  const listed = i.feeders.filter((f) => Number(f.rating) > 0 && Number(f.qty) > 0)
  if (listed.length) {
    L.push('', c.text.text_Outgoing_feeders)
    for (const f of listed) {
      L.push(renderText(c.text.text_0_1_23_4, [f.type, f.poles, f.rating, f.type === 'Motor' ? c.text.text_HP : c.text.text_A, f.qty]))
    }
  }

  if (r.rec) {
    L.push('', renderText(c.text.text_Incomer_0_A_1, [r.rec.incomer, r.rec.kind, r.rec.poles]))
    if (r.rec.bar) {
      L.push(
        renderText(c.text.text_Busbar_0_1, [describeBusbar(r.rec.bar), r.rec.materialName]) +
          (r.rec.neutralBar
            ? renderText(c.text.text_neutral_0_1_mm, [r.rec.neutralBar.w, r.rec.neutralBar.t])
            : ''),
      )
    }
  }

  if (r.hasCost) {
    L.push('', renderText(c.text.text_Price_per_panel_0, [inr(r.sell), i.gstPct, inr(r.withGst)]))
    if (qty > 1) L.push(renderText(c.text.text_Total_for_0_panels, [qty, inr(r.total)]))
  }

  L.push('', c.text.text_Made_with_Solvix_Panel)
  return L.join('\n')
}

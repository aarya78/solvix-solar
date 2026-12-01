/**
 * Shared Solvix Panel Designer (Basic) engineering and costing maths.
 *
 * Ported verbatim from the original site so quoted weights, incomer ratings,
 * busbar sizes and prices stay identical. Pure functions, no DOM.
 */

export type Mount = 'wall' | 'floor'
export type BusbarMaterial = 'al' | 'cu'
export type FeederType = 'MCB' | 'MCCB' | 'Motor'
export type Poles = 'SP' | 'DP' | 'TP' | 'TPN' | 'FP'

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
const STD = [
  6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630, 800, 1000,
  1250, 1600, 2000, 2500, 3200, 4000,
]

/** Stock busbar sections as [width, thickness] in mm. */
const BARS: Record<BusbarMaterial, [number, number][]> = {
  al: [
    [20, 5], [25, 5], [25, 10], [30, 10], [40, 10],
    [50, 10], [60, 10], [80, 10], [100, 10],
  ],
  cu: [
    [15, 3], [20, 3], [20, 5], [25, 5], [25, 10], [30, 10],
    [40, 10], [50, 10], [60, 10], [80, 10], [100, 10],
  ],
}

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
): WeightRow[] {
  const f = 25
  const kg = (areaMm2: number) => (areaMm2 / 1e6) * t * 7.85

  const glandW = Math.max(0, W - 100)
  const glandD = Math.max(0, D - 60)
  // A floor panel is open top and bottom; a wall panel only at the bottom.
  const glandCount = mount === 'floor' ? 2 : 1
  const cutout = Math.max(0, glandW - 40) * Math.max(0, glandD - 40)

  const rows: WeightRow[] = [
    { label: 'Body: back', kg: kg((H + 2 * f) * (W + 2 * f)) },
    { label: 'Body: 2 sides', kg: kg(2 * (H + 2 * f) * (D + 2 * f)) },
    {
      label: 'Body: top and bottom',
      kg: kg(2 * (W + 2 * f) * (D + 2 * f) - glandCount * cutout),
    },
    {
      label: `${doors} door${doors > 1 ? 's' : ''}`,
      kg: kg(doors * (H + 2 * f) * (W / doors + 2 * f)),
    },
    {
      label: 'Mounting plate',
      kg: kg(Math.max(0, H - 100 + 40) * Math.max(0, W - 100 + 40)),
    },
    {
      label: `${glandCount} gland plate${glandCount > 1 ? 's' : ''}`,
      kg: kg(glandCount * glandW * glandD),
    },
  ]

  if (mount === 'floor') {
    rows.push({ label: 'Base frame (100 mm)', kg: kg(2 * (W + D) * 150) })
  }

  return rows
}

/* ---------- feeders, incomer and busbar ---------- */

type FeederLoad = { eq: number; dev: number; neutral: boolean }

export function feederLoad(f: Feeder): FeederLoad | null {
  const rating = Number(f.rating) || 0
  const qty = Math.max(0, Math.round(Number(f.qty) || 0))
  if (!rating || !qty) return null

  let current: number
  let device: number

  if (f.type === 'Motor') {
    // ~1.4 A per HP on three phase, ~5 A per HP single phase; 125% for starting.
    current = threePhase(f.poles) ? rating * 1.4 : rating * 5
    device = current * 1.25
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
export function pickBusbar(area: number, material: BusbarMaterial): Busbar | null {
  let best: Busbar | null = null
  for (const runs of [1, 2, 3, 4]) {
    for (const [w, t] of BARS[material]) {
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
): Recommendation | null {
  const loads = feeders.map(feederLoad).filter((x): x is FeederLoad => x !== null)
  if (!loads.length) return null

  const connected = loads.reduce((s, x) => s + x.eq, 0)
  const demand = connected * (diversity > 0 ? diversity : 1)
  const largest = Math.max(...loads.map((x) => x.dev))

  // Must clear both the diversified demand and the biggest single outgoing.
  const incomer = STD.find((s) => s >= demand && s > largest) ?? STD[STD.length - 1]!
  const fourPole = loads.some((x) => x.neutral)
  const kind = incomer <= 63 ? 'MCB / isolator' : incomer <= 630 ? 'MCCB' : 'ACB'

  const area = incomer / DENSITY[material]
  const bar = pickBusbar(area, material)
  const neutralBar = fourPole && bar ? pickBusbar(area / 2, material) : null

  const minDepth = kind === 'ACB' ? 400 : incomer > 250 ? 250 : kind === 'MCCB' ? 200 : 150

  return {
    incomer,
    kind,
    poles: fourPole ? '4P' : '3P',
    connected,
    demand,
    largest,
    bar,
    neutralBar,
    materialName: material === 'al' ? 'Al' : 'Cu',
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
}

export function calcPanel(i: PanelInput): PanelResult {
  const sizeOk = i.H > 0 && i.W > 0 && i.D > 0 && i.t > 0
  const qty = Math.max(1, Math.round(i.qty || 1))

  /* step 1 */
  const sizeWarnings: string[] = []
  if (i.t > 0 && (i.t < 0.8 || i.t > 4)) {
    sizeWarnings.push(
      `Sheet thickness ${i.t} mm is outside the usual 0.8–4 mm. Check the value is in mm.`,
    )
  }
  if (sizeOk && i.mount === 'wall' && i.H > 1400) {
    sizeWarnings.push(`A wall panel ${i.H} mm high is unusual. Consider floor mounting.`)
  }
  if (sizeOk && (i.H < 200 || i.W < 200)) {
    sizeWarnings.push('Height or width below 200 mm is very small for a panel. Check the value is in mm.')
  }

  /* step 2 */
  const rows = sizeOk ? sheetWeight(i.H, i.W, i.D, i.t, i.doors, i.mount) : []
  const net = rows.reduce((s, r) => s + r.kg, 0)

  const weightWarnings: string[] = []
  if (i.wastage > 0 && (i.wastage < 1 || i.wastage > 2)) {
    weightWarnings.push(`Wastage factor ${i.wastage} is outside 1.0–2.0. 1.2–1.5 is typical.`)
  }
  const rateMissing = !(i.fabRate > 0)
  if (rateMissing) {
    weightWarnings.push('Fabrication rate not entered. Fabrication cost and price will be understated.')
  }

  const billed = sizeOk ? net * (i.wastage > 0 ? i.wastage : 1) : 0
  const fabCost = sizeOk && !rateMissing ? billed * i.fabRate : 0

  /* step 3 */
  const feederWarnings: string[] = []
  if (i.diversity > 0 && (i.diversity < 0.4 || i.diversity > 1)) {
    feederWarnings.push(
      `Diversity ${i.diversity} is outside 0.4–1.0. 0.6–0.8 is typical for distribution boards.`,
    )
  }
  const rec = recommend(i.feeders, i.diversity, i.material)
  if (rec && sizeOk && i.D < rec.minDepth) {
    feederWarnings.push(
      `Depth ${i.D} mm may be less than the deepest device (${rec.kind} ${rec.incomer} A needs about ${rec.minDepth} mm). Check before cutting sheet.`,
    )
  }

  /* step 4 */
  const lineTotal =
    Math.max(0, i.costs.busbar) +
    Math.max(0, i.costs.wiring) +
    Math.max(0, i.costs.switchgear) +
    Math.max(0, i.costs.accessories) +
    Math.max(0, i.costs.labour)

  const cost = fabCost + lineTotal
  const profit = Math.max(0, i.profitPct || 0)
  const gst = Math.max(0, i.gstPct || 0)
  const sell = cost * (1 + profit / 100)
  const withGst = sell * (1 + gst / 100)
  const total = withGst * qty

  const priceWarnings: string[] = []
  if (profit > 60) {
    priceWarnings.push(`Profit ${profit}% is above 60%. Check you haven't typed the selling price.`)
  }
  if (gst && ![18, 12, 5, 28].includes(gst)) {
    priceWarnings.push(`GST ${gst}% is not a standard slab. Panels are usually 18%.`)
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
export function buildSummary(i: PanelInput, r: PanelResult): string {
  const qty = Math.max(1, Math.round(i.qty || 1))
  const name = i.name.trim() || 'LT panel'
  const L: string[] = [`*${name}*${qty > 1 ? ` × ${qty} nos` : ''}`]

  if (r.sizeOk) {
    L.push(
      `Size: ${i.H} H × ${i.W} W × ${i.D} D mm, ${i.mount === 'floor' ? 'floor' : 'wall'} mounted`,
      `Sheet: ${i.t} mm CRCA, ${i.doors} door${i.doors > 1 ? 's' : ''}`,
      `Approx. sheet weight: ${r.billed.toFixed(0)} kg per panel`,
    )
  }

  const listed = i.feeders.filter((f) => Number(f.rating) > 0 && Number(f.qty) > 0)
  if (listed.length) {
    L.push('', 'Outgoing feeders:')
    for (const f of listed) {
      L.push(`• ${f.type} ${f.poles} ${f.rating}${f.type === 'Motor' ? ' HP' : ' A'} × ${f.qty}`)
    }
  }

  if (r.rec) {
    L.push('', `Incomer: ${r.rec.incomer} A ${r.rec.kind}, ${r.rec.poles}`)
    if (r.rec.bar) {
      L.push(
        `Busbar: ${describeBusbar(r.rec.bar)} ${r.rec.materialName}` +
          (r.rec.neutralBar
            ? ` (neutral ${r.rec.neutralBar.w} × ${r.rec.neutralBar.t} mm)`
            : ''),
      )
    }
  }

  if (r.hasCost) {
    L.push('', `Price per panel: ${inr(r.sell)} + GST ${i.gstPct}% = ${inr(r.withGst)}`)
    if (qty > 1) L.push(`Total for ${qty} panels: ${inr(r.total)} (incl. GST)`)
  }

  L.push('', '_Made with Solvix Panel Designer · solvixgroup.in_')
  return L.join('\n')
}

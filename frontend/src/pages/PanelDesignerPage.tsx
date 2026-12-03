import { cmsValue, cmsTemplate } from '@/lib/cms'
import { useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, X } from 'lucide-react'
import { pdInputClass, StepCard } from '@/components/panel-designer/controls'
import { cn } from '@/lib/utils'

/* ---------------------------------------------------------------------------
   Solvix Panel Designer — standalone workspace page.

   A design-only rebuild of panel-designer/index.html: the navy app bar, the
   numbered input column and the sticky result rail with the drawing sheet.
   Every figure on the page is derived locally from the form state so the
   layout can be judged with live numbers; nothing here calls the API.
   --------------------------------------------------------------------------- */

type FeederType = 'MCB' | 'MCCB' | 'RCBO' | 'Motor (DOL)' | 'Motor (S/D)' | 'Socket'

type Feeder = {
  id: number
  type: FeederType
  poles: '1P' | '2P' | '3P' | '4P'
  rating: number
  qty: number
}

type ExtraLine = { id: number; label: string; amount: number }

type TabId = 'ga' | 'sld' | 'cost' | 'bal' | 'quote' | 'wa'

const FEEDER_TYPES: FeederType[] = ['MCB', 'MCCB', 'RCBO', 'Motor (DOL)', 'Motor (S/D)', 'Socket']
const POLES: Feeder['poles'][] = ['1P', '2P', '3P', '4P']

const PANEL_TYPES = ['SPDB', 'PDB', 'MLDB', 'MCC', 'PCC', 'APFC', 'ACDB', 'DCDB']

function getTABS(): { id: TabId; label: string }[] { return [
  { id: 'ga', label: cmsValue("panelDesigner.page", "label_GA_drawing", "GA drawing") },
  { id: 'sld', label: cmsValue("panelDesigner.page", "label_SLD", "SLD") },
  { id: 'cost', label: cmsValue("panelDesigner.page", "label_Cost_breakup", "Cost breakup") },
  { id: 'bal', label: cmsValue("panelDesigner.page", "label_Phase_balance", "Phase balance") },
  { id: 'quote', label: cmsValue("panelDesigner.page", "label_Quotation_PDF", "Quotation PDF") },
  { id: 'wa', label: cmsValue("panelDesigner.page", "label_WhatsApp", "WhatsApp") },
]
}

const money = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

/* ---------- small building blocks, matching the original sheet styling ---------- */

function Field({
  id,
  label,
  unit,
  span,
  children,
}: {
  id?: string
  label: string
  unit?: string
  span?: string
  children: ReactNode
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', span)}>
      <label htmlFor={id} className="font-display text-[13px] font-semibold text-ink">
        {label}
      </label>
      {unit ? (
        <div className="relative">
          {children}
          <em className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-sub not-italic">
            {unit}
          </em>
        </div>
      ) : (
        children
      )}
    </div>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-[12.5px] text-sub">{children}</p>
}

function Pill({
  children,
  selected,
  onClick,
}: {
  children: ReactNode
  selected: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        'min-h-[38px] cursor-pointer rounded-full border-[1.5px] px-3.5 py-1.5 font-display text-[13px] font-semibold transition-colors',
        selected
          ? 'border-ink bg-ink text-white'
          : 'border-line bg-white text-ink hover:border-ink',
      )}
    >
      {children}
    </button>
  )
}

function GhostButton({
  children,
  onClick,
  primary,
}: {
  children: ReactNode
  onClick?: () => void
  primary?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 py-2 font-display text-sm font-semibold transition-colors',
        primary
          ? 'border-blue bg-blue text-white hover:bg-blue-dark'
          : 'border-line bg-white text-ink hover:border-ink',
      )}
    >
      {children}
    </button>
  )
}

/* ---------- the sheet drawings ---------- */

function GaDrawing({ h, w, d, doors }: { h: number; w: number; d: number; doors: number }) {
  // The sheet is drawn to scale inside a fixed viewBox, sized so a tall
  // enclosure does not end up marooned in whitespace.
  const vbW = 560
  const vbH = 520
  const scale = Math.min((vbW - 140) / Math.max(w, 1), (vbH - 140) / Math.max(h, 1))
  const pw = w * scale
  const ph = h * scale
  const x = (vbW - pw) / 2
  const y = (vbH - ph) / 2
  const doorW = pw / Math.max(doors, 1)

  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={cmsTemplate("panelDesigner.page", "template_General_arrangement_front_view_0", "General arrangement front view, {0} by {1} by {2} millimetres", [w, h, d])}>
      <rect x="0" y="0" width={vbW} height={vbH} fill="#FFFFFF" />
      {/* enclosure body */}
      <rect x={x} y={y} width={pw} height={ph} fill="#F5F7FA" stroke="#0B1F3A" strokeWidth="2" />
      {/* doors */}
      {Array.from({ length: doors }, (_, i) => (
        <g key={i}>
          <rect
            x={x + i * doorW + 8}
            y={y + 8}
            width={doorW - 16}
            height={ph - 16}
            fill="#FFFFFF"
            stroke="#0B1F3A"
            strokeWidth="1.2"
          />
          {/* handle */}
          <rect
            x={x + (i + 1) * doorW - 22}
            y={y + ph / 2 - 14}
            width="6"
            height="28"
            rx="3"
            fill="#1F6FD1"
          />
        </g>
      ))}
      {/* gland plate */}
      <rect x={x + 8} y={y + ph - 46} width={pw - 16} height="38" fill="#EEF4FC" stroke="#1F6FD1" strokeWidth="1" strokeDasharray="4 3" />
      <text x={x + pw / 2} y={y + ph - 22} textAnchor="middle" fontSize="12" fill="#5B6B82">
        {cmsValue("panelDesigner.page", "text_Gland_plate", "Gland plate")}</text>
      {/* width dimension */}
      <line x1={x} y1={y + ph + 26} x2={x + pw} y2={y + ph + 26} stroke="#5B6B82" strokeWidth="1" />
      <text x={x + pw / 2} y={y + ph + 44} textAnchor="middle" fontSize="13" fill="#0B1F3A" fontWeight="600">
        {w} {cmsValue("panelDesigner.page", "text_mm", " mm")}</text>
      {/* height dimension */}
      <line x1={x - 26} y1={y} x2={x - 26} y2={y + ph} stroke="#5B6B82" strokeWidth="1" />
      <text
        x={x - 34}
        y={y + ph / 2}
        textAnchor="middle"
        fontSize="13"
        fill="#0B1F3A"
        fontWeight="600"
        transform={`rotate(-90 ${x - 34} ${y + ph / 2})`}
      >
        {h} {cmsValue("panelDesigner.page", "text_mm", " mm")}</text>
      {/* depth call-out */}
      <text x={vbW - 24} y={34} textAnchor="end" fontSize="13" fill="#5B6B82">
        {cmsValue("panelDesigner.page", "text_Depth", "Depth ")}{d} {cmsValue("panelDesigner.page", "text_mm", " mm")}</text>
      <text x={24} y={34} fontSize="13" fill="#0B1F3A" fontWeight="600">
        {cmsValue("panelDesigner.page", "text_FRONT_VIEW_GA", "FRONT VIEW · GA")}</text>
    </svg>
  )
}

function SldDrawing({ feeders, incomer }: { feeders: Feeder[]; incomer: number }) {
  const ways = feeders.slice(0, 8)
  const gap = 760 / (ways.length + 1)

  return (
    <svg viewBox="0 0 760 420" role="img" aria-label={cmsValue("panelDesigner.page", "aria_label_Single_line_diagram", "Single line diagram")}>
      <rect x="0" y="0" width="760" height="420" fill="#FFFFFF" />
      <text x="24" y="30" fontSize="13" fill="#0B1F3A" fontWeight="600">
        {cmsValue("panelDesigner.page", "text_SINGLE_LINE_DIAGRAM", "SINGLE LINE DIAGRAM")}</text>
      {/* incomer */}
      <line x1="380" y1="48" x2="380" y2="96" stroke="#0B1F3A" strokeWidth="2" />
      <rect x="352" y="96" width="56" height="34" fill="#FFFFFF" stroke="#0B1F3A" strokeWidth="2" />
      <text x="380" y="118" textAnchor="middle" fontSize="12" fill="#0B1F3A" fontWeight="600">
        {incomer}{cmsValue("panelDesigner.page", "text_A", "A")}</text>
      <text x="420" y="118" fontSize="12" fill="#5B6B82">
        {cmsValue("panelDesigner.page", "text_Incomer_MCCB", "Incomer MCCB")}</text>
      {/* busbar */}
      <line x1="40" y1="170" x2="720" y2="170" stroke="#1F6FD1" strokeWidth="5" />
      <line x1="380" y1="130" x2="380" y2="170" stroke="#0B1F3A" strokeWidth="2" />
      <text x="40" y="160" fontSize="12" fill="#1F6FD1" fontWeight="600">
        {cmsValue("panelDesigner.page", "text_BUSBAR", "BUSBAR")}</text>
      {/* outgoing ways */}
      {ways.map((f, i) => {
        const cx = gap * (i + 1)
        return (
          <g key={f.id}>
            <line x1={cx} y1="170" x2={cx} y2="226" stroke="#0B1F3A" strokeWidth="1.6" />
            <rect x={cx - 22} y="226" width="44" height="30" fill="#FFFFFF" stroke="#0B1F3A" strokeWidth="1.6" />
            <text x={cx} y="246" textAnchor="middle" fontSize="11" fill="#0B1F3A" fontWeight="600">
              {f.rating}{cmsValue("panelDesigner.page", "text_A", "A")}</text>
            <line x1={cx} y1="256" x2={cx} y2="300" stroke="#0B1F3A" strokeWidth="1.6" />
            <circle cx={cx} cy="308" r="8" fill="#EEF4FC" stroke="#1F6FD1" strokeWidth="1.6" />
            <text x={cx} y="336" textAnchor="middle" fontSize="11" fill="#5B6B82">
              {f.poles}
            </text>
            <text x={cx} y="352" textAnchor="middle" fontSize="11" fill="#0B1F3A">
              {f.type}
            </text>
            <text x={cx} y="368" textAnchor="middle" fontSize="11" fill="#5B6B82">
              {cmsValue("panelDesigner.page", "text_copy", "×")}{f.qty}
            </text>
          </g>
        )
      })}
      {feeders.length > 8 && (
        <text x="380" y="400" textAnchor="middle" fontSize="12" fill="#5B6B82">
          {cmsValue("panelDesigner.page", "text_copy2", "+ ")}{feeders.length - 8} {cmsValue("panelDesigner.page", "text_more_feeder_types_on_sheet", " more feeder types on sheet 2")}</text>
      )}
    </svg>
  )
}

/* ---------- the page ---------- */

export default function PanelDesignerPage() {
  /* 1 — job */
  const [name, setName] = useState(cmsValue("panelDesigner.page", "text_SPDB1_to_32", "SPDB-1 to 32"))
  const [qty, setQty] = useState(32)
  const [ptype, setPtype] = useState(cmsValue("panelDesigner.page", "text_SPDB", "SPDB"))
  const [diversity, setDiversity] = useState(0.7)
  const [busMat, setBusMat] = useState<'al' | 'cu'>('al')

  /* 2 — feeders */
  const [feeders, setFeeders] = useState<Feeder[]>([
    { id: 1, type: 'MCB', poles: '1P', rating: 16, qty: 6 },
    { id: 2, type: 'MCB', poles: '2P', rating: 32, qty: 3 },
    { id: 3, type: 'MCCB', poles: '4P', rating: 100, qty: 1 },
    { id: 4, type: 'Socket', poles: '3P', rating: 63, qty: 2 },
  ])

  /* 3 — enclosure */
  const [sizeMode, setSizeMode] = useState<'auto' | 'man'>('auto')
  const [h, setH] = useState(1200)
  const [w, setW] = useState(800)
  const [d, setD] = useState(300)
  const [tBody, setTBody] = useState(1.6)
  const [tDoor, setTDoor] = useState(1.6)
  const [tPlate, setTPlate] = useState(2)
  const [tGland, setTGland] = useState(2)
  const [mounting, setMounting] = useState<'wall' | 'floor'>('wall')
  const [doors, setDoors] = useState(1)
  const [wastage, setWastage] = useState(1.3)

  /* 4 — rates */
  const [rFab, setRFab] = useState(180)
  const [rPc, setRPc] = useState(90)
  const [rCnc, setRCnc] = useState(600)
  const [rBus, setRBus] = useState(320)
  const [rWire, setRWire] = useState(9)
  const [rCtl, setRCtl] = useState(400)
  const [rAcc, setRAcc] = useState(1200)
  const [rLab, setRLab] = useState(1800)
  const [rTest, setRTest] = useState(300)
  const [swBy, setSwBy] = useState<'cust' | 'us'>('cust')
  const [rSw, setRSw] = useState(0)
  const [swMargin, setSwMargin] = useState(2.5)
  const [profit, setProfit] = useState(20)
  const [gst, setGst] = useState(18)

  /* 5 — firm */
  const [firm, setFirm] = useState({ name: '', phone: '', email: '', gstin: '', addr: '' })

  /* 6 — customer */
  const [cust, setCust] = useState({
    name: cmsValue("panelDesigner.page", "name_ABC_Industries_Pvt_Ltd", "ABC Industries Pvt Ltd"),
    attn: 'Purchase Manager',
    site: 'Industrial Area, Bhilai, Chhattisgarh',
    no: 'SVX/Q/2026/014',
    date: '2026-12-01',
    valid: 15,
    delivery: '3–4 weeks from PO and drawing approval',
    payment: '50% advance with PO, balance before dispatch',
  })
  const [extras, setExtras] = useState<ExtraLine[]>([
    { id: 1, label: cmsValue("panelDesigner.page", "label_Transport_to_site", "Transport to site"), amount: 18000 },
  ])
  const [annex, setAnnex] = useState({ ga: true, sld: true, spec: true })

  const [tab, setTab] = useState<TabId>('ga')

  /* ---- derived figures (local only, no API) ---- */
  const calc = useMemo(() => {
    const ways = feeders.reduce((s, f) => s + f.qty, 0)
    const connected = feeders.reduce((s, f) => s + f.rating * f.qty, 0)
    const design = connected * diversity
    const incomer = [63, 100, 125, 160, 200, 250, 400, 630, 800].find((a) => a >= design) ?? 1000

    // sheet area → weight → fabrication
    const m2 = ((2 * (h * d) + 2 * (w * d) + h * w) / 1e6) * wastage
    const bodyKg = m2 * tBody * 7.85
    const doorKg = ((h * w) / 1e6) * tDoor * 7.85
    const plateKg = ((h * w) / 1e6) * tPlate * 7.85
    const glandKg = ((w * d) / 1e6) * tGland * 7.85
    const steelKg = bodyKg + doorKg + plateKg + glandKg

    const busDensity = busMat === 'al' ? 0.8 : 1.6
    const busKg = (incomer / busDensity / 1000) * (w / 1000) * 3 * (busMat === 'al' ? 2.7 : 8.9)

    const fab = steelKg * rFab
    const paint = m2 * rPc
    const bus = busKg * rBus
    const wire = ways * 2.5 * rWire
    const base = mounting === 'floor' ? 2400 : 0
    const switchgear = swBy === 'us' ? rSw * (1 + swMargin / 100) : 0

    const cost = fab + paint + rCnc + bus + wire + rCtl + rAcc + rLab + rTest + base + switchgear
    const sell = cost * (1 + profit / 100)
    const sellGst = sell * (1 + gst / 100)
    const extrasTotal = extras.reduce((s, e) => s + e.amount, 0)
    const orderTotal = (sell * qty + extrasTotal) * (1 + gst / 100)

    // phase balance across R/Y/B
    const phases = [0, 0, 0]
    feeders.forEach((f, i) => {
      if (f.poles === '1P') {
        for (let k = 0; k < f.qty; k++) phases[(i + k) % 3] += f.rating
      } else {
        const each = (f.rating * f.qty) / 3
        phases[0] += each
        phases[1] += each
        phases[2] += each
      }
    })

    return {
      ways,
      connected,
      design,
      incomer,
      m2,
      steelKg,
      busKg,
      fab,
      paint,
      bus,
      wire,
      base,
      switchgear,
      cost,
      sell,
      sellGst,
      extrasTotal,
      orderTotal,
      phases,
    }
  }, [
    feeders, diversity, h, w, d, wastage, tBody, tDoor, tPlate, tGland, busMat,
    rFab, rPc, rCnc, rBus, rWire, rCtl, rAcc, rLab, rTest, mounting, swBy, rSw,
    swMargin, profit, gst, extras, qty,
  ])

  const num =
    (set: (v: number) => void) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      set(Number(e.target.value) || 0)

  const setFeeder = (id: number, patch: Partial<Feeder>) =>
    setFeeders((list) => list.map((f) => (f.id === id ? { ...f, ...patch } : f)))

  const waMessage = cmsTemplate("panelDesigner.page", "template_0_panel_quotation12_3_Qty", "*{0}* — panel quotation\n{1}\n{2} · {3} · Qty {4}\n\nEnclosure: {5} × {6} × {7} mm, {8} door{9}\nIncomer: {10}A · {11} outgoing ways\nBusbar: {12}\n\nPrice per panel: {13} + {14}% GST\nOrder total: {15} incl. GST\n\nDelivery: {16}\nPayment: {17}\nValidity: {18} days", [firm.name || 'Your firm', cust.name, ptype, name, qty, h, w, d, doors, doors > 1 ? 's' : '', calc.incomer, calc.ways, busMat === 'al' ? 'Aluminium' : 'Copper', money(calc.sell), gst, money(calc.orderTotal), cust.delivery, cust.payment, cust.valid])

  return (
    <div className="min-h-screen bg-soft">
      {/* ---------- app bar ---------- */}
      <header className="flex flex-wrap items-center gap-3.5 bg-ink px-[max(4vw,16px)] py-3.5 text-white">
        <img
          src={cmsValue("site.logo", "markImage", "/assets/logo.png")}
          alt={cmsValue("panelDesigner.page", "alt_Solvix_Group", "Solvix Group")}
          className="size-10 shrink-0 rounded-lg bg-white object-contain p-0.5"
        />
        <div className="mr-auto">
          <b className="font-display text-[17px] font-bold tracking-[0.08em]">
            {cmsValue("panelDesigner.page", "text_SOLVIX_PANEL_DESIGNER", "SOLVIX PANEL DESIGNER")}</b>
          <small className="block text-[12.5px] text-[#9FB0C8]">
            {cmsValue("panelDesigner.page", "text_LT_panel_sizing_drawings_and", "LT panel sizing, drawings and costing · Electrical Capex")}</small>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="max-w-[220px] truncate text-[13px] text-[#C9D5E6]">
            {cmsValue("panelDesigner.page", "text_youyourfirmin", "you@yourfirm.in")}</span>
          <span className="rounded-full bg-sun px-2.5 py-1 font-display text-[11.5px] font-bold tracking-[0.04em] text-ink">
            {cmsValue("panelDesigner.page", "text_PRO", "PRO")}</span>
          <button
            type="button"
            className="min-h-9 cursor-pointer rounded-full border-[1.5px] border-white/30 px-3 py-1.5 font-display text-[13px] font-semibold text-white hover:bg-white/10"
          >
            {cmsValue("panelDesigner.page", "text_Users", "Users")}</button>
          <Link
            to={cmsValue("panelDesigner.page", "to_copy", "/")}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border-[1.5px] border-white/30 px-3 py-1.5 font-display text-[13px] font-semibold text-white hover:bg-white/10"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {cmsValue("panelDesigner.page", "text_Back_to_site", "Back to site")}</Link>
        </div>
      </header>

      {/* ---------- workspace ---------- */}
      <main className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-5 px-[max(3vw,16px)] pt-5 pb-15 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* ----- left: inputs ----- */}
        <div className="order-2 lg:order-1">
          <StepCard id="pd-job" n={1} title={cmsValue("panelDesigner.page", "title_Job", "Job")}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-name" label={cmsValue("panelDesigner.page", "label_Panel_name", "Panel name")} span="col-span-2">
                <input id="pd-name" className={pdInputClass} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field id="pd-qty" label={cmsValue("panelDesigner.page", "label_Quantity", "Quantity")}>
                <input id="pd-qty" type="number" min={1} className={pdInputClass} value={qty} onChange={num(setQty)} />
              </Field>
              <Field id="pd-ptype" label={cmsValue("panelDesigner.page", "label_Panel_type", "Panel type")}>
                <select id="pd-ptype" className={pdInputClass} value={ptype} onChange={(e) => setPtype(e.target.value)}>
                  {cmsValue("panelDesigner.page", "panelTypes", PANEL_TYPES).map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field id="pd-div" label={cmsValue("panelDesigner.page", "label_Diversity", "Diversity")}>
                <input id="pd-div" type="number" step={0.05} className={pdInputClass} value={diversity} onChange={num(setDiversity)} />
              </Field>
              <Field id="pd-mat" label={cmsValue("panelDesigner.page", "label_Busbar", "Busbar")}>
                <select id="pd-mat" className={pdInputClass} value={busMat} onChange={(e) => setBusMat(e.target.value as 'al' | 'cu')}>
                  <option value="al">{cmsValue("panelDesigner.page", "text_Aluminium_08_Amm", "Aluminium 0.8 A/mm²")}</option>
                  <option value="cu">{cmsValue("panelDesigner.page", "text_Copper_16_Amm", "Copper 1.6 A/mm²")}</option>
                </select>
              </Field>
            </div>
          </StepCard>

          <StepCard id="pd-feeders" n={2} title={cmsValue("panelDesigner.page", "title_Outgoing_feeders", "Outgoing feeders")}>
            <div className="mb-1 hidden grid-cols-[1fr_0.8fr_0.9fr_0.6fr_40px] gap-2 font-display text-[11.5px] font-semibold tracking-[0.06em] text-sub uppercase sm:grid">
              <span>{cmsValue("panelDesigner.page", "text_Type", "Type")}</span>
              <span>{cmsValue("panelDesigner.page", "text_Poles", "Poles")}</span>
              <span>{cmsValue("panelDesigner.page", "text_Rating", "Rating")}</span>
              <span>{cmsValue("panelDesigner.page", "text_Qty", "Qty")}</span>
              <span />
            </div>
            <div className="grid gap-2">
              {feeders.map((f) => (
                <div
                  key={f.id}
                  className="grid grid-cols-[1fr_1fr_40px] items-center gap-2 border-b border-line pb-2 sm:grid-cols-[1fr_0.8fr_0.9fr_0.6fr_40px] sm:border-0 sm:pb-0"
                >
                  <select
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Feeder_type", "Feeder type")}
                    className={pdInputClass}
                    value={f.type}
                    onChange={(e) => setFeeder(f.id, { type: e.target.value as FeederType })}
                  >
                    {FEEDER_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                  <select
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Poles", "Poles")}
                    className={pdInputClass}
                    value={f.poles}
                    onChange={(e) => setFeeder(f.id, { poles: e.target.value as Feeder['poles'] })}
                  >
                    {POLES.map((p) => <option key={p}>{p}</option>)}
                  </select>
                  <input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Rating_in_amps", "Rating in amps")}
                    type="number"
                    className={cn(pdInputClass, "col-start-1 sm:col-start-auto")}
                    value={f.rating}
                    onChange={(e) => setFeeder(f.id, { rating: Number(e.target.value) || 0 })}
                  />
                  <input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Quantity", "Quantity")}
                    type="number"
                    className={pdInputClass}
                    value={f.qty}
                    onChange={(e) => setFeeder(f.id, { qty: Number(e.target.value) || 0 })}
                  />
                  <button
                    type="button"
                    aria-label={cmsTemplate("panelDesigner.page", "template_Remove_0_feeder", "Remove {0} feeder", [f.type])}
                    onClick={() => setFeeders((l) => l.filter((x) => x.id !== f.id))}
                    className="col-start-3 row-start-1 grid h-[42px] w-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub hover:border-ink hover:text-ink sm:col-start-auto sm:row-start-auto"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <GhostButton
                onClick={() =>
                  setFeeders((l) => [
                    ...l,
                    { id: Math.max(0, ...l.map((x) => x.id)) + 1, type: 'MCB', poles: '1P', rating: 16, qty: 1 },
                  ])
                }
              >
                <Plus className="size-4" aria-hidden="true" />
                {cmsValue("panelDesigner.page", "text_Add_feeder", "Add feeder")}</GhostButton>
            </div>
            <Note>{cmsValue("panelDesigner.page", "text_One_row_per_feeder_type", "One row per feeder type. A for breakers, HP for motors. Do not add the incomer here.")}</Note>
          </StepCard>

          <StepCard id="pd-enclosure" n={3} title={cmsValue("panelDesigner.page", "title_Enclosure_sheet", "Enclosure & sheet")}>
            <div className="mb-3 flex gap-1.5" role="group" aria-label={cmsValue("panelDesigner.page", "aria_label_Size_mode", "Size mode")}>
              {([['auto', cmsValue("panelDesigner.page", "text_Auto_size", "Auto size")], ['man', cmsValue("panelDesigner.page", "text_Manual_from_customer_GA", "Manual (from customer GA)")]] as const).map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={sizeMode === v}
                  onClick={() => setSizeMode(v)}
                  className={cn(
                    'flex-1 cursor-pointer rounded-lg border-[1.5px] p-2.5 font-display text-[14.5px] font-semibold transition-colors',
                    sizeMode === v ? 'border-blue bg-[#EEF4FC] text-blue' : 'border-line bg-white text-ink hover:border-ink',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-h" label={cmsValue("panelDesigner.page", "label_Height", "Height")} unit="mm">
                <input id="pd-h" type="number" step={50} className={pdInputClass} value={h} onChange={num(setH)} />
              </Field>
              <Field id="pd-w" label={cmsValue("panelDesigner.page", "label_Width", "Width")} unit="mm">
                <input id="pd-w" type="number" step={50} className={pdInputClass} value={w} onChange={num(setW)} />
              </Field>
              <Field id="pd-d" label={cmsValue("panelDesigner.page", "label_Depth", "Depth")} unit="mm">
                <input id="pd-d" type="number" step={25} className={pdInputClass} value={d} onChange={num(setD)} />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field id="pd-tb" label={cmsValue("panelDesigner.page", "label_Body", "Body")} unit="mm">
                <input id="pd-tb" type="number" step={0.1} className={pdInputClass} value={tBody} onChange={num(setTBody)} />
              </Field>
              <Field id="pd-td" label={cmsValue("panelDesigner.page", "label_Door", "Door")} unit="mm">
                <input id="pd-td" type="number" step={0.1} className={pdInputClass} value={tDoor} onChange={num(setTDoor)} />
              </Field>
              <Field id="pd-tm" label={cmsValue("panelDesigner.page", "label_Mtg_plate", "Mtg plate")} unit="mm">
                <input id="pd-tm" type="number" step={0.1} className={pdInputClass} value={tPlate} onChange={num(setTPlate)} />
              </Field>
              <Field id="pd-tg" label={cmsValue("panelDesigner.page", "label_Gland_plate", "Gland plate")} unit="mm">
                <input id="pd-tg" type="number" step={0.1} className={pdInputClass} value={tGland} onChange={num(setTGland)} />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-mount" label={cmsValue("panelDesigner.page", "label_Mounting", "Mounting")}>
                <select id="pd-mount" className={pdInputClass} value={mounting} onChange={(e) => setMounting(e.target.value as 'wall' | 'floor')}>
                  <option value="wall">{cmsValue("panelDesigner.page", "text_Wall", "Wall")}</option>
                  <option value="floor">{cmsValue("panelDesigner.page", "text_Floor_base_channel", "Floor + base channel")}</option>
                </select>
              </Field>
              <Field id="pd-doors" label={cmsValue("panelDesigner.page", "label_Doors", "Doors")}>
                <select id="pd-doors" className={pdInputClass} value={doors} onChange={num(setDoors)}>
                  {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </Field>
              <Field id="pd-wf" label={cmsValue("panelDesigner.page", "label_Wastage_factor", "Wastage factor")}>
                <input id="pd-wf" type="number" step={0.05} className={pdInputClass} value={wastage} onChange={num(setWastage)} />
              </Field>
            </div>
          </StepCard>

          <StepCard id="pd-rates" n={4} title={cmsValue("panelDesigner.page", "title_Rates_costing", "Rates & costing")} demo>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-rfab" label={cmsValue("panelDesigner.page", "label_Fabrication", "Fabrication")} unit="₹/kg">
                <input id="pd-rfab" type="number" className={pdInputClass} value={rFab} onChange={num(setRFab)} />
              </Field>
              <Field id="pd-rpc" label={cmsValue("panelDesigner.page", "label_Powder_coating", "Powder coating")} unit="₹/m²">
                <input id="pd-rpc" type="number" className={pdInputClass} value={rPc} onChange={num(setRPc)} />
              </Field>
              <Field id="pd-rcnc" label={cmsValue("panelDesigner.page", "label_CNC_cutting", "CNC cutting")} unit="₹/pnl">
                <input id="pd-rcnc" type="number" className={pdInputClass} value={rCnc} onChange={num(setRCnc)} />
              </Field>
              <Field id="pd-rbus" label={cmsValue("panelDesigner.page", "label_Busbar_rate", "Busbar rate")} unit="₹/kg">
                <input id="pd-rbus" type="number" className={pdInputClass} value={rBus} onChange={num(setRBus)} />
              </Field>
              <Field id="pd-rwire" label={cmsValue("panelDesigner.page", "label_Wire_avg", "Wire (avg)")} unit="₹/sq·m">
                <input id="pd-rwire" type="number" className={pdInputClass} value={rWire} onChange={num(setRWire)} />
              </Field>
              <Field id="pd-rctl" label={cmsValue("panelDesigner.page", "label_Control_wiring", "Control wiring")} unit="₹/pnl">
                <input id="pd-rctl" type="number" className={pdInputClass} value={rCtl} onChange={num(setRCtl)} />
              </Field>
              <Field id="pd-racc" label={cmsValue("panelDesigner.page", "label_Accessories", "Accessories")} unit="₹/pnl">
                <input id="pd-racc" type="number" className={pdInputClass} value={rAcc} onChange={num(setRAcc)} />
              </Field>
              <Field id="pd-rlab" label={cmsValue("panelDesigner.page", "label_Labour", "Labour")} unit="₹/pnl">
                <input id="pd-rlab" type="number" className={pdInputClass} value={rLab} onChange={num(setRLab)} />
              </Field>
              <Field id="pd-rtest" label={cmsValue("panelDesigner.page", "label_Testing", "Testing")} unit="₹/pnl">
                <input id="pd-rtest" type="number" className={pdInputClass} value={rTest} onChange={num(setRTest)} />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-swby" label={cmsValue("panelDesigner.page", "label_Switchgear_by", "Switchgear by")}>
                <select id="pd-swby" className={pdInputClass} value={swBy} onChange={(e) => setSwBy(e.target.value as 'cust' | 'us')}>
                  <option value="cust">{cmsValue("panelDesigner.page", "text_Customer_excluded", "Customer (excluded)")}</option>
                  <option value="us">{cmsValue("panelDesigner.page", "text_Our_firm", "Our firm")}</option>
                </select>
              </Field>
              <Field id="pd-rsw" label={cmsValue("panelDesigner.page", "label_Switchgear_pnl", "Switchgear ₹/pnl")}>
                <input id="pd-rsw" type="number" className={pdInputClass} value={rSw} onChange={num(setRSw)} />
              </Field>
              <Field id="pd-swm" label={cmsValue("panelDesigner.page", "label_Switchgear_margin", "Switchgear margin")} unit="%">
                <input id="pd-swm" type="number" step={0.5} className={pdInputClass} value={swMargin} onChange={num(setSwMargin)} />
              </Field>
              <Field id="pd-prof" label={cmsValue("panelDesigner.page", "label_Profit_markup", "Profit (markup)")} unit="%">
                <input id="pd-prof" type="number" className={pdInputClass} value={profit} onChange={num(setProfit)} />
              </Field>
              <Field id="pd-gst" label={cmsValue("panelDesigner.page", "label_GST", "GST")} unit="%">
                <input id="pd-gst" type="number" className={pdInputClass} value={gst} onChange={num(setGst)} />
              </Field>
            </div>
            <Note>{cmsValue("panelDesigner.page", "text_Demo_rates_Replace_them_with", "Demo rates. Replace them with your own supplier invoice rates (excluding GST).")}</Note>
          </StepCard>

          <StepCard id="pd-firm" n={5} title={cmsValue("panelDesigner.page", "title_Your_firm_printed_on_the", "Your firm (printed on the quotation)")}>
            <div className="mb-3 flex flex-wrap items-center gap-3.5">
              <div className="grid h-[72px] w-[120px] shrink-0 place-items-center overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-white text-xs text-[#8A97AA]">
                {cmsValue("panelDesigner.page", "text_No_logo", "No logo")}</div>
              <div className="flex flex-wrap gap-2">
                <GhostButton>{cmsValue("panelDesigner.page", "text_Upload_logo", "Upload logo")}</GhostButton>
                <GhostButton>{cmsValue("panelDesigner.page", "text_Remove", "Remove")}</GhostButton>
              </div>
              <p className="m-0 basis-full text-[12.5px] text-sub">
                {cmsValue("panelDesigner.page", "text_PNG_or_JPG_Saved_on", "PNG or JPG. Saved on this device with your login.")}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field id="pd-fname" label={cmsValue("panelDesigner.page", "label_Firm_name", "Firm name")}>
                <input id="pd-fname" className={pdInputClass} placeholder={cmsValue("panelDesigner.page", "placeholder_Your_company_name", "Your company name")} value={firm.name} onChange={(e) => setFirm({ ...firm, name: e.target.value })} />
              </Field>
              <Field id="pd-fphone" label={cmsValue("panelDesigner.page", "label_Phone", "Phone")}>
                <input id="pd-fphone" className={pdInputClass} placeholder={cmsValue("panelDesigner.page", "placeholder_91", "+91 …")} value={firm.phone} onChange={(e) => setFirm({ ...firm, phone: e.target.value })} />
              </Field>
              <Field id="pd-femail" label={cmsValue("panelDesigner.page", "label_Email", "Email")}>
                <input id="pd-femail" type="email" className={pdInputClass} value={firm.email} onChange={(e) => setFirm({ ...firm, email: e.target.value })} />
              </Field>
              <Field id="pd-fgst" label={cmsValue("panelDesigner.page", "label_GSTIN_optional", "GSTIN (optional)")}>
                <input id="pd-fgst" className={pdInputClass} value={firm.gstin} onChange={(e) => setFirm({ ...firm, gstin: e.target.value })} />
              </Field>
              <Field id="pd-faddr" label={cmsValue("panelDesigner.page", "label_Address", "Address")} span="sm:col-span-2">
                <input id="pd-faddr" className={pdInputClass} value={firm.addr} onChange={(e) => setFirm({ ...firm, addr: e.target.value })} />
              </Field>
            </div>
          </StepCard>

          <StepCard id="pd-quote" n={6} title={cmsValue("panelDesigner.page", "title_Customer_quotation", "Customer & quotation")}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field id="pd-cust" label={cmsValue("panelDesigner.page", "label_Customer_company", "Customer / company")}>
                <input id="pd-cust" className={pdInputClass} value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} />
              </Field>
              <Field id="pd-attn" label={cmsValue("panelDesigner.page", "label_Kind_attention", "Kind attention")}>
                <input id="pd-attn" className={pdInputClass} value={cust.attn} onChange={(e) => setCust({ ...cust, attn: e.target.value })} />
              </Field>
              <Field id="pd-site" label={cmsValue("panelDesigner.page", "label_Site_address", "Site / address")} span="sm:col-span-2">
                <input id="pd-site" className={pdInputClass} value={cust.site} onChange={(e) => setCust({ ...cust, site: e.target.value })} />
              </Field>
              <Field id="pd-qno" label={cmsValue("panelDesigner.page", "label_Quotation_no", "Quotation no.")}>
                <input id="pd-qno" className={pdInputClass} value={cust.no} onChange={(e) => setCust({ ...cust, no: e.target.value })} />
              </Field>
              <Field id="pd-qdate" label={cmsValue("panelDesigner.page", "label_Date", "Date")}>
                <input id="pd-qdate" type="date" className={pdInputClass} value={cust.date} onChange={(e) => setCust({ ...cust, date: e.target.value })} />
              </Field>
              <Field id="pd-qvalid" label={cmsValue("panelDesigner.page", "label_Valid_for", "Valid for")} unit="days">
                <input id="pd-qvalid" type="number" className={pdInputClass} value={cust.valid} onChange={(e) => setCust({ ...cust, valid: Number(e.target.value) || 0 })} />
              </Field>
              <Field id="pd-qdel" label={cmsValue("panelDesigner.page", "label_Delivery", "Delivery")}>
                <input id="pd-qdel" className={pdInputClass} value={cust.delivery} onChange={(e) => setCust({ ...cust, delivery: e.target.value })} />
              </Field>
              <Field id="pd-qpay" label={cmsValue("panelDesigner.page", "label_Payment_terms", "Payment terms")} span="sm:col-span-2">
                <input id="pd-qpay" className={pdInputClass} value={cust.payment} onChange={(e) => setCust({ ...cust, payment: e.target.value })} />
              </Field>
            </div>
            <Note>{cmsValue("panelDesigner.page", "text_Sample_customer_filled_in_Replace", "Sample customer filled in. Replace it with your customer's details.")}</Note>

            <p className="mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink">
              {cmsValue("panelDesigner.page", "text_Extra_lines_excl_GST_for", "Extra lines (excl. GST, for the whole order)")}</p>
            <div className="grid gap-2">
              {extras.map((x) => (
                <div key={x.id} className="grid grid-cols-[minmax(0,1fr)_120px_40px] gap-2">
                  <input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Extra_line_description", "Extra line description")}
                    className={pdInputClass}
                    value={x.label}
                    onChange={(e) => setExtras((l) => l.map((i) => (i.id === x.id ? { ...i, label: e.target.value } : i)))}
                  />
                  <input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Extra_line_amount", "Extra line amount")}
                    type="number"
                    className={pdInputClass}
                    value={x.amount}
                    onChange={(e) => setExtras((l) => l.map((i) => (i.id === x.id ? { ...i, amount: Number(e.target.value) || 0 } : i)))}
                  />
                  <button
                    type="button"
                    aria-label={cmsTemplate("panelDesigner.page", "template_Remove_0", "Remove {0}", [x.label || 'extra line'])}
                    onClick={() => setExtras((l) => l.filter((i) => i.id !== x.id))}
                    className="grid h-[42px] w-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub hover:border-ink hover:text-ink"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <GhostButton
                onClick={() => setExtras((l) => [...l, { id: Math.max(0, ...l.map((i) => i.id)) + 1, label: '', amount: 0 }])}
              >
                <Plus className="size-4" aria-hidden="true" />
                {cmsValue("panelDesigner.page", "text_Add_line", "Add line")}</GhostButton>
            </div>

            <p className="mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink">
              {cmsValue("panelDesigner.page", "text_Annexures_in_the_PDF", "Annexures in the PDF")}</p>
            <div className="flex flex-wrap gap-4 text-sm">
              {([['ga', cmsValue("panelDesigner.page", "text_GA_drawing", "GA drawing")], ['sld', cmsValue("panelDesigner.page", "text_SLD", "SLD")], ['spec', cmsValue("panelDesigner.page", "text_Technical_specification", "Technical specification")]] as const).map(([k, l]) => (
                <label key={k} className="flex min-h-9 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    className="size-[18px] accent-blue"
                    checked={annex[k]}
                    onChange={(e) => setAnnex({ ...annex, [k]: e.target.checked })}
                  />
                  {l}
                </label>
              ))}
            </div>
          </StepCard>
        </div>

        {/* ----- right: sticky result rail ----- */}
        <aside className="order-1 lg:sticky lg:top-3 lg:order-2">
          <div
            aria-live="polite"
            className="mb-3.5 grid grid-cols-2 gap-3 rounded-xl bg-ink px-5 py-4.5 text-[#C9D5E6] sm:grid-cols-3"
          >
            <div>
              <b className="block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-white tabular">
                {money(calc.cost)}
              </b>
              <span className="text-[12.5px]">{cmsValue("panelDesigner.page", "text_Cost_panel", "Cost / panel")}</span>
            </div>
            <div>
              <b className="block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-white tabular">
                {money(calc.sellGst)}
              </b>
              <span className="text-[12.5px]">{cmsValue("panelDesigner.page", "text_Price_panel_GST", "Price / panel + GST")}</span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <b className="block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-amber-ink tabular">
                {money(calc.orderTotal)}
              </b>
              <span className="text-[12.5px]">{cmsValue("panelDesigner.page", "text_Order_total_incl_GST", "Order total incl. GST")}</span>
            </div>
          </div>

          <div className="mb-3.5 grid gap-2.5 sm:grid-cols-2">
            {[
              { v: `${calc.incomer} A`, l: cmsTemplate("panelDesigner.page", "template_Incomer_for_0_A_design", "Incomer for {0} A design load", [Math.round(calc.design)]) },
              { v: cmsTemplate("panelDesigner.page", "template_0_ways", "{0} ways", [calc.ways]), l: cmsTemplate("panelDesigner.page", "template_0_feeder_types_1_A", "{0} feeder types, {1} A connected", [feeders.length, Math.round(calc.connected)]) },
              { v: cmsTemplate("panelDesigner.page", "template_0_kg", "{0} kg", [calc.steelKg.toFixed(1)]), l: cmsTemplate("panelDesigner.page", "template_CRCA_sheet_at_0_wastage", "CRCA sheet at {0}× wastage", [wastage]) },
              { v: cmsTemplate("panelDesigner.page", "template_0_kg", "{0} kg", [calc.busKg.toFixed(1)]), l: cmsTemplate("panelDesigner.page", "template_0_busbar_3_runs", "{0} busbar, 3 runs", [busMat === 'al' ? cmsValue("panelDesigner.page", "text_Aluminium", "Aluminium") : cmsValue("panelDesigner.page", "text_Copper", "Copper")]) },
            ].map((r) => (
              <div key={r.l} className="rounded-[10px] border border-line border-l-4 border-l-blue bg-white px-3.5 py-3">
                <b className="font-display text-base font-semibold text-ink">{r.v}</b>
                <p className="mt-1 text-[12.5px] text-sub">{r.l}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-line bg-white p-[clamp(16px,2.2vw,22px)]">
            <div className="mb-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label={cmsValue("panelDesigner.page", "aria_label_Panel_outputs", "Panel outputs")}>
              {getTABS().map((t) => (
                <Pill key={t.id} selected={tab === t.id} onClick={() => setTab(t.id)}>
                  {t.label}
                </Pill>
              ))}
            </div>

            {tab === 'ga' && (
              <div className="rounded-[10px] border border-line bg-white p-2.5 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">
                <GaDrawing h={h} w={w} d={d} doors={doors} />
              </div>
            )}

            {tab === 'sld' && (
              <div className="rounded-[10px] border border-line bg-white p-2.5 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">
                <SldDrawing feeders={feeders} incomer={calc.incomer} />
              </div>
            )}

            {tab === 'cost' && (
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">{cmsValue("panelDesigner.page", "text_Cost_breakup_per_panel", "Cost breakup per panel")}</caption>
                <tbody>
                  {[
                    [cmsValue("panelDesigner.page", "text_Fabrication", "Fabrication"), calc.fab],
                    [cmsValue("panelDesigner.page", "text_Powder_coating", "Powder coating"), calc.paint],
                    [cmsValue("panelDesigner.page", "text_CNC_cutting", "CNC cutting"), rCnc],
                    [cmsValue("panelDesigner.page", "text_Busbar", "Busbar"), calc.bus],
                    [cmsValue("panelDesigner.page", "text_Power_control_wire", "Power & control wire"), calc.wire + rCtl],
                    [cmsValue("panelDesigner.page", "text_Accessories", "Accessories"), rAcc],
                    [cmsValue("panelDesigner.page", "text_Labour", "Labour"), rLab],
                    [cmsValue("panelDesigner.page", "text_Testing", "Testing"), rTest],
                    ...(calc.base ? [[cmsValue("panelDesigner.page", "text_Base_channel", "Base channel"), calc.base] as const] : []),
                    ...(calc.switchgear ? [[cmsValue("panelDesigner.page", "text_Switchgear", "Switchgear"), calc.switchgear] as const] : []),
                  ].map(([l, v]) => (
                    <tr key={l as string}>
                      <td className="border-b border-line py-1.5">{l}</td>
                      <td className="border-b border-line py-1.5 text-right font-semibold whitespace-nowrap text-ink tabular">
                        {money(v as number)}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="border-b-2 border-ink py-1.5 font-bold text-ink">{cmsValue("panelDesigner.page", "text_Cost_per_panel", "Cost per panel")}</td>
                    <td className="border-b-2 border-ink py-1.5 text-right font-bold whitespace-nowrap text-ink tabular">
                      {money(calc.cost)}
                    </td>
                  </tr>
                  <tr>
                    <td className="border-b border-line py-1.5">{cmsValue("panelDesigner.page", "text_Profit", "Profit ")}{profit}{cmsValue("panelDesigner.page", "text_copy3", "%")}</td>
                    <td className="border-b border-line py-1.5 text-right font-semibold whitespace-nowrap text-ink tabular">
                      {money(calc.sell - calc.cost)}
                    </td>
                  </tr>
                  <tr>
                    <td className="border-b-2 border-ink py-1.5 font-bold text-ink">{cmsValue("panelDesigner.page", "text_Price_per_panel", "Price per panel")}</td>
                    <td className="border-b-2 border-ink py-1.5 text-right font-bold whitespace-nowrap text-ink tabular">
                      {money(calc.sell)}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}

            {tab === 'bal' && (
              <div className="grid gap-2">
                {calc.phases.map((amps, i) => {
                  const max = Math.max(...calc.phases, 1)
                  return (
                    <div key={i} className="grid grid-cols-[28px_minmax(0,1fr)_64px] items-center gap-2 text-[13.5px]">
                      <span className="font-display font-semibold text-ink">{['R', 'Y', 'B'][i]}</span>
                      <i
                        className="block h-3.5 rounded-full"
                        style={{
                          width: `${(amps / max) * 100}%`,
                          background: ['#1F6FD1', '#F2A007', '#0B2447'][i],
                        }}
                      />
                      <span className="text-right font-semibold tabular">{Math.round(amps)} {cmsValue("panelDesigner.page", "text_A2", " A")}</span>
                    </div>
                  )
                })}
                <p className="mt-2 rounded-md bg-[#FFF6E6] px-2.5 py-1.5 text-[13px] text-[#8A4B00]">
                  {cmsValue("panelDesigner.page", "text_Singlepole_feeders_are_spread_RYB", "Single-pole feeders are spread R→Y→B in the order they are listed. Reorder rows to even out the phases.")}</p>
              </div>
            )}

            {tab === 'quote' && (
              <div className="rounded-lg border border-line bg-white p-5 text-[12.5px] leading-[1.5] text-body">
                <div className="mb-3 flex items-start gap-3.5 border-b-2 border-ink pb-3">
                  <div>
                    <b className="block font-display text-base font-bold text-ink">
                      {firm.name || 'Your firm name'}
                    </b>
                    <small className="block text-[11.5px] text-sub">{firm.addr || 'Firm address'}</small>
                    <small className="block text-[11.5px] text-sub">
                      {firm.phone || '+91 …'} {cmsValue("panelDesigner.page", "text_copy4", " · ")}{firm.email || 'you@yourfirm.in'}
                    </small>
                  </div>
                  <div className="ml-auto text-right">
                    <b className="font-display text-lg tracking-[0.08em] text-ink">{cmsValue("panelDesigner.page", "text_QUOTATION", "QUOTATION")}</b>
                    <small className="block text-[11.5px] text-sub">{cust.no}</small>
                    <small className="block text-[11.5px] text-sub">{cust.date}</small>
                  </div>
                </div>
                <p className="m-0">
                  {cmsValue("panelDesigner.page", "text_To", "To: ")}<b className="text-ink">{cust.name}</b>
                  <br />
                  {cmsValue("panelDesigner.page", "text_Kind_attention", "Kind attention: ")}{cust.attn}
                  <br />
                  {cust.site}
                </p>
                <table className="my-2.5 w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="bg-ink p-2 text-left font-display text-[11px] font-semibold text-white">{cmsValue("panelDesigner.page", "text_Description", "Description")}</th>
                      <th className="bg-ink p-2 text-right font-display text-[11px] font-semibold text-white">{cmsValue("panelDesigner.page", "text_Qty", "Qty")}</th>
                      <th className="bg-ink p-2 text-right font-display text-[11px] font-semibold text-white">{cmsValue("panelDesigner.page", "text_Rate", "Rate")}</th>
                      <th className="bg-ink p-2 text-right font-display text-[11px] font-semibold text-white">{cmsValue("panelDesigner.page", "text_Amount", "Amount")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border-b border-line p-2 align-top">
                        <b className="text-ink">{ptype} {cmsValue("panelDesigner.page", "text_copy5", " — ")}{name}</b>
                        <br />
                        {h} {cmsValue("panelDesigner.page", "text_copy6", " × ")}{w} {cmsValue("panelDesigner.page", "text_copy6", " × ")}{d} {cmsValue("panelDesigner.page", "text_mm2", " mm, ")}{doors} {cmsValue("panelDesigner.page", "text_door", " door")}{doors > 1 ? 's' : ''}{cmsValue("panelDesigner.page", "text_copy7", ", ")}{mounting === 'floor' ? cmsValue("panelDesigner.page", "text_floor_mounted", "floor mounted") : cmsValue("panelDesigner.page", "text_wall_mounted", "wall mounted")}
                        <br />
                        {calc.incomer}{cmsValue("panelDesigner.page", "text_A_incomer", "A incomer, ")}{calc.ways} {cmsValue("panelDesigner.page", "text_outgoing_ways", " outgoing ways,")}{' '}
                        {busMat === 'al' ? 'aluminium' : 'copper'} {cmsValue("panelDesigner.page", "text_busbar", " busbar")}</td>
                      <td className="border-b border-line p-2 text-right tabular">{qty}</td>
                      <td className="border-b border-line p-2 text-right tabular">{money(calc.sell)}</td>
                      <td className="border-b border-line p-2 text-right tabular">{money(calc.sell * qty)}</td>
                    </tr>
                    {extras.map((x) => (
                      <tr key={x.id}>
                        <td className="border-b border-line p-2 align-top">{x.label || 'Extra line'}</td>
                        <td className="border-b border-line p-2 text-right tabular">{cmsValue("panelDesigner.page", "text_1", "1")}</td>
                        <td className="border-b border-line p-2 text-right tabular">{money(x.amount)}</td>
                        <td className="border-b border-line p-2 text-right tabular">{money(x.amount)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan={3} className="bg-[#EEF4FC] p-2 font-bold text-ink">
                        {cmsValue("panelDesigner.page", "text_Total_incl", "Total incl. ")}{gst}{cmsValue("panelDesigner.page", "text_GST", "% GST")}</td>
                      <td className="bg-[#EEF4FC] p-2 text-right font-bold text-ink tabular">
                        {money(calc.orderTotal)}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <h4 className="mt-3 mb-1 font-display text-[12.5px] font-semibold text-ink">{cmsValue("panelDesigner.page", "text_Terms", "Terms")}</h4>
                <ul className="m-0 list-disc pl-4.5">
                  <li>{cmsValue("panelDesigner.page", "text_Delivery", "Delivery: ")}{cust.delivery}</li>
                  <li>{cmsValue("panelDesigner.page", "text_Payment", "Payment: ")}{cust.payment}</li>
                  <li>{cmsValue("panelDesigner.page", "text_Offer_valid_for", "Offer valid for ")}{cust.valid} {cmsValue("panelDesigner.page", "text_days_from_the_date_above", " days from the date above.")}</li>
                  <li>
                    {cmsValue("panelDesigner.page", "text_Switchgear2", "Switchgear ")}{swBy === 'cust' ? cmsValue("panelDesigner.page", "text_in_customer_scope", "in customer scope") : cmsValue("panelDesigner.page", "text_included_in_our_scope", "included in our scope")}{cmsValue("panelDesigner.page", "text_copy8", ".")}</li>
                </ul>
                <h4 className="mt-3 mb-1 font-display text-[12.5px] font-semibold text-ink">{cmsValue("panelDesigner.page", "text_Annexures", "Annexures")}</h4>
                <ul className="m-0 list-disc pl-4.5">
                  {annex.ga && <li>{cmsValue("panelDesigner.page", "text_GA_drawing", "GA drawing")}</li>}
                  {annex.sld && <li>{cmsValue("panelDesigner.page", "text_Single_line_diagram", "Single line diagram")}</li>}
                  {annex.spec && <li>{cmsValue("panelDesigner.page", "text_Technical_specification", "Technical specification")}</li>}
                  {!annex.ga && !annex.sld && !annex.spec && <li>{cmsValue("panelDesigner.page", "text_None_selected", "None selected")}</li>}
                </ul>
                <div className="mt-5 text-right">
                  <b className="text-ink">{cmsValue("panelDesigner.page", "text_For", "For ")}{firm.name || 'your firm'}</b>
                  <br />
                  {cmsValue("panelDesigner.page", "text_Authorised_signatory", "Authorised signatory")}</div>
              </div>
            )}

            {tab === 'wa' && (
              <div>
                <textarea
                  readOnly
                  aria-label={cmsValue("panelDesigner.page", "aria_label_WhatsApp_summary", "WhatsApp summary")}
                  value={waMessage}
                  className="min-h-[220px] w-full rounded-lg border-[1.5px] border-line bg-soft px-3 py-2.5 font-mono text-[13.5px] leading-[1.5] font-medium text-body"
                />
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  <GhostButton primary>{cmsValue("panelDesigner.page", "text_Copy_message", "Copy message")}</GhostButton>
                  <GhostButton>{cmsValue("panelDesigner.page", "text_Open_WhatsApp", "Open WhatsApp")}</GhostButton>
                </div>
              </div>
            )}
          </div>

          <p className="mt-1.5 text-center text-[12.5px] text-sub">
            {cmsValue("panelDesigner.page", "text_Example_SPDB_loaded_Sizes_and", "Example SPDB loaded. Sizes and ratings are estimates; check against your chosen make before cutting sheet.")}</p>
        </aside>
      </main>
    </div>
  )
}

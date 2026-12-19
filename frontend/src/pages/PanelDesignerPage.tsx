import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useAccount } from '@/hooks/useAccount'
import { isPremium } from '@/lib/access'
import { panelDesignerConfig } from '@/lib/panelDesignerConfig'
import { computeFigures } from '@/lib/panelDesignerFigures'
import { useMemo, useState, type ChangeEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, X } from 'lucide-react'
import { PdSelect, pdInputClass, StepCard } from '@/components/panel-designer/controls'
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
      <Label htmlFor={id} className="font-display text-[13px] font-semibold text-ink">
        {label}
      </Label>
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
    <Button
      type="button"
      role="tab"
      aria-selected={selected}
      variant={selected ? 'default' : 'outline'}
      size="sm"
      onClick={onClick}
    >
      {children}
    </Button>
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
    <Button type="button" variant={primary ? 'default' : 'outline'} onClick={onClick}>
      {children}
    </Button>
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
      <rect x={x} y={y} width={pw} height={ph} fill="#F4F8FD" stroke="#041C46" strokeWidth="2" />
      {/* doors */}
      {Array.from({ length: doors }, (_, i) => (
        <g key={i}>
          <rect
            x={x + i * doorW + 8}
            y={y + 8}
            width={doorW - 16}
            height={ph - 16}
            fill="#FFFFFF"
            stroke="#041C46"
            strokeWidth="1.2"
          />
          {/* handle */}
          <rect
            x={x + (i + 1) * doorW - 22}
            y={y + ph / 2 - 14}
            width="6"
            height="28"
            rx="3"
            fill="#0B5ED7"
          />
        </g>
      ))}
      {/* gland plate */}
      <rect x={x + 8} y={y + ph - 46} width={pw - 16} height="38" fill="#EAF2FF" stroke="#0B5ED7" strokeWidth="1" strokeDasharray="4 3" />
      <text x={x + pw / 2} y={y + ph - 22} textAnchor="middle" fontSize="12" fill="#566178">
        {cmsValue("panelDesigner.page", "text_Gland_plate", "Gland plate")}</text>
      {/* width dimension */}
      <line x1={x} y1={y + ph + 26} x2={x + pw} y2={y + ph + 26} stroke="#566178" strokeWidth="1" />
      <text x={x + pw / 2} y={y + ph + 44} textAnchor="middle" fontSize="13" fill="#041C46" fontWeight="600">
        {w} {cmsValue("panelDesigner.page", "text_mm", " mm")}</text>
      {/* height dimension */}
      <line x1={x - 26} y1={y} x2={x - 26} y2={y + ph} stroke="#566178" strokeWidth="1" />
      <text
        x={x - 34}
        y={y + ph / 2}
        textAnchor="middle"
        fontSize="13"
        fill="#041C46"
        fontWeight="600"
        transform={`rotate(-90 ${x - 34} ${y + ph / 2})`}
      >
        {h} {cmsValue("panelDesigner.page", "text_mm", " mm")}</text>
      {/* depth call-out */}
      <text x={vbW - 24} y={34} textAnchor="end" fontSize="13" fill="#566178">
        {cmsValue("panelDesigner.page", "text_Depth", "Depth ")}{d} {cmsValue("panelDesigner.page", "text_mm", " mm")}</text>
      <text x={24} y={34} fontSize="13" fill="#041C46" fontWeight="600">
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
      <text x="24" y="30" fontSize="13" fill="#041C46" fontWeight="600">
        {cmsValue("panelDesigner.page", "text_SINGLE_LINE_DIAGRAM", "SINGLE LINE DIAGRAM")}</text>
      {/* incomer */}
      <line x1="380" y1="48" x2="380" y2="96" stroke="#041C46" strokeWidth="2" />
      <rect x="352" y="96" width="56" height="34" fill="#FFFFFF" stroke="#041C46" strokeWidth="2" />
      <text x="380" y="118" textAnchor="middle" fontSize="12" fill="#041C46" fontWeight="600">
        {incomer}{cmsValue("panelDesigner.page", "text_A", "A")}</text>
      <text x="420" y="118" fontSize="12" fill="#566178">
        {cmsValue("panelDesigner.page", "text_Incomer_MCCB", "Incomer MCCB")}</text>
      {/* busbar */}
      <line x1="40" y1="170" x2="720" y2="170" stroke="#0B5ED7" strokeWidth="5" />
      <line x1="380" y1="130" x2="380" y2="170" stroke="#041C46" strokeWidth="2" />
      <text x="40" y="160" fontSize="12" fill="#0B5ED7" fontWeight="600">
        {cmsValue("panelDesigner.page", "text_BUSBAR", "BUSBAR")}</text>
      {/* outgoing ways */}
      {ways.map((f, i) => {
        const cx = gap * (i + 1)
        return (
          <g key={f.id}>
            <line x1={cx} y1="170" x2={cx} y2="226" stroke="#041C46" strokeWidth="1.6" />
            <rect x={cx - 22} y="226" width="44" height="30" fill="#FFFFFF" stroke="#041C46" strokeWidth="1.6" />
            <text x={cx} y="246" textAnchor="middle" fontSize="11" fill="#041C46" fontWeight="600">
              {f.rating}{cmsValue("panelDesigner.page", "text_A", "A")}</text>
            <line x1={cx} y1="256" x2={cx} y2="300" stroke="#041C46" strokeWidth="1.6" />
            <circle cx={cx} cy="308" r="8" fill="#EAF2FF" stroke="#0B5ED7" strokeWidth="1.6" />
            <text x={cx} y="336" textAnchor="middle" fontSize="11" fill="#566178">
              {f.poles}
            </text>
            <text x={cx} y="352" textAnchor="middle" fontSize="11" fill="#041C46">
              {f.type}
            </text>
            <text x={cx} y="368" textAnchor="middle" fontSize="11" fill="#566178">
              {cmsValue("panelDesigner.page", "text_copy", "×")}{f.qty}
            </text>
          </g>
        )
      })}
      {feeders.length > 8 && (
        <text x="380" y="400" textAnchor="middle" fontSize="12" fill="#566178">
          {cmsValue("panelDesigner.page", "text_copy2", "+ ")}{feeders.length - 8} {cmsValue("panelDesigner.page", "text_more_feeder_types_on_sheet", " more feeder types on sheet 2")}</text>
      )}
    </svg>
  )
}

/* ---------- the page ---------- */

export default function PanelDesignerPage() {
  // Formula numbers and default rates, from the published admin config.
  const F = cmsBlock('calculator.panelDesigner.config', panelDesignerConfig)
  const user = useAccount().data?.user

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
  const [rFab, setRFab] = useState(F.rates.fabRate)
  const [rPc, setRPc] = useState(F.rates.paintRate)
  const [rCnc, setRCnc] = useState(F.rates.cncRate)
  const [rBus, setRBus] = useState(F.rates.busbarRate)
  const [rWire, setRWire] = useState(F.rates.wiringRate)
  const [rCtl, setRCtl] = useState(F.rates.controlRate)
  const [rAcc, setRAcc] = useState(F.rates.accessoriesRate)
  const [rLab, setRLab] = useState(F.rates.labourRate)
  const [rTest, setRTest] = useState(F.rates.testingRate)
  const [swBy, setSwBy] = useState<'cust' | 'us'>('cust')
  const [rSw, setRSw] = useState(F.rates.switchgearRate)
  const [swMargin, setSwMargin] = useState(F.rates.switchgearMarginPct)
  const [profit, setProfit] = useState(F.rates.profitPct)
  const [gst, setGst] = useState(F.rates.gstPct)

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
  const calc = useMemo(
    () =>
      computeFigures(
        {
          feeders, diversity, h, w, d, wastage, tBody, tDoor, tPlate, tGland, busMat,
          rates: { fab: rFab, pc: rPc, cnc: rCnc, bus: rBus, wire: rWire, ctl: rCtl, acc: rAcc, lab: rLab, test: rTest },
          mounting, swBy, rSw, swMargin, profit, gst, extras, qty,
        },
        F,
      ),
    [
      feeders, diversity, h, w, d, wastage, tBody, tDoor, tPlate, tGland, busMat,
      rFab, rPc, rCnc, rBus, rWire, rCtl, rAcc, rLab, rTest, mounting, swBy, rSw,
      swMargin, profit, gst, extras, qty, F,
    ],
  )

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
          src="/assets/logo/logo.png"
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
          {user ? (
            <>
              <span className="max-w-[220px] truncate text-[13px] text-[#C9D5E6]" title={user.email}>
                {user.displayName || user.email}</span>
              {isPremium(user) && (
                <Badge className="bg-sun font-display text-ink">
                  {cmsValue("panelDesigner.page", "text_PRO", "PRO")}</Badge>
              )}
              <Button asChild variant="outline" size="sm" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link to="/account">{cmsValue("panelDesigner.page", "text_Users", "Users")}</Link>
              </Button>
            </>
          ) : (
            <Button asChild variant="outline" size="sm" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
          <Button asChild variant="outline" size="sm" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
            <Link to={cmsValue("panelDesigner.page", "to_copy", "/")}>
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              {cmsValue("panelDesigner.page", "text_Back_to_site", "Back to site")}</Link>
          </Button>
        </div>
      </header>

      {/* ---------- workspace ---------- */}
      <main className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-5 px-[max(3vw,16px)] pt-5 pb-15 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <h1 className="sr-only">Solvix Panel Designer: LT panel design software for sizing, drawings and costing</h1>
        {/* ----- left: inputs ----- */}
        <div className="order-2 lg:order-1">
          <StepCard id="pd-job" n={1} title={cmsValue("panelDesigner.page", "title_Job", "Job")}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-name" label={cmsValue("panelDesigner.page", "label_Panel_name", "Panel name")} span="col-span-2">
                <Input id="pd-name" className={pdInputClass} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field id="pd-qty" label={cmsValue("panelDesigner.page", "label_Quantity", "Quantity")}>
                <Input id="pd-qty" type="number" min={1} className={pdInputClass} value={qty} onChange={num(setQty)} />
              </Field>
              <Field id="pd-ptype" label={cmsValue("panelDesigner.page", "label_Panel_type", "Panel type")}>
                <PdSelect id="pd-ptype" label={cmsValue("panelDesigner.page", "label_Panel_type", "Panel type")} value={ptype} onValueChange={setPtype}
                  options={cmsValue("panelDesigner.page", "panelTypes", PANEL_TYPES).map((t) => ({ value: t, label: t }))} />
              </Field>
              <Field id="pd-div" label={cmsValue("panelDesigner.page", "label_Diversity", "Diversity")}>
                <Input id="pd-div" type="number" step={0.05} className={pdInputClass} value={diversity} onChange={num(setDiversity)} />
              </Field>
              <Field id="pd-mat" label={cmsValue("panelDesigner.page", "label_Busbar", "Busbar")}>
                <PdSelect id="pd-mat" label={cmsValue("panelDesigner.page", "label_Busbar", "Busbar")} value={busMat} onValueChange={(v) => setBusMat(v as 'al' | 'cu')}
                  options={[
                    { value: 'al', label: cmsValue("panelDesigner.page", "text_Aluminium_08_Amm", "Aluminium 0.8 A/mm²") },
                    { value: 'cu', label: cmsValue("panelDesigner.page", "text_Copper_16_Amm", "Copper 1.6 A/mm²") },
                  ]} />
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
                  <PdSelect label={cmsValue("panelDesigner.page", "aria_label_Feeder_type", "Feeder type")} value={f.type} onValueChange={(v) => setFeeder(f.id, { type: v as FeederType })}
                    options={FEEDER_TYPES.map((t) => ({ value: t, label: t }))} />
                  <PdSelect label={cmsValue("panelDesigner.page", "aria_label_Poles", "Poles")} value={f.poles} onValueChange={(v) => setFeeder(f.id, { poles: v as Feeder['poles'] })}
                    options={POLES.map((p) => ({ value: p, label: p }))} />
                  <Input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Rating_in_amps", "Rating in amps")}
                    type="number"
                    className={cn(pdInputClass, "col-start-1 sm:col-start-auto")}
                    value={f.rating}
                    onChange={(e) => setFeeder(f.id, { rating: Number(e.target.value) || 0 })}
                  />
                  <Input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Quantity", "Quantity")}
                    type="number"
                    className={pdInputClass}
                    value={f.qty}
                    onChange={(e) => setFeeder(f.id, { qty: Number(e.target.value) || 0 })}
                  />
                  <Button type="button" variant="outline" size="icon" aria-label={cmsTemplate("panelDesigner.page", "template_Remove_0_feeder", "Remove {0} feeder", [f.type])} onClick={() => setFeeders((l) => l.filter((x) => x.id !== f.id))} className="col-start-3 row-start-1 sm:col-start-auto sm:row-start-auto">
                    <X aria-hidden="true" />
                  </Button>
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
                <Plus data-icon="inline-start" aria-hidden="true" />
                {cmsValue("panelDesigner.page", "text_Add_feeder", "Add feeder")}</GhostButton>
            </div>
            <Note>{cmsValue("panelDesigner.page", "text_One_row_per_feeder_type", "One row per feeder type. A for breakers, HP for motors. Do not add the incomer here.")}</Note>
          </StepCard>

          <StepCard id="pd-enclosure" n={3} title={cmsValue("panelDesigner.page", "title_Enclosure_sheet", "Enclosure & sheet")}>
            <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={cmsValue("panelDesigner.page", "aria_label_Size_mode", "Size mode")}>
              {([['auto', cmsValue("panelDesigner.page", "text_Auto_size", "Auto size")], ['man', cmsValue("panelDesigner.page", "text_Manual_from_customer_GA", "Manual (from customer GA)")]] as const).map(([v, l]) => (
                <Button
                  key={v}
                  type="button"
                  aria-pressed={sizeMode === v}
                  variant={sizeMode === v ? 'default' : 'outline'}
                  onClick={() => setSizeMode(v)}
                  className="h-auto min-w-0 flex-1 py-2.5 whitespace-normal"
                >
                  {l}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-h" label={cmsValue("panelDesigner.page", "label_Height", "Height")} unit="mm">
                <Input id="pd-h" type="number" step={50} className={pdInputClass} value={h} onChange={num(setH)} />
              </Field>
              <Field id="pd-w" label={cmsValue("panelDesigner.page", "label_Width", "Width")} unit="mm">
                <Input id="pd-w" type="number" step={50} className={pdInputClass} value={w} onChange={num(setW)} />
              </Field>
              <Field id="pd-d" label={cmsValue("panelDesigner.page", "label_Depth", "Depth")} unit="mm">
                <Input id="pd-d" type="number" step={25} className={pdInputClass} value={d} onChange={num(setD)} />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field id="pd-tb" label={cmsValue("panelDesigner.page", "label_Body", "Body")} unit="mm">
                <Input id="pd-tb" type="number" step={0.1} className={pdInputClass} value={tBody} onChange={num(setTBody)} />
              </Field>
              <Field id="pd-td" label={cmsValue("panelDesigner.page", "label_Door", "Door")} unit="mm">
                <Input id="pd-td" type="number" step={0.1} className={pdInputClass} value={tDoor} onChange={num(setTDoor)} />
              </Field>
              <Field id="pd-tm" label={cmsValue("panelDesigner.page", "label_Mtg_plate", "Mtg plate")} unit="mm">
                <Input id="pd-tm" type="number" step={0.1} className={pdInputClass} value={tPlate} onChange={num(setTPlate)} />
              </Field>
              <Field id="pd-tg" label={cmsValue("panelDesigner.page", "label_Gland_plate", "Gland plate")} unit="mm">
                <Input id="pd-tg" type="number" step={0.1} className={pdInputClass} value={tGland} onChange={num(setTGland)} />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-mount" label={cmsValue("panelDesigner.page", "label_Mounting", "Mounting")}>
                <PdSelect id="pd-mount" label={cmsValue("panelDesigner.page", "label_Mounting", "Mounting")} value={mounting} onValueChange={(v) => setMounting(v as 'wall' | 'floor')}
                  options={[
                    { value: 'wall', label: cmsValue("panelDesigner.page", "text_Wall", "Wall") },
                    { value: 'floor', label: cmsValue("panelDesigner.page", "text_Floor_base_channel", "Floor + base channel") },
                  ]} />
              </Field>
              <Field id="pd-doors" label={cmsValue("panelDesigner.page", "label_Doors", "Doors")}>
                <PdSelect id="pd-doors" label={cmsValue("panelDesigner.page", "label_Doors", "Doors")} value={String(doors)} onValueChange={(v) => setDoors(Number(v))}
                  options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) }))} />
              </Field>
              <Field id="pd-wf" label={cmsValue("panelDesigner.page", "label_Wastage_factor", "Wastage factor")}>
                <Input id="pd-wf" type="number" step={0.05} className={pdInputClass} value={wastage} onChange={num(setWastage)} />
              </Field>
            </div>
          </StepCard>

          <StepCard id="pd-rates" n={4} title={cmsValue("panelDesigner.page", "title_Rates_costing", "Rates & costing")} demo>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-rfab" label={cmsValue("panelDesigner.page", "label_Fabrication", "Fabrication")} unit="₹/kg">
                <Input id="pd-rfab" type="number" className={pdInputClass} value={rFab} onChange={num(setRFab)} />
              </Field>
              <Field id="pd-rpc" label={cmsValue("panelDesigner.page", "label_Powder_coating", "Powder coating")} unit="₹/m²">
                <Input id="pd-rpc" type="number" className={pdInputClass} value={rPc} onChange={num(setRPc)} />
              </Field>
              <Field id="pd-rcnc" label={cmsValue("panelDesigner.page", "label_CNC_cutting", "CNC cutting")} unit="₹/pnl">
                <Input id="pd-rcnc" type="number" className={pdInputClass} value={rCnc} onChange={num(setRCnc)} />
              </Field>
              <Field id="pd-rbus" label={cmsValue("panelDesigner.page", "label_Busbar_rate", "Busbar rate")} unit="₹/kg">
                <Input id="pd-rbus" type="number" className={pdInputClass} value={rBus} onChange={num(setRBus)} />
              </Field>
              <Field id="pd-rwire" label={cmsValue("panelDesigner.page", "label_Wire_avg", "Wire (avg)")} unit="₹/sq·m">
                <Input id="pd-rwire" type="number" className={pdInputClass} value={rWire} onChange={num(setRWire)} />
              </Field>
              <Field id="pd-rctl" label={cmsValue("panelDesigner.page", "label_Control_wiring", "Control wiring")} unit="₹/pnl">
                <Input id="pd-rctl" type="number" className={pdInputClass} value={rCtl} onChange={num(setRCtl)} />
              </Field>
              <Field id="pd-racc" label={cmsValue("panelDesigner.page", "label_Accessories", "Accessories")} unit="₹/pnl">
                <Input id="pd-racc" type="number" className={pdInputClass} value={rAcc} onChange={num(setRAcc)} />
              </Field>
              <Field id="pd-rlab" label={cmsValue("panelDesigner.page", "label_Labour", "Labour")} unit="₹/pnl">
                <Input id="pd-rlab" type="number" className={pdInputClass} value={rLab} onChange={num(setRLab)} />
              </Field>
              <Field id="pd-rtest" label={cmsValue("panelDesigner.page", "label_Testing", "Testing")} unit="₹/pnl">
                <Input id="pd-rtest" type="number" className={pdInputClass} value={rTest} onChange={num(setRTest)} />
              </Field>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field id="pd-swby" label={cmsValue("panelDesigner.page", "label_Switchgear_by", "Switchgear by")}>
                <PdSelect id="pd-swby" label={cmsValue("panelDesigner.page", "label_Switchgear_by", "Switchgear by")} value={swBy} onValueChange={(v) => setSwBy(v as 'cust' | 'us')}
                  options={[
                    { value: 'cust', label: cmsValue("panelDesigner.page", "text_Customer_excluded", "Customer (excluded)") },
                    { value: 'us', label: cmsValue("panelDesigner.page", "text_Our_firm", "Our firm") },
                  ]} />
              </Field>
              <Field id="pd-rsw" label={cmsValue("panelDesigner.page", "label_Switchgear_pnl", "Switchgear ₹/pnl")}>
                <Input id="pd-rsw" type="number" className={pdInputClass} value={rSw} onChange={num(setRSw)} />
              </Field>
              <Field id="pd-swm" label={cmsValue("panelDesigner.page", "label_Switchgear_margin", "Switchgear margin")} unit="%">
                <Input id="pd-swm" type="number" step={0.5} className={pdInputClass} value={swMargin} onChange={num(setSwMargin)} />
              </Field>
              <Field id="pd-prof" label={cmsValue("panelDesigner.page", "label_Profit_markup", "Profit (markup)")} unit="%">
                <Input id="pd-prof" type="number" className={pdInputClass} value={profit} onChange={num(setProfit)} />
              </Field>
              <Field id="pd-gst" label={cmsValue("panelDesigner.page", "label_GST", "GST")} unit="%">
                <Input id="pd-gst" type="number" className={pdInputClass} value={gst} onChange={num(setGst)} />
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
                <Input id="pd-fname" className={pdInputClass} placeholder={cmsValue("panelDesigner.page", "placeholder_Your_company_name", "Your company name")} value={firm.name} onChange={(e) => setFirm({ ...firm, name: e.target.value })} />
              </Field>
              <Field id="pd-fphone" label={cmsValue("panelDesigner.page", "label_Phone", "Phone")}>
                <Input id="pd-fphone" className={pdInputClass} placeholder={cmsValue("panelDesigner.page", "placeholder_91", "+91 …")} value={firm.phone} onChange={(e) => setFirm({ ...firm, phone: e.target.value })} />
              </Field>
              <Field id="pd-femail" label={cmsValue("panelDesigner.page", "label_Email", "Email")}>
                <Input id="pd-femail" type="email" className={pdInputClass} value={firm.email} onChange={(e) => setFirm({ ...firm, email: e.target.value })} />
              </Field>
              <Field id="pd-fgst" label={cmsValue("panelDesigner.page", "label_GSTIN_optional", "GSTIN (optional)")}>
                <Input id="pd-fgst" className={pdInputClass} value={firm.gstin} onChange={(e) => setFirm({ ...firm, gstin: e.target.value })} />
              </Field>
              <Field id="pd-faddr" label={cmsValue("panelDesigner.page", "label_Address", "Address")} span="sm:col-span-2">
                <Input id="pd-faddr" className={pdInputClass} value={firm.addr} onChange={(e) => setFirm({ ...firm, addr: e.target.value })} />
              </Field>
            </div>
          </StepCard>

          <StepCard id="pd-quote" n={6} title={cmsValue("panelDesigner.page", "title_Customer_quotation", "Customer & quotation")}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field id="pd-cust" label={cmsValue("panelDesigner.page", "label_Customer_company", "Customer / company")}>
                <Input id="pd-cust" className={pdInputClass} value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} />
              </Field>
              <Field id="pd-attn" label={cmsValue("panelDesigner.page", "label_Kind_attention", "Kind attention")}>
                <Input id="pd-attn" className={pdInputClass} value={cust.attn} onChange={(e) => setCust({ ...cust, attn: e.target.value })} />
              </Field>
              <Field id="pd-site" label={cmsValue("panelDesigner.page", "label_Site_address", "Site / address")} span="sm:col-span-2">
                <Input id="pd-site" className={pdInputClass} value={cust.site} onChange={(e) => setCust({ ...cust, site: e.target.value })} />
              </Field>
              <Field id="pd-qno" label={cmsValue("panelDesigner.page", "label_Quotation_no", "Quotation no.")}>
                <Input id="pd-qno" className={pdInputClass} value={cust.no} onChange={(e) => setCust({ ...cust, no: e.target.value })} />
              </Field>
              <Field id="pd-qdate" label={cmsValue("panelDesigner.page", "label_Date", "Date")}>
                <Input id="pd-qdate" type="date" className={pdInputClass} value={cust.date} onChange={(e) => setCust({ ...cust, date: e.target.value })} />
              </Field>
              <Field id="pd-qvalid" label={cmsValue("panelDesigner.page", "label_Valid_for", "Valid for")} unit="days">
                <Input id="pd-qvalid" type="number" className={pdInputClass} value={cust.valid} onChange={(e) => setCust({ ...cust, valid: Number(e.target.value) || 0 })} />
              </Field>
              <Field id="pd-qdel" label={cmsValue("panelDesigner.page", "label_Delivery", "Delivery")}>
                <Input id="pd-qdel" className={pdInputClass} value={cust.delivery} onChange={(e) => setCust({ ...cust, delivery: e.target.value })} />
              </Field>
              <Field id="pd-qpay" label={cmsValue("panelDesigner.page", "label_Payment_terms", "Payment terms")} span="sm:col-span-2">
                <Input id="pd-qpay" className={pdInputClass} value={cust.payment} onChange={(e) => setCust({ ...cust, payment: e.target.value })} />
              </Field>
            </div>
            <Note>{cmsValue("panelDesigner.page", "text_Sample_customer_filled_in_Replace", "Sample customer filled in. Replace it with your customer's details.")}</Note>

            <p className="mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink">
              {cmsValue("panelDesigner.page", "text_Extra_lines_excl_GST_for", "Extra lines (excl. GST, for the whole order)")}</p>
            <div className="grid gap-2">
              {extras.map((x) => (
                <div key={x.id} className="grid grid-cols-[minmax(0,1fr)_120px_40px] gap-2">
                  <Input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Extra_line_description", "Extra line description")}
                    className={pdInputClass}
                    value={x.label}
                    onChange={(e) => setExtras((l) => l.map((i) => (i.id === x.id ? { ...i, label: e.target.value } : i)))}
                  />
                  <Input
                    aria-label={cmsValue("panelDesigner.page", "aria_label_Extra_line_amount", "Extra line amount")}
                    type="number"
                    className={pdInputClass}
                    value={x.amount}
                    onChange={(e) => setExtras((l) => l.map((i) => (i.id === x.id ? { ...i, amount: Number(e.target.value) || 0 } : i)))}
                  />
                  <Button type="button" variant="outline" size="icon" aria-label={cmsTemplate("panelDesigner.page", "template_Remove_0", "Remove {0}", [x.label || 'extra line'])} onClick={() => setExtras((l) => l.filter((i) => i.id !== x.id))} className="">
                    <X aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <GhostButton
                onClick={() => setExtras((l) => [...l, { id: Math.max(0, ...l.map((i) => i.id)) + 1, label: '', amount: 0 }])}
              >
                <Plus data-icon="inline-start" aria-hidden="true" />
                {cmsValue("panelDesigner.page", "text_Add_line", "Add line")}</GhostButton>
            </div>

            <p className="mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink">
              {cmsValue("panelDesigner.page", "text_Annexures_in_the_PDF", "Annexures in the PDF")}</p>
            <div className="flex flex-wrap gap-4 text-sm">
              {([['ga', cmsValue("panelDesigner.page", "text_GA_drawing", "GA drawing")], ['sld', cmsValue("panelDesigner.page", "text_SLD", "SLD")], ['spec', cmsValue("panelDesigner.page", "text_Technical_specification", "Technical specification")]] as const).map(([k, l]) => (
                <label key={k} className="flex min-h-9 cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={annex[k]}
                    onCheckedChange={(v) => setAnnex({ ...annex, [k]: v === true })}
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
                          background: ['#0B5ED7', '#F59E0B', '#041C46'][i],
                        }}
                      />
                      <span className="text-right font-semibold tabular">{Math.round(amps)} {cmsValue("panelDesigner.page", "text_A2", " A")}</span>
                    </div>
                  )
                })}
                <p className="mt-2 rounded-md bg-[#FFF6E0] px-2.5 py-1.5 text-[13px] text-[#8A4B00]">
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
                      <td colSpan={3} className="bg-[#EAF2FF] p-2 font-bold text-ink">
                        {cmsValue("panelDesigner.page", "text_Total_incl", "Total incl. ")}{gst}{cmsValue("panelDesigner.page", "text_GST", "% GST")}</td>
                      <td className="bg-[#EAF2FF] p-2 text-right font-bold text-ink tabular">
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
                <Textarea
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

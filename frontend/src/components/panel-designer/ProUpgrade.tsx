import { cmsValue } from '@/lib/cms'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'

const FEATURES = [
  'Automatic SLD and GA drawings',
  '8×4 sheet cutting plan with scrap and reusable offcuts',
  'Wiring lengths, phase balancing and detailed BOM with Excel',
  'Quotation PDF with your logo, annexures and revisions',
  'Partitions and Form of separation, templates, customer list',
  'Multiple users for your team',
]

/** Planned Premium features, shown below the signed-in Basic designer. */
export function ProUpgrade() {
  return (
    <div
      id="pd-pro"
      className="mt-5.5 grid items-center gap-6 rounded-xl bg-ink p-[clamp(22px,3.4vw,36px)] text-[#C9D5E6] lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
    >
      <div>
        <p className="mb-2 font-display text-[12.5px] font-semibold tracking-[0.16em] text-amber-ink uppercase">
          {cmsValue("designer.proUpgrade", "text_Solvix_Premium_From_1299month", "Solvix Premium · From ₹1,299/month")}</p>
        <h3 className="mb-3.5 text-[clamp(22px,2.4vw,28px)] font-normal text-white">
          {cmsValue("designer.proUpgrade", "text_More_tools_for_your_next", "More tools for your next panel project.")}</h3>

        <p className="mb-3 text-sm">{cmsValue("designer.proUpgrade", "text_20_trial_credits_5_credits", "20 trial credits. 5 credits per submitted calculation. Planned Premium features:")}</p>
        <ul className="mb-5 grid gap-[7px] text-[14.5px]">
          {cmsValue("designer.proUpgrade", "features", FEATURES).map((f) => (
            <li key={f} className="flex items-start gap-2.5">
              <Check
                className="mt-1 size-3.5 shrink-0 text-[#7FB4FF]"
                strokeWidth={3}
                aria-hidden="true"
              />
              {f}
            </li>
          ))}
        </ul>

        <Button
          asChild
          className="rounded-full bg-white px-6 py-6 text-[15px] text-ink hover:bg-[#EAF1FB]"
        >
          <Link to={cmsValue("designer.proUpgrade", "to_subscription", "/subscription")}>{cmsValue("designer.proUpgrade", "text_View_Premium", "View Premium")}</Link>
        </Button>

        <small className="mt-2.5 block text-[12.5px] text-[#9FB0C8]">
          {cmsValue("designer.proUpgrade", "text_Your_Basic_designer_is_included", "Your Basic designer is included in the trial. Premium checkout and billing details are coming later.")}</small>
      </div>

      {/* Mock of a Pro output sheet: GA drawing, cutting plan, quotation. */}
      <div className="rounded-lg bg-white p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
        <svg viewBox="0 0 320 210" className="block h-auto w-full" aria-hidden="true">
          <rect x="0" y="0" width="320" height="210" fill="#fff" />
          <text x="10" y="16" fontSize="9" fontWeight="700" fill="#0A1B33">
            {cmsValue("designer.proUpgrade", "text_GA_DRAWING_SPDB1", "GA DRAWING · SPDB-1")}</text>
          <rect x="10" y="24" width="92" height="140" fill="none" stroke="#0A1B33" strokeWidth="1.5" />
          <rect x="18" y="34" width="76" height="16" fill="#EEF4FC" stroke="#1F6FD1" />
          <g fill="#fff" stroke="#5B6B82">
            {[18, 36, 54, 72].map((x) => (
              <rect key={`a${x}`} x={x} y="58" width="14" height="22" />
            ))}
            {[18, 36, 54, 72].map((x) => (
              <rect key={`b${x}`} x={x} y="88" width="14" height="22" />
            ))}
          </g>
          <rect x="18" y="140" width="76" height="16" fill="#F5F7FA" stroke="#5B6B82" />
          <text x="10" y="178" fontSize="8" fill="#5B6B82">
            {cmsValue("designer.proUpgrade", "text_800_600_250_mm", "800 × 600 × 250 mm")}</text>

          <text x="120" y="16" fontSize="9" fontWeight="700" fill="#0A1B33">
            {cmsValue("designer.proUpgrade", "text_SHEET_84_FT_CUTTING_PLAN", "SHEET 8×4 FT · CUTTING PLAN")}</text>
          <rect x="120" y="24" width="190" height="96" fill="#F5F7FA" stroke="#0A1B33" strokeWidth="1.5" />
          <g stroke="#1F6FD1" fill="#DCE9FA">
            <rect x="124" y="28" width="64" height="88" />
            <rect x="190" y="28" width="58" height="42" />
            <rect x="190" y="72" width="58" height="44" />
            <rect x="250" y="28" width="30" height="88" />
          </g>
          <defs>
            <pattern
              id="pd-hatch"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="6" stroke="#F2A007" strokeWidth="2" />
            </pattern>
          </defs>
          <rect x="282" y="28" width="24" height="88" fill="url(#pd-hatch)" stroke="#9A5B00" />
          <text x="120" y="134" fontSize="8" fill="#5B6B82">
            {cmsValue("designer.proUpgrade", "text_Used_86_Offcut_24_1220", "Used 86% · Offcut 24 × 1220 mm reusable")}</text>

          <text x="120" y="156" fontSize="9" fontWeight="700" fill="#0A1B33">
            {cmsValue("designer.proUpgrade", "text_QUOTATION_PDF", "QUOTATION PDF")}</text>
          <rect x="120" y="162" width="190" height="40" fill="#fff" stroke="#E3E8EF" />
          <rect x="126" y="168" width="22" height="22" rx="11" fill="#0A1B33" />
          <rect x="154" y="170" width="90" height="5" fill="#0A1B33" />
          <rect x="154" y="180" width="140" height="4" fill="#C9D5E6" />
          <rect x="154" y="188" width="120" height="4" fill="#C9D5E6" />
        </svg>
      </div>
    </div>
  )
}

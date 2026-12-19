# Dedicated service pages: implementation plan (Phase 3, Phase 4)

Status: **plan only. No page below exists yet.** Pages are created only after Solvix supplies the verified inputs listed for each. A page without those inputs would be a thin or duplicate SEO page, which we are avoiding.

## Cannibalisation map (one primary keyword per URL)

| URL | Owns | Must not target |
|---|---|---|
| `/` | solar EPC company Bhilai; brand; overview of every business | solar O&M, panel maintenance, panel manufacturing detail |
| `/services` | solar O&M services; solar plant / panel maintenance; request form for all service types | installation sales copy, product specifications |
| `/solar` (new) | solar installation Chhattisgarh; rooftop solar; commercial and industrial solar | maintenance and O&M terms (link to `/services`) |
| `/electrical-panels` (new) | LT panel manufacturer Bhilai; APFC, MCC, PCC, DB panels | panel design software (that is `/panel-designer`) |
| `/panel-designer` | LT panel design software and tool | panel manufacturing |
| `/services/solar-om` (new, optional) | only if `/services` is later split by service | Do **not** create while `/services` is the O&M page: it would compete with it |
| `/battery-storage` (new) | BESS for industry | solar installation |
| `/lighting` (new) | solar street light; LED and high-mast lighting | lighting service (that stays on `/services`) |
| future guide | PM Surya Ghar / solar subsidy / MNRE | commercial keywords |

Recommendation: do **not** create `/services/solar-om` now. `/services` already targets solar O&M, and a second URL would split the same keyword.

## Per-page build checklist (applies to every page)
Unique title and description; one service-focused H1; scope and applications; benefits; process; verified technical information; real project examples only where Solvix supplies evidence; 4 to 6 FAQs written from facts Solvix confirms; internal links to `/services`, `/contact` and sibling pages; one enquiry CTA reusing the existing forms; responsive layout using existing components; added to the sitemap and the head plugin.

## Priority 1: `/solar`
Needed from Solvix: system types actually installed (rooftop residential, commercial, industrial, agri) and typical sizes; the installation process in steps; brands or component categories used (only if you want them named); two to three real projects (location, kW, date, photos; the Balod 16 kW project is on the site already, confirm it may be featured); warranty terms if any; whether PM Surya Ghar support is genuine (evidence); subsidy wording to be verified with official sources; service area.
Draft H1: "Solar installation in Bhilai and Chhattisgarh". Secondary terms: rooftop solar, solar plant installation, commercial and industrial solar.

## Priority 2: `/electrical-panels`
Needed: which panels Solvix makes (APFC, MCC, PCC, DB, PDB), ratings and standards, whether fabrication is in-house or outsourced (the current site claim needs evidence), photos, typical lead time, sectors served.
Draft H1: "LT electrical panels made in Bhilai". Do not use "manufacturer" language until fabrication is confirmed.

## Later: `/battery-storage`, `/lighting`
Prepare outlines after `/solar` and `/electrical-panels` ship. `/lighting` should use the "solar street light" interest seen in the Trends data (5 on a relative index, not volume) only if Solvix supplies product and project details.

## Not planned (no evidence Solvix offers them)
Solar pumps, solar CCTV cameras, water heaters, inverter sales.

# Calculator and panel audit

> Historical calculator audit: management screens below were removed. Shared calculator/panel work and baselines were checkpointed and preserved. Proposed database/public-template contract changes were not performed. See [the removal report](admin-removal-report.md).

## Baseline findings

Audit of the React routes, shared server functions, account submission/credit path, saved activity, template API and validators. This is a source audit, not a production-database inspection.

1. Solar, wind and battery maths already have one shared implementation in backend/src/tools/calculators.ts, re-exported by frontend/src/lib/calculators.ts. However all assumptions, explanatory result strings, choices, ranges and defaults are compiled constants. The server calculates customer submissions in account/validation.ts; admin Calculator activity merely stores arbitrary input/result JSON and does not call these functions.
2. Basic Panel Designer (/tools?tab=panel-designer) uses backend/src/tools/panelDesigner.ts through a frontend re-export. Its enclosure material is implicitly CRCA; material means the **busbar metal**, not enclosure metal. There are no finishes/features/gallery fields in the persisted schema.
3. A second, materially different advanced panel model exists inline in /panel-designer (PanelDesignerPage.tsx). It computes body/door/plate/gland weights separately, powder coating, CNC, wiring, base frame, switchgear margins, extras and phase balance. It is not the Basic model and must be extracted without substituting Basic formulas. It also contains demo customer/firm fields; those must never enter a template/public projection.
4. Panel publication currently returns the entire validated data object, including fabrication rate, wastage, all costs, profit and GST. This is an actual public-data leak, not only a UI problem. Existing published rows need private-by-default projection immediately after migration; values/history must remain intact.
5. Saved customer calculations live privately in credit_submissions; manually maintained/seed examples live in calculator_runs. Both must be included in activity without exposing another customer's records publicly or altering retry/idempotency/credit behaviour.
6. Existing generic ResourceEditor/ResourcePanel use JSON editors, newest-100 lists, no calculator recalculation and no panel history/delete/gallery. Existing CMS blocks provide safe draft/live snapshots, revisions, optimistic concurrency, audit and schema forms; reuse that publication machinery for settings rather than invent a second CMS.

## Config ownership

| Model | New owner | Current baseline values / fields |
| --- | --- | --- |
| Solar | calculator.solar.config | 120 kWh/kW/month; 9.29/16.19 m²/kW roof/ground; 100 ft²/kW; 0.71 kg CO₂/kWh; central 30,000 × first 2 kW + 18,000 × third, cap 78,000; CG/UP 15,000/kW cap 30,000; area conversions; home/business BESS multipliers/rounding; states/tariffs/options/ranges/defaults/UI and result wording |
| Wind | calculator.wind.config | capacity factor min(0.33,0.001 × speed³); 720 h/month; 285 W/m² rotor; home sizes 1/2/3/5/10/20, business 10/20/30/50/100/250/500/1000; hub-height tiers; 120 solar-equivalent units; 4.5/5.5 m/s verdicts; BESS coefficients; choices/ranges/defaults/wording |
| Battery | calculator.battery.config | LFP DoD .9/eff .9/C .5; lead acid DoD .5/eff .85/C .15; ageing 1.15; PCS 1.25 × load or refill/5.5h; voltage 48/512/768; 2.4/5.12/215/5000 kWh modules; 4 solar units/day; wind law; rounding/charging/space/life and text templates |
| Panel Basic | calculator.panel.config | 7.85 steel density; 25 mm flange; gland/plate/frame clearances; motor 1.4/5 A/HP, 1.25 start; standard breakers/busbar sections, .8/1.6 A/mm²; min depths; warnings; all input defaults/options/ranges |
| Panel Advanced | calculator.panelAdvanced.config | inline model extracted as a separate shared pure function; 7.85 steel, .8/1.6 bus current density, 2.7/8.9 bus mass density, 3 runs, 2.5m wire/way, floor base 2400, breaker tiers, demo defaults/options |
| Private template defaults/catalog | panel.settings | editable enclosure materials, mounting behaviours, finishes, standard features, categories and private rate defaults; never returned by the public CMS/HTML APIs |

## Panel field inventory

- Basic identity: name (160 chars), new description/category, cover/gallery URLs + alt text. Customer/firm/session data is private and not template content.
- Dimensions: H/W/D in mm (>0, up to 20,000); thickness t mm (>0, up to 50); doors integer 1–20.
- Enclosure: existing mount wall/floor, new enclosure material/finish from settings; existing material al/cu is busbar material.
- Feeders: type MCB/MCCB/Motor; poles SP/DP/TP/TPN/FP; rating A or HP >0 up to 10,000; qty integer 1–10,000; up to 100 rows. Advanced additionally supports RCBO, Motor DOL/S-D and Socket, 1P/2P/3P/4P.
- Costing: qty integer 1–10,000; wastage 1–5; fabRate INR/kg; diversity >0 to 1; busbar/wiring/switchgear/accessories/labour INR per panel (0–1e9); added feature quantities and internal unit costs.
- Pricing: profitPct/GST 0–100%; optional published tax-inclusive final price.
- Advanced extras: body/door/plate/gland thickness mm; powder coat INR/m², CNC/control/accessories/labour/testing INR; busbar INR/kg, wire INR/m; switchgear supplied-by + margin; order-level extras INR and phase-balance inputs.
- Public projection: public name/description/category; physical dimensions/enclosure/feeders/features/gallery/alt; optional final price. Internal rates/wastage/margins/supplier costs are omitted by default, even for already-published legacy rows. Explicit internal-cost publication is separately confirmed and never includes private client/session fields.

## Validation and compatibility requirements

Baseline fixtures are captured **before refactoring**; new functions must match all previous result fields with default configs. No arbitrary formula eval/JavaScript from the admin. Numeric assumptions, strategies, tiers and output templates are data; the audited arithmetic algorithms and unit conversions remain code. New materials/mount labels/features use data-driven coefficients/behaviours, not new switch statements. Configs validate cross-field references, positive divisors, unique IDs, bounds and template placeholders. Inputs validate against the effective config on the server. Credit retries retain their original snapshot/config version and are not charged twice. Settings publication never silently recalculates saved snapshots.

## Full baseline literal inventory (3349 entries)

Includes implementation literals for completeness; CSS, identifiers, units/conversion identities and drawing geometry are not financial assumptions. File/line, owning symbol and exact original value allow every config mapping to be checked.

| Source | Line | Owner | Kind | Original value |
| --- | --- | --- | --- | --- |
| backend/src/tools/calculators.ts | 11 | inr | TemplateHead | ₹ |
| backend/src/tools/calculators.ts | 11 | inr | StringLiteral | en-IN |
| backend/src/tools/calculators.ts | 11 | inr | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 12 | nf | StringLiteral | en-IN |
| backend/src/tools/calculators.ts | 16 | fmtKw | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 17 | fmtKw | TemplateHead |  |
| backend/src/tools/calculators.ts | 17 | fmtKw | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 17 | fmtKw | FirstLiteralToken | 10000 |
| backend/src/tools/calculators.ts | 17 | fmtKw | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 17 | fmtKw | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 17 | fmtKw | StringLiteral |  |
| backend/src/tools/calculators.ts | 17 | fmtKw | LastTemplateToken |  MW |
| backend/src/tools/calculators.ts | 19 | fmtKw | TemplateHead |  |
| backend/src/tools/calculators.ts | 19 | fmtKw | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 19 | fmtKw | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 19 | fmtKw | LastTemplateToken |  kW |
| backend/src/tools/calculators.ts | 23 | fmtKwh | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 23 | fmtKwh | TemplateHead |  |
| backend/src/tools/calculators.ts | 23 | fmtKwh | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 23 | fmtKwh | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 23 | fmtKwh | StringLiteral |  |
| backend/src/tools/calculators.ts | 23 | fmtKwh | LastTemplateToken |  MWh |
| backend/src/tools/calculators.ts | 24 | fmtKwh | TemplateHead |  |
| backend/src/tools/calculators.ts | 24 | fmtKwh | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 24 | fmtKwh | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 24 | fmtKwh | LastTemplateToken |  kWh |
| backend/src/tools/calculators.ts | 31 | AREA_UNITS | StringLiteral | Acre |
| backend/src/tools/calculators.ts | 31 | AREA_UNITS | FirstLiteralToken | 4046.86 |
| backend/src/tools/calculators.ts | 32 | AREA_UNITS | StringLiteral | Hectare |
| backend/src/tools/calculators.ts | 32 | AREA_UNITS | FirstLiteralToken | 10000 |
| backend/src/tools/calculators.ts | 33 | AREA_UNITS | StringLiteral | Sq ft |
| backend/src/tools/calculators.ts | 33 | AREA_UNITS | FirstLiteralToken | 0.092903 |
| backend/src/tools/calculators.ts | 34 | AREA_UNITS | StringLiteral | Sq m |
| backend/src/tools/calculators.ts | 34 | AREA_UNITS | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 35 | AREA_UNITS | StringLiteral | Decimal (dismil) |
| backend/src/tools/calculators.ts | 35 | AREA_UNITS | FirstLiteralToken | 40.4686 |
| backend/src/tools/calculators.ts | 40 | PER_KW_M2 | FirstLiteralToken | 9.29 |
| backend/src/tools/calculators.ts | 40 | PER_KW_M2 | FirstLiteralToken | 16.19 |
| backend/src/tools/calculators.ts | 44 | SUBSIDY | FirstLiteralToken | 30000 |
| backend/src/tools/calculators.ts | 45 | SUBSIDY | FirstLiteralToken | 18000 |
| backend/src/tools/calculators.ts | 46 | SUBSIDY | FirstLiteralToken | 78000 |
| backend/src/tools/calculators.ts | 48 | SUBSIDY | StringLiteral | CG |
| backend/src/tools/calculators.ts | 48 | SUBSIDY | StringLiteral | Chhattisgarh |
| backend/src/tools/calculators.ts | 48 | SUBSIDY | FirstLiteralToken | 15000 |
| backend/src/tools/calculators.ts | 48 | SUBSIDY | FirstLiteralToken | 30000 |
| backend/src/tools/calculators.ts | 49 | SUBSIDY | StringLiteral | UP |
| backend/src/tools/calculators.ts | 49 | SUBSIDY | StringLiteral | Uttar Pradesh |
| backend/src/tools/calculators.ts | 49 | SUBSIDY | FirstLiteralToken | 15000 |
| backend/src/tools/calculators.ts | 49 | SUBSIDY | FirstLiteralToken | 30000 |
| backend/src/tools/calculators.ts | 88 | calcSolar | StringLiteral | bill |
| backend/src/tools/calculators.ts | 91 | calcSolar | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 91 | calcSolar | FirstLiteralToken | 120 |
| backend/src/tools/calculators.ts | 91 | calcSolar | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 91 | calcSolar | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 93 | m2 | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 93 | m2 | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 95 | calcSolar | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 95 | calcSolar | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 95 | calcSolar | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 95 | calcSolar | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 95 | calcSolar | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 95 | calcSolar | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 99 | gen | FirstLiteralToken | 120 |
| backend/src/tools/calculators.ts | 105 | calcSolar | StringLiteral | bill |
| backend/src/tools/calculators.ts | 106 | calcSolar | TemplateHead | ~ |
| backend/src/tools/calculators.ts | 106 | calcSolar | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 106 | calcSolar | LastTemplateToken |  sq ft |
| backend/src/tools/calculators.ts | 108 | calcSolar | StringLiteral | home |
| backend/src/tools/calculators.ts | 108 | calcSolar | StringLiteral | Shadow-free roof needed |
| backend/src/tools/calculators.ts | 108 | calcSolar | StringLiteral | Shadow-free roof or land needed |
| backend/src/tools/calculators.ts | 110 | calcSolar | TemplateHead |  |
| backend/src/tools/calculators.ts | 110 | calcSolar | FirstLiteralToken | 12 |
| backend/src/tools/calculators.ts | 110 | calcSolar | FirstLiteralToken | 0.71 |
| backend/src/tools/calculators.ts | 110 | calcSolar | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 110 | calcSolar | LastTemplateToken |  t |
| backend/src/tools/calculators.ts | 111 | calcSolar | StringLiteral | CO₂ avoided / year |
| backend/src/tools/calculators.ts | 117 | calcSolar | StringLiteral | home |
| backend/src/tools/calculators.ts | 117 | calcSolar | StringLiteral | bill |
| backend/src/tools/calculators.ts | 117 | calcSolar | StringLiteral | roof |
| backend/src/tools/calculators.ts | 120 | central | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 120 | central | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 120 | central | FirstLiteralToken | 3 |
| backend/src/tools/calculators.ts | 120 | central | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 123 | top | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 127 | calcSolar | TemplateHead | Central  |
| backend/src/tools/calculators.ts | 127 | calcSolar | TemplateMiddle |  +  |
| backend/src/tools/calculators.ts | 127 | calcSolar | TemplateMiddle |   |
| backend/src/tools/calculators.ts | 127 | calcSolar | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 128 | calcSolar | StringLiteral | PM Surya Ghar central subsidy |
| backend/src/tools/calculators.ts | 129 | calcSolar | StringLiteral | home |
| backend/src/tools/calculators.ts | 130 | calcSolar | StringLiteral | PM-KUSUM |
| backend/src/tools/calculators.ts | 131 | calcSolar | StringLiteral | Check eligibility for farmers & land owners |
| backend/src/tools/calculators.ts | 133 | calcSolar | StringLiteral | Tax benefit |
| backend/src/tools/calculators.ts | 134 | calcSolar | StringLiteral | Accelerated depreciation for businesses |
| backend/src/tools/calculators.ts | 138 | bessValue | StringLiteral | — |
| backend/src/tools/calculators.ts | 139 | bessLabel | StringLiteral | Battery storage not included |
| backend/src/tools/calculators.ts | 140 | backupValue | StringLiteral | — |
| backend/src/tools/calculators.ts | 141 | backupLabel | StringLiteral | Tick the box to size a battery |
| backend/src/tools/calculators.ts | 143 | calcSolar | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 144 | calcSolar | StringLiteral | home |
| backend/src/tools/calculators.ts | 145 | kwh | FirstLiteralToken | 2.5 |
| backend/src/tools/calculators.ts | 145 | kwh | FirstLiteralToken | 1.67 |
| backend/src/tools/calculators.ts | 145 | kwh | FirstLiteralToken | 2.5 |
| backend/src/tools/calculators.ts | 145 | kwh | FirstLiteralToken | 2.5 |
| backend/src/tools/calculators.ts | 146 | calcSolar | TemplateHead |  |
| backend/src/tools/calculators.ts | 146 | calcSolar | LastTemplateToken |  kWh |
| backend/src/tools/calculators.ts | 147 | calcSolar | StringLiteral | Recommended BESS (lithium, hybrid inverter) |
| backend/src/tools/calculators.ts | 148 | calcSolar | TemplateHead | ~ |
| backend/src/tools/calculators.ts | 148 | calcSolar | FirstLiteralToken | 0.9 |
| backend/src/tools/calculators.ts | 148 | calcSolar | LastTemplateToken |  hrs |
| backend/src/tools/calculators.ts | 149 | calcSolar | StringLiteral | Backup at 1 kW essential load (fans, lights, fridge) |
| backend/src/tools/calculators.ts | 151 | kwh | FirstLiteralToken | 30 |
| backend/src/tools/calculators.ts | 151 | kwh | FirstLiteralToken | 0.3 |
| backend/src/tools/calculators.ts | 152 | calcSolar | FirstLiteralToken | 500 |
| backend/src/tools/calculators.ts | 152 | calcSolar | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 152 | calcSolar | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 152 | calcSolar | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 152 | calcSolar | FirstLiteralToken | 50 |
| backend/src/tools/calculators.ts | 152 | calcSolar | FirstLiteralToken | 50 |
| backend/src/tools/calculators.ts | 153 | power | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 154 | calcSolar | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 154 | calcSolar | TemplateHead |  |
| backend/src/tools/calculators.ts | 154 | calcSolar | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 154 | calcSolar | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 154 | calcSolar | StringLiteral |  |
| backend/src/tools/calculators.ts | 154 | calcSolar | LastTemplateToken |  MWh |
| backend/src/tools/calculators.ts | 154 | calcSolar | TemplateHead |  |
| backend/src/tools/calculators.ts | 154 | calcSolar | LastTemplateToken |  kWh |
| backend/src/tools/calculators.ts | 155 | calcSolar | StringLiteral | Recommended BESS (~30% of daily solar) |
| backend/src/tools/calculators.ts | 156 | calcSolar | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 156 | calcSolar | TemplateHead |  |
| backend/src/tools/calculators.ts | 156 | calcSolar | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 156 | calcSolar | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 156 | calcSolar | LastTemplateToken |  MW |
| backend/src/tools/calculators.ts | 156 | calcSolar | TemplateHead |  |
| backend/src/tools/calculators.ts | 156 | calcSolar | LastTemplateToken |  kW |
| backend/src/tools/calculators.ts | 157 | calcSolar | StringLiteral | Battery power rating · 2-hour peak shaving & backup |
| backend/src/tools/calculators.ts | 162 | note | StringLiteral | Estimates use ~4 units per kW per day (typical for Chhattisgarh), ~100 sq ft per kW on rooftops and ~4 acres per MW on open land.  |
| backend/src/tools/calculators.ts | 163 | note | StringLiteral | home |
| backend/src/tools/calculators.ts | 164 | note | StringLiteral | Central PM Surya Ghar: ₹30,000/kW for the first 2 kW, ₹18,000 for the 3rd kW, up to ₹78,000. Chhattisgarh adds ₹15,000 for 1 kW and ₹30,000 for 2 kW and above; Uttar Pradesh adds ₹15,000/kW up to ₹30,000. State amounts change, so we confirm with your DISCOM. Residential BESS assumes ~90% usable battery capacity. |
| backend/src/tools/calculators.ts | 165 | note | StringLiteral | Commercial BESS is sized to store about 30% of daily solar generation for evening peak shaving and backup. |
| backend/src/tools/calculators.ts | 169 | calcSolar | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 169 | calcSolar | StringLiteral | — |
| backend/src/tools/calculators.ts | 172 | calcSolar | FirstLiteralToken | 12 |
| backend/src/tools/calculators.ts | 174 | calcSolar | StringLiteral | bill |
| backend/src/tools/calculators.ts | 174 | calcSolar | StringLiteral | Estimated savings / month |
| backend/src/tools/calculators.ts | 174 | calcSolar | StringLiteral | Energy value / month (at your tariff) |
| backend/src/tools/calculators.ts | 175 | calcSolar | StringLiteral | bill |
| backend/src/tools/calculators.ts | 175 | calcSolar | StringLiteral | Estimated savings / year |
| backend/src/tools/calculators.ts | 175 | calcSolar | StringLiteral | Energy value / year |
| backend/src/tools/calculators.ts | 191 | TURBINE_SIZES | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 191 | TURBINE_SIZES | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 191 | TURBINE_SIZES | FirstLiteralToken | 3 |
| backend/src/tools/calculators.ts | 191 | TURBINE_SIZES | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 191 | TURBINE_SIZES | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 191 | TURBINE_SIZES | FirstLiteralToken | 20 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 20 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 30 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 50 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 250 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 500 |
| backend/src/tools/calculators.ts | 192 | TURBINE_SIZES | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 222 | cf | FirstLiteralToken | 0.33 |
| backend/src/tools/calculators.ts | 222 | cf | FirstLiteralToken | 0.001 |
| backend/src/tools/calculators.ts | 222 | cf | FirstLiteralToken | 3 |
| backend/src/tools/calculators.ts | 223 | perKw | FirstLiteralToken | 720 |
| backend/src/tools/calculators.ts | 228 | count | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 230 | calcWind | StringLiteral | bill |
| backend/src/tools/calculators.ts | 237 | top | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 250 | diameter | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 250 | diameter | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 250 | diameter | FirstLiteralToken | 285 |
| backend/src/tools/calculators.ts | 251 | hub | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 251 | hub | StringLiteral | 12–18 m |
| backend/src/tools/calculators.ts | 251 | hub | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 251 | hub | StringLiteral | 20–30 m |
| backend/src/tools/calculators.ts | 251 | hub | StringLiteral | 40–60 m |
| backend/src/tools/calculators.ts | 253 | solarKw | FirstLiteralToken | 120 |
| backend/src/tools/calculators.ts | 255 | solarEquivalent | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 255 | solarEquivalent | FirstLiteralToken | 0.5 |
| backend/src/tools/calculators.ts | 255 | solarEquivalent | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 255 | solarEquivalent | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 258 | bessValue | StringLiteral | — |
| backend/src/tools/calculators.ts | 259 | bessLabel | StringLiteral | Battery storage not included |
| backend/src/tools/calculators.ts | 261 | daily | FirstLiteralToken | 30 |
| backend/src/tools/calculators.ts | 263 | calcWind | StringLiteral | home |
| backend/src/tools/calculators.ts | 264 | calcWind | FirstLiteralToken | 2.5 |
| backend/src/tools/calculators.ts | 264 | calcWind | FirstLiteralToken | 0.4 |
| backend/src/tools/calculators.ts | 264 | calcWind | FirstLiteralToken | 2.5 |
| backend/src/tools/calculators.ts | 264 | calcWind | FirstLiteralToken | 2.5 |
| backend/src/tools/calculators.ts | 265 | calcWind | TemplateHead | Recommended BESS · ~ |
| backend/src/tools/calculators.ts | 265 | calcWind | FirstLiteralToken | 0.9 |
| backend/src/tools/calculators.ts | 265 | calcWind | LastTemplateToken |  hrs at 1 kW |
| backend/src/tools/calculators.ts | 267 | calcWind | FirstLiteralToken | 0.3 |
| backend/src/tools/calculators.ts | 268 | calcWind | FirstLiteralToken | 500 |
| backend/src/tools/calculators.ts | 268 | calcWind | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 268 | calcWind | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 268 | calcWind | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 268 | calcWind | FirstLiteralToken | 50 |
| backend/src/tools/calculators.ts | 268 | calcWind | FirstLiteralToken | 50 |
| backend/src/tools/calculators.ts | 269 | calcWind | TemplateHead | Recommended BESS ·  |
| backend/src/tools/calculators.ts | 269 | calcWind | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 269 | calcWind | LastTemplateToken |  kW, 2-hour |
| backend/src/tools/calculators.ts | 271 | calcWind | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 271 | calcWind | TemplateHead |  |
| backend/src/tools/calculators.ts | 271 | calcWind | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 271 | calcWind | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 271 | calcWind | StringLiteral |  |
| backend/src/tools/calculators.ts | 271 | calcWind | LastTemplateToken |  MWh |
| backend/src/tools/calculators.ts | 271 | calcWind | TemplateHead |  |
| backend/src/tools/calculators.ts | 271 | calcWind | LastTemplateToken |  kWh |
| backend/src/tools/calculators.ts | 275 | verdict | FirstLiteralToken | 4.5 |
| backend/src/tools/calculators.ts | 277 | verdict | StringLiteral | lo |
| backend/src/tools/calculators.ts | 278 | verdict | StringLiteral | Low-wind site. Wind alone will not pay back well here — a solar–wind hybrid is the better choice, with wind adding night and monsoon generation. |
| backend/src/tools/calculators.ts | 280 | verdict | FirstLiteralToken | 5.5 |
| backend/src/tools/calculators.ts | 282 | verdict | StringLiteral | mid |
| backend/src/tools/calculators.ts | 283 | verdict | StringLiteral | Moderate wind. Wind works best paired with solar and a battery for steadier round-the-clock power. |
| backend/src/tools/calculators.ts | 286 | verdict | StringLiteral | hi |
| backend/src/tools/calculators.ts | 287 | verdict | StringLiteral | Good wind resource. A standalone wind system is viable; adding solar and storage maximises savings. |
| backend/src/tools/calculators.ts | 291 | calcWind | TemplateHead |  |
| backend/src/tools/calculators.ts | 291 | calcWind | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 291 | calcWind | TemplateHead |  |
| backend/src/tools/calculators.ts | 291 | calcWind | LastTemplateToken |  ×  |
| backend/src/tools/calculators.ts | 291 | calcWind | StringLiteral |  |
| backend/src/tools/calculators.ts | 291 | calcWind | TemplateMiddle |  |
| backend/src/tools/calculators.ts | 291 | calcWind | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 292 | calcWind | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 292 | calcWind | StringLiteral | Recommended turbines |
| backend/src/tools/calculators.ts | 292 | calcWind | StringLiteral | Recommended turbine size |
| backend/src/tools/calculators.ts | 295 | calcWind | FirstLiteralToken | 12 |
| backend/src/tools/calculators.ts | 296 | calcWind | TemplateHead | ~ |
| backend/src/tools/calculators.ts | 296 | calcWind | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 296 | calcWind | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 296 | calcWind | LastTemplateToken |  m |
| backend/src/tools/calculators.ts | 297 | calcWind | TemplateHead | Rotor diameter · tower  |
| backend/src/tools/calculators.ts | 297 | calcWind | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 298 | calcWind | TemplateHead |  |
| backend/src/tools/calculators.ts | 298 | calcWind | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 298 | calcWind | LastTemplateToken | % |
| backend/src/tools/calculators.ts | 309 | CHEMISTRY | FirstLiteralToken | 0.9 |
| backend/src/tools/calculators.ts | 309 | CHEMISTRY | FirstLiteralToken | 0.9 |
| backend/src/tools/calculators.ts | 309 | CHEMISTRY | StringLiteral | 10–15 yrs |
| backend/src/tools/calculators.ts | 309 | CHEMISTRY | StringLiteral | ~6,000 cycles |
| backend/src/tools/calculators.ts | 309 | CHEMISTRY | FirstLiteralToken | 0.5 |
| backend/src/tools/calculators.ts | 310 | CHEMISTRY | FirstLiteralToken | 0.5 |
| backend/src/tools/calculators.ts | 310 | CHEMISTRY | FirstLiteralToken | 0.85 |
| backend/src/tools/calculators.ts | 310 | CHEMISTRY | StringLiteral | 3–5 yrs |
| backend/src/tools/calculators.ts | 310 | CHEMISTRY | StringLiteral | ~1,200 cycles |
| backend/src/tools/calculators.ts | 310 | CHEMISTRY | FirstLiteralToken | 0.15 |
| backend/src/tools/calculators.ts | 349 | roundSolar | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 349 | roundSolar | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 349 | roundSolar | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 349 | roundSolar | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 349 | roundSolar | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 349 | roundSolar | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 353 | pickWind | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 353 | pickWind | StringLiteral | — |
| backend/src/tools/calculators.ts | 353 | pickWind | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 353 | pickWind | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 353 | pickWind | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 354 | small | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 354 | small | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 354 | small | FirstLiteralToken | 3 |
| backend/src/tools/calculators.ts | 354 | small | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 354 | small | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 354 | small | FirstLiteralToken | 20 |
| backend/src/tools/calculators.ts | 356 | pickWind | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 357 | unit | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 357 | unit | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 357 | unit | FirstLiteralToken | 500 |
| backend/src/tools/calculators.ts | 359 | pickWind | TemplateHead |  |
| backend/src/tools/calculators.ts | 359 | pickWind | TemplateMiddle |  ×  |
| backend/src/tools/calculators.ts | 359 | pickWind | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 363 | kw | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 363 | kw | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 364 | pct | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 369 | cap | FirstLiteralToken | 1.15 |
| backend/src/tools/calculators.ts | 370 | pNeed | FirstLiteralToken | 1.25 |
| backend/src/tools/calculators.ts | 370 | pNeed | FirstLiteralToken | 5.5 |
| backend/src/tools/calculators.ts | 371 | pcs | FirstLiteralToken | 20 |
| backend/src/tools/calculators.ts | 371 | pcs | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 371 | pcs | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 371 | pcs | FirstLiteralToken | 5 |
| backend/src/tools/calculators.ts | 372 | voltage | FirstLiteralToken | 15 |
| backend/src/tools/calculators.ts | 372 | voltage | FirstLiteralToken | 48 |
| backend/src/tools/calculators.ts | 372 | voltage | FirstLiteralToken | 250 |
| backend/src/tools/calculators.ts | 372 | voltage | FirstLiteralToken | 512 |
| backend/src/tools/calculators.ts | 372 | voltage | FirstLiteralToken | 768 |
| backend/src/tools/calculators.ts | 376 | calcBattery | StringLiteral | la |
| backend/src/tools/calculators.ts | 377 | n | FirstLiteralToken | 2.4 |
| backend/src/tools/calculators.ts | 378 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 378 | calcBattery | LastTemplateToken |  × 12 V 200 Ah |
| backend/src/tools/calculators.ts | 379 | calcBattery | StringLiteral | Lead-acid batteries (2.4 kWh each) |
| backend/src/tools/calculators.ts | 380 | calcBattery | FirstLiteralToken | 60 |
| backend/src/tools/calculators.ts | 381 | n | FirstLiteralToken | 5.12 |
| backend/src/tools/calculators.ts | 382 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 382 | calcBattery | LastTemplateToken |  × 5.12 kWh |
| backend/src/tools/calculators.ts | 383 | calcBattery | StringLiteral | Lithium modules (48 V 100 Ah) |
| backend/src/tools/calculators.ts | 384 | calcBattery | FirstLiteralToken | 3000 |
| backend/src/tools/calculators.ts | 385 | n | FirstLiteralToken | 215 |
| backend/src/tools/calculators.ts | 386 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 386 | calcBattery | LastTemplateToken |  × 215 kWh |
| backend/src/tools/calculators.ts | 387 | calcBattery | TemplateHead | Commercial BESS cabinets ( |
| backend/src/tools/calculators.ts | 387 | calcBattery | FirstLiteralToken | 215 |
| backend/src/tools/calculators.ts | 387 | calcBattery | LastTemplateToken |  total) |
| backend/src/tools/calculators.ts | 389 | n | FirstLiteralToken | 5000 |
| backend/src/tools/calculators.ts | 390 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 390 | calcBattery | LastTemplateToken |  × 5 MWh |
| backend/src/tools/calculators.ts | 391 | calcBattery | StringLiteral | Utility BESS containers |
| backend/src/tools/calculators.ts | 394 | cfw | FirstLiteralToken | 0.33 |
| backend/src/tools/calculators.ts | 394 | cfw | FirstLiteralToken | 0.001 |
| backend/src/tools/calculators.ts | 394 | cfw | FirstLiteralToken | 3 |
| backend/src/tools/calculators.ts | 395 | windPerKwDay | FirstLiteralToken | 24 |
| backend/src/tools/calculators.ts | 396 | share | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 402 | solarK | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 403 | windK | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 404 | calcBattery | StringLiteral | solar |
| backend/src/tools/calculators.ts | 404 | calcBattery | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 405 | calcBattery | StringLiteral | wind |
| backend/src/tools/calculators.ts | 407 | calcBattery | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 407 | calcBattery | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 411 | sP | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 415 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 415 | calcBattery | LastTemplateToken | p solar |
| backend/src/tools/calculators.ts | 416 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 416 | calcBattery | LastTemplateToken |  wind |
| backend/src/tools/calculators.ts | 419 | plantLabel | StringLiteral | solar |
| backend/src/tools/calculators.ts | 420 | plantLabel | TemplateHead | Suggested solar plant ·  |
| backend/src/tools/calculators.ts | 421 | plantLabel | TemplateHead |  |
| backend/src/tools/calculators.ts | 421 | plantLabel | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 421 | plantLabel | LastTemplateToken | p daytime load +  |
| backend/src/tools/calculators.ts | 421 | plantLabel | StringLiteral |  |
| backend/src/tools/calculators.ts | 422 | plantLabel | TemplateMiddle |  |
| backend/src/tools/calculators.ts | 422 | plantLabel | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 422 | plantLabel | LastTemplateToken | p battery charging |
| backend/src/tools/calculators.ts | 423 | plantLabel | StringLiteral | wind |
| backend/src/tools/calculators.ts | 424 | plantLabel | TemplateHead | Suggested wind plant · at  |
| backend/src/tools/calculators.ts | 424 | plantLabel | TemplateMiddle |  m/s ( |
| backend/src/tools/calculators.ts | 424 | plantLabel | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 424 | plantLabel | LastTemplateToken | % capacity factor) |
| backend/src/tools/calculators.ts | 425 | plantLabel | TemplateHead | Suggested hybrid plant ·  |
| backend/src/tools/calculators.ts | 425 | plantLabel | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 425 | plantLabel | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 425 | plantLabel | TemplateMiddle | % solar /  |
| backend/src/tools/calculators.ts | 426 | plantLabel | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 427 | plantLabel | LastTemplateToken | % wind energy |
| backend/src/tools/calculators.ts | 430 | recharge | StringLiteral | solar |
| backend/src/tools/calculators.ts | 431 | recharge | TemplateHead |  |
| backend/src/tools/calculators.ts | 431 | recharge | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 431 | recharge | LastTemplateToken | p solar |
| backend/src/tools/calculators.ts | 432 | recharge | StringLiteral | wind |
| backend/src/tools/calculators.ts | 434 | recharge | TemplateHead |  |
| backend/src/tools/calculators.ts | 434 | recharge | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 434 | recharge | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 434 | recharge | TemplateMiddle | p solar +  |
| backend/src/tools/calculators.ts | 436 | recharge | LastTemplateToken |  wind |
| backend/src/tools/calculators.ts | 441 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 441 | calcBattery | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 441 | calcBattery | LastTemplateToken |  sq ft |
| backend/src/tools/calculators.ts | 442 | calcBattery | TemplateHead | Solar rooftop space · or ~ |
| backend/src/tools/calculators.ts | 442 | calcBattery | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 442 | calcBattery | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 442 | calcBattery | FirstLiteralToken | 250 |
| backend/src/tools/calculators.ts | 442 | calcBattery | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 442 | calcBattery | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 442 | calcBattery | TemplateMiddle |  acre open land |
| backend/src/tools/calculators.ts | 443 | calcBattery | StringLiteral |  · plus wind turbines |
| backend/src/tools/calculators.ts | 443 | calcBattery | StringLiteral |  |
| backend/src/tools/calculators.ts | 444 | calcBattery | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 446 | d | FirstLiteralToken | 4 |
| backend/src/tools/calculators.ts | 446 | d | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 446 | d | FirstLiteralToken | 285 |
| backend/src/tools/calculators.ts | 447 | calcBattery | TemplateHead | ~ |
| backend/src/tools/calculators.ts | 447 | calcBattery | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 447 | calcBattery | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 447 | calcBattery | LastTemplateToken |  m rotor |
| backend/src/tools/calculators.ts | 448 | calcBattery | TemplateHead | Each turbine · tower  |
| backend/src/tools/calculators.ts | 449 | calcBattery | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 449 | calcBattery | StringLiteral | 12–18 m |
| backend/src/tools/calculators.ts | 449 | calcBattery | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 449 | calcBattery | StringLiteral | 20–30 m |
| backend/src/tools/calculators.ts | 449 | calcBattery | StringLiteral | 40–60 m |
| backend/src/tools/calculators.ts | 450 | calcBattery | TemplateMiddle |  |
| backend/src/tools/calculators.ts | 450 | calcBattery | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 450 | calcBattery | StringLiteral |  · space turbines ~5 rotor widths apart |
| backend/src/tools/calculators.ts | 450 | calcBattery | StringLiteral |  |
| backend/src/tools/calculators.ts | 450 | calcBattery | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 456 | solarAvail | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 456 | solarAvail | FirstLiteralToken | 0.67 |
| backend/src/tools/calculators.ts | 456 | solarAvail | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 456 | solarAvail | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 457 | windAvail | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 457 | windAvail | FirstLiteralToken | 24 |
| backend/src/tools/calculators.ts | 457 | windAvail | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 457 | windAvail | FirstLiteralToken | 24 |
| backend/src/tools/calculators.ts | 457 | windAvail | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 462 | fh | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 462 | fh | StringLiteral | — |
| backend/src/tools/calculators.ts | 462 | fh | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 462 | fh | TemplateHead |  |
| backend/src/tools/calculators.ts | 462 | fh | FirstLiteralToken | 60 |
| backend/src/tools/calculators.ts | 462 | fh | LastTemplateToken |  min |
| backend/src/tools/calculators.ts | 462 | fh | TemplateHead | ~ |
| backend/src/tools/calculators.ts | 462 | fh | FirstLiteralToken | 10 |
| backend/src/tools/calculators.ts | 462 | fh | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 462 | fh | LastTemplateToken |  hrs |
| backend/src/tools/calculators.ts | 464 | tPlant | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 465 | tGrid | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 469 | limit | TemplateHead | limited by  |
| backend/src/tools/calculators.ts | 470 | limit | TemplateHead | inverter/charger rating ( |
| backend/src/tools/calculators.ts | 470 | limit | LastTemplateToken | ) |
| backend/src/tools/calculators.ts | 470 | limit | TemplateHead | battery charge rate ( |
| backend/src/tools/calculators.ts | 470 | limit | LastTemplateToken | C) |
| backend/src/tools/calculators.ts | 471 | limit | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 472 | limit | TemplateHead | at ~ |
| backend/src/tools/calculators.ts | 472 | limit | LastTemplateToken |  average surplus from the plant |
| backend/src/tools/calculators.ts | 474 | srcName | StringLiteral | solar |
| backend/src/tools/calculators.ts | 474 | srcName | StringLiteral | solar |
| backend/src/tools/calculators.ts | 474 | srcName | StringLiteral | wind |
| backend/src/tools/calculators.ts | 474 | srcName | StringLiteral | wind |
| backend/src/tools/calculators.ts | 474 | srcName | StringLiteral | solar + wind |
| backend/src/tools/calculators.ts | 475 | fits | StringLiteral |  |
| backend/src/tools/calculators.ts | 476 | calcBattery | StringLiteral | solar |
| backend/src/tools/calculators.ts | 477 | calcBattery | FirstLiteralToken | 6.5 |
| backend/src/tools/calculators.ts | 477 | calcBattery | StringLiteral |  · fits in one sunny day ✓ |
| backend/src/tools/calculators.ts | 477 | calcBattery | StringLiteral |  · needs more than one sunny day — add solar or a bigger charger |
| backend/src/tools/calculators.ts | 480 | lowWind | StringLiteral | solar |
| backend/src/tools/calculators.ts | 480 | lowWind | FirstLiteralToken | 4.5 |
| backend/src/tools/calculators.ts | 483 | note | TemplateHead | Formula:  |
| backend/src/tools/calculators.ts | 483 | note | TemplateMiddle |  kW ×  |
| backend/src/tools/calculators.ts | 483 | note | TemplateMiddle |  h ×  |
| backend/src/tools/calculators.ts | 483 | note | FirstLiteralToken | 100 |
| backend/src/tools/calculators.ts | 483 | note | TemplateMiddle | % load =  |
| backend/src/tools/calculators.ts | 483 | note | LastTemplateToken |  used.  |
| backend/src/tools/calculators.ts | 484 | note | TemplateHead | Divided by  |
| backend/src/tools/calculators.ts | 484 | note | TemplateMiddle |  usable depth of discharge and  |
| backend/src/tools/calculators.ts | 484 | note | TemplateMiddle |  efficiency, plus 15% ageing margin =  |
| backend/src/tools/calculators.ts | 484 | note | LastTemplateToken | .  |
| backend/src/tools/calculators.ts | 485 | note | FirstTemplateToken | Inverter/PCS is sized for the larger of 1.25 × load (motor starts) and the power needed to refill the battery in ~5.5 sun hours.  |
| backend/src/tools/calculators.ts | 486 | note | TemplateHead | Charging time =  |
| backend/src/tools/calculators.ts | 486 | note | TemplateMiddle |  kWh to refill ÷ charging power (the lowest of plant surplus, inverter rating and the battery's safe charge rate of  |
| backend/src/tools/calculators.ts | 487 | note | StringLiteral | lfp |
| backend/src/tools/calculators.ts | 487 | note | StringLiteral | 0.5C |
| backend/src/tools/calculators.ts | 487 | note | StringLiteral | 0.15C |
| backend/src/tools/calculators.ts | 488 | note | LastTemplateToken | ).  |
| backend/src/tools/calculators.ts | 489 | note | TemplateHead | Plant must supply  |
| backend/src/tools/calculators.ts | 489 | note | TemplateMiddle |  kWh a day ( |
| backend/src/tools/calculators.ts | 489 | note | TemplateMiddle |  kWh daytime load +  |
| backend/src/tools/calculators.ts | 489 | note | LastTemplateToken |  kWh to refill the battery).  |
| backend/src/tools/calculators.ts | 490 | note | TemplateHead | Solar gives ~4 units per kWp per day; wind gives ~ |
| backend/src/tools/calculators.ts | 490 | note | FirstLiteralToken | 1 |
| backend/src/tools/calculators.ts | 490 | note | TemplateMiddle |  units per kW per day at  |
| backend/src/tools/calculators.ts | 490 | note | LastTemplateToken |  m/s. |
| backend/src/tools/calculators.ts | 491 | note | StringLiteral |  Low wind at this site: a bigger solar share will cost less. |
| backend/src/tools/calculators.ts | 491 | note | StringLiteral |  |
| backend/src/tools/calculators.ts | 495 | calcBattery | StringLiteral |  +  |
| backend/src/tools/calculators.ts | 495 | calcBattery | StringLiteral | — |
| backend/src/tools/calculators.ts | 499 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 499 | calcBattery | FirstLiteralToken | 1000 |
| backend/src/tools/calculators.ts | 499 | calcBattery | LastTemplateToken |  Ah |
| backend/src/tools/calculators.ts | 500 | calcBattery | TemplateHead | Battery bank at  |
| backend/src/tools/calculators.ts | 500 | calcBattery | LastTemplateToken |  V DC |
| backend/src/tools/calculators.ts | 507 | calcBattery | TemplateHead | Charging time from  |
| backend/src/tools/calculators.ts | 507 | calcBattery | TemplateMiddle |  ·  |
| backend/src/tools/calculators.ts | 507 | calcBattery | TemplateMiddle |  |
| backend/src/tools/calculators.ts | 507 | calcBattery | LastTemplateToken |  |
| backend/src/tools/calculators.ts | 509 | calcBattery | TemplateHead | Charging time from grid / DG at  |
| backend/src/tools/calculators.ts | 509 | calcBattery | LastTemplateToken |  (0–100%) |
| backend/src/tools/calculators.ts | 510 | calcBattery | TemplateHead |  |
| backend/src/tools/calculators.ts | 510 | calcBattery | FirstLiteralToken | 0 |
| backend/src/tools/calculators.ts | 510 | calcBattery | FirstLiteralToken | 2 |
| backend/src/tools/calculators.ts | 510 | calcBattery | LastTemplateToken |  C |
| backend/src/tools/calculators.ts | 512 | calcBattery | TemplateHead | Expected battery life ·  |
| backend/src/tools/calculators.ts | 512 | calcBattery | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 13 | POLES | StringLiteral | SP |
| backend/src/tools/panelDesigner.ts | 13 | POLES | StringLiteral | DP |
| backend/src/tools/panelDesigner.ts | 13 | POLES | StringLiteral | TP |
| backend/src/tools/panelDesigner.ts | 13 | POLES | StringLiteral | TPN |
| backend/src/tools/panelDesigner.ts | 13 | POLES | StringLiteral | FP |
| backend/src/tools/panelDesigner.ts | 14 | FEEDER_TYPES | StringLiteral | MCB |
| backend/src/tools/panelDesigner.ts | 14 | FEEDER_TYPES | StringLiteral | MCCB |
| backend/src/tools/panelDesigner.ts | 14 | FEEDER_TYPES | StringLiteral | Motor |
| backend/src/tools/panelDesigner.ts | 23 | EXAMPLE_FEEDER | StringLiteral | MCB |
| backend/src/tools/panelDesigner.ts | 23 | EXAMPLE_FEEDER | StringLiteral | TPN |
| backend/src/tools/panelDesigner.ts | 23 | EXAMPLE_FEEDER | FirstLiteralToken | 32 |
| backend/src/tools/panelDesigner.ts | 23 | EXAMPLE_FEEDER | FirstLiteralToken | 4 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 6 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 16 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 20 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 25 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 32 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 40 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 50 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 63 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 80 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 125 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 160 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 200 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 250 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 320 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 400 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 500 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 630 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 800 |
| backend/src/tools/panelDesigner.ts | 27 | STD | FirstLiteralToken | 1000 |
| backend/src/tools/panelDesigner.ts | 28 | STD | FirstLiteralToken | 1250 |
| backend/src/tools/panelDesigner.ts | 28 | STD | FirstLiteralToken | 1600 |
| backend/src/tools/panelDesigner.ts | 28 | STD | FirstLiteralToken | 2000 |
| backend/src/tools/panelDesigner.ts | 28 | STD | FirstLiteralToken | 2500 |
| backend/src/tools/panelDesigner.ts | 28 | STD | FirstLiteralToken | 3200 |
| backend/src/tools/panelDesigner.ts | 28 | STD | FirstLiteralToken | 4000 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 20 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 5 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 25 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 5 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 25 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 30 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 40 |
| backend/src/tools/panelDesigner.ts | 34 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 50 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 60 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 80 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 35 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 15 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 3 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 20 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 3 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 20 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 5 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 25 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 5 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 25 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 30 |
| backend/src/tools/panelDesigner.ts | 38 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 40 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 50 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 60 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 80 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 39 | BARS | FirstLiteralToken | 10 |
| backend/src/tools/panelDesigner.ts | 44 | DENSITY | FirstLiteralToken | 0.8 |
| backend/src/tools/panelDesigner.ts | 44 | DENSITY | FirstLiteralToken | 1.6 |
| backend/src/tools/panelDesigner.ts | 46 | inr | TemplateHead | ₹ |
| backend/src/tools/panelDesigner.ts | 46 | inr | StringLiteral | en-IN |
| backend/src/tools/panelDesigner.ts | 46 | inr | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 48 | threePhase | StringLiteral | TP |
| backend/src/tools/panelDesigner.ts | 48 | threePhase | StringLiteral | TPN |
| backend/src/tools/panelDesigner.ts | 48 | threePhase | StringLiteral | FP |
| backend/src/tools/panelDesigner.ts | 66 | f | FirstLiteralToken | 25 |
| backend/src/tools/panelDesigner.ts | 67 | kg | FirstLiteralToken | 1000000 |
| backend/src/tools/panelDesigner.ts | 67 | kg | FirstLiteralToken | 7.85 |
| backend/src/tools/panelDesigner.ts | 69 | glandW | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 69 | glandW | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 70 | glandD | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 70 | glandD | FirstLiteralToken | 60 |
| backend/src/tools/panelDesigner.ts | 72 | glandCount | StringLiteral | floor |
| backend/src/tools/panelDesigner.ts | 72 | glandCount | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 72 | glandCount | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 73 | cutout | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 73 | cutout | FirstLiteralToken | 40 |
| backend/src/tools/panelDesigner.ts | 73 | cutout | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 73 | cutout | FirstLiteralToken | 40 |
| backend/src/tools/panelDesigner.ts | 76 | rows | StringLiteral | Body: back |
| backend/src/tools/panelDesigner.ts | 76 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 76 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 77 | rows | StringLiteral | Body: 2 sides |
| backend/src/tools/panelDesigner.ts | 77 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 77 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 77 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 79 | rows | StringLiteral | Body: top and bottom |
| backend/src/tools/panelDesigner.ts | 80 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 80 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 80 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 83 | rows | TemplateHead |  |
| backend/src/tools/panelDesigner.ts | 83 | rows | TemplateMiddle |  door |
| backend/src/tools/panelDesigner.ts | 83 | rows | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 83 | rows | StringLiteral | s |
| backend/src/tools/panelDesigner.ts | 83 | rows | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 83 | rows | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 84 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 84 | rows | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 87 | rows | StringLiteral | Mounting plate |
| backend/src/tools/panelDesigner.ts | 88 | rows | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 88 | rows | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 88 | rows | FirstLiteralToken | 40 |
| backend/src/tools/panelDesigner.ts | 88 | rows | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 88 | rows | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 88 | rows | FirstLiteralToken | 40 |
| backend/src/tools/panelDesigner.ts | 91 | rows | TemplateHead |  |
| backend/src/tools/panelDesigner.ts | 91 | rows | TemplateMiddle |  gland plate |
| backend/src/tools/panelDesigner.ts | 91 | rows | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 91 | rows | StringLiteral | s |
| backend/src/tools/panelDesigner.ts | 91 | rows | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 91 | rows | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 96 | sheetWeight | StringLiteral | floor |
| backend/src/tools/panelDesigner.ts | 97 | sheetWeight | StringLiteral | Base frame (100 mm) |
| backend/src/tools/panelDesigner.ts | 97 | sheetWeight | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 97 | sheetWeight | FirstLiteralToken | 150 |
| backend/src/tools/panelDesigner.ts | 108 | rating | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 109 | qty | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 109 | qty | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 115 | feederLoad | StringLiteral | Motor |
| backend/src/tools/panelDesigner.ts | 117 | feederLoad | FirstLiteralToken | 1.4 |
| backend/src/tools/panelDesigner.ts | 117 | feederLoad | FirstLiteralToken | 5 |
| backend/src/tools/panelDesigner.ts | 118 | feederLoad | FirstLiteralToken | 1.25 |
| backend/src/tools/panelDesigner.ts | 125 | perPhase | FirstLiteralToken | 3 |
| backend/src/tools/panelDesigner.ts | 130 | feederLoad | StringLiteral | TPN |
| backend/src/tools/panelDesigner.ts | 130 | feederLoad | StringLiteral | FP |
| backend/src/tools/panelDesigner.ts | 139 | pickBusbar | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 139 | pickBusbar | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 139 | pickBusbar | FirstLiteralToken | 3 |
| backend/src/tools/panelDesigner.ts | 139 | pickBusbar | FirstLiteralToken | 4 |
| backend/src/tools/panelDesigner.ts | 142 | pickBusbar | FirstLiteralToken | 1e-9 |
| backend/src/tools/panelDesigner.ts | 173 | connected | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 174 | demand | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 174 | demand | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 178 | incomer | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 180 | kind | FirstLiteralToken | 63 |
| backend/src/tools/panelDesigner.ts | 180 | kind | StringLiteral | MCB / isolator |
| backend/src/tools/panelDesigner.ts | 180 | kind | FirstLiteralToken | 630 |
| backend/src/tools/panelDesigner.ts | 180 | kind | StringLiteral | MCCB |
| backend/src/tools/panelDesigner.ts | 180 | kind | StringLiteral | ACB |
| backend/src/tools/panelDesigner.ts | 184 | neutralBar | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 186 | minDepth | StringLiteral | ACB |
| backend/src/tools/panelDesigner.ts | 186 | minDepth | FirstLiteralToken | 400 |
| backend/src/tools/panelDesigner.ts | 186 | minDepth | FirstLiteralToken | 250 |
| backend/src/tools/panelDesigner.ts | 186 | minDepth | FirstLiteralToken | 250 |
| backend/src/tools/panelDesigner.ts | 186 | minDepth | StringLiteral | MCCB |
| backend/src/tools/panelDesigner.ts | 186 | minDepth | FirstLiteralToken | 200 |
| backend/src/tools/panelDesigner.ts | 186 | minDepth | FirstLiteralToken | 150 |
| backend/src/tools/panelDesigner.ts | 191 | recommend | StringLiteral | 4P |
| backend/src/tools/panelDesigner.ts | 191 | recommend | StringLiteral | 3P |
| backend/src/tools/panelDesigner.ts | 197 | recommend | StringLiteral | al |
| backend/src/tools/panelDesigner.ts | 197 | recommend | StringLiteral | Al |
| backend/src/tools/panelDesigner.ts | 197 | recommend | StringLiteral | Cu |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | TemplateHead |  |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | TemplateHead |  |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | LastTemplateToken |  ×  |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | TemplateMiddle |  |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | TemplateMiddle |  ×  |
| backend/src/tools/panelDesigner.ts | 204 | describeBusbar | LastTemplateToken |  mm |
| backend/src/tools/panelDesigner.ts | 244 | sizeOk | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 244 | sizeOk | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 244 | sizeOk | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 244 | sizeOk | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 245 | qty | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 245 | qty | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 249 | calcPanel | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 249 | calcPanel | FirstLiteralToken | 0.8 |
| backend/src/tools/panelDesigner.ts | 249 | calcPanel | FirstLiteralToken | 4 |
| backend/src/tools/panelDesigner.ts | 251 | calcPanel | TemplateHead | Sheet thickness  |
| backend/src/tools/panelDesigner.ts | 251 | calcPanel | LastTemplateToken |  mm is outside the usual 0.8–4 mm. Check the value is in mm. |
| backend/src/tools/panelDesigner.ts | 254 | calcPanel | StringLiteral | wall |
| backend/src/tools/panelDesigner.ts | 254 | calcPanel | FirstLiteralToken | 1400 |
| backend/src/tools/panelDesigner.ts | 255 | calcPanel | TemplateHead | A wall panel  |
| backend/src/tools/panelDesigner.ts | 255 | calcPanel | LastTemplateToken |  mm high is unusual. Consider floor mounting. |
| backend/src/tools/panelDesigner.ts | 257 | calcPanel | FirstLiteralToken | 200 |
| backend/src/tools/panelDesigner.ts | 257 | calcPanel | FirstLiteralToken | 200 |
| backend/src/tools/panelDesigner.ts | 258 | calcPanel | StringLiteral | Height or width below 200 mm is very small for a panel. Check the value is in mm. |
| backend/src/tools/panelDesigner.ts | 263 | net | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 266 | calcPanel | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 266 | calcPanel | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 266 | calcPanel | FirstLiteralToken | 2 |
| backend/src/tools/panelDesigner.ts | 267 | calcPanel | TemplateHead | Wastage factor  |
| backend/src/tools/panelDesigner.ts | 267 | calcPanel | LastTemplateToken |  is outside 1.0–2.0. 1.2–1.5 is typical. |
| backend/src/tools/panelDesigner.ts | 269 | rateMissing | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 271 | calcPanel | StringLiteral | Fabrication rate not entered. Fabrication cost and price will be understated. |
| backend/src/tools/panelDesigner.ts | 274 | billed | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 274 | billed | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 274 | billed | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 275 | fabCost | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 279 | calcPanel | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 279 | calcPanel | FirstLiteralToken | 0.4 |
| backend/src/tools/panelDesigner.ts | 279 | calcPanel | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 281 | calcPanel | TemplateHead | Diversity  |
| backend/src/tools/panelDesigner.ts | 281 | calcPanel | LastTemplateToken |  is outside 0.4–1.0. 0.6–0.8 is typical for distribution boards. |
| backend/src/tools/panelDesigner.ts | 287 | calcPanel | TemplateHead | Depth  |
| backend/src/tools/panelDesigner.ts | 287 | calcPanel | TemplateMiddle |  mm may be less than the deepest device ( |
| backend/src/tools/panelDesigner.ts | 287 | calcPanel | TemplateMiddle |   |
| backend/src/tools/panelDesigner.ts | 287 | calcPanel | TemplateMiddle |  A needs about  |
| backend/src/tools/panelDesigner.ts | 287 | calcPanel | LastTemplateToken |  mm). Check before cutting sheet. |
| backend/src/tools/panelDesigner.ts | 293 | lineTotal | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 294 | lineTotal | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 295 | lineTotal | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 296 | lineTotal | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 297 | lineTotal | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 300 | profit | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 300 | profit | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 301 | gst | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 301 | gst | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 302 | sell | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 302 | sell | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 303 | withGst | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 303 | withGst | FirstLiteralToken | 100 |
| backend/src/tools/panelDesigner.ts | 307 | calcPanel | FirstLiteralToken | 60 |
| backend/src/tools/panelDesigner.ts | 308 | calcPanel | TemplateHead | Profit  |
| backend/src/tools/panelDesigner.ts | 308 | calcPanel | LastTemplateToken | % is above 60%. Check you haven't typed the selling price. |
| backend/src/tools/panelDesigner.ts | 310 | calcPanel | FirstLiteralToken | 18 |
| backend/src/tools/panelDesigner.ts | 310 | calcPanel | FirstLiteralToken | 12 |
| backend/src/tools/panelDesigner.ts | 310 | calcPanel | FirstLiteralToken | 5 |
| backend/src/tools/panelDesigner.ts | 310 | calcPanel | FirstLiteralToken | 28 |
| backend/src/tools/panelDesigner.ts | 311 | calcPanel | TemplateHead | GST  |
| backend/src/tools/panelDesigner.ts | 311 | calcPanel | LastTemplateToken | % is not a standard slab. Panels are usually 18%. |
| backend/src/tools/panelDesigner.ts | 326 | calcPanel | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 340 | qty | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 340 | qty | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 341 | name | StringLiteral | LT panel |
| backend/src/tools/panelDesigner.ts | 342 | L | TemplateHead | * |
| backend/src/tools/panelDesigner.ts | 342 | L | TemplateMiddle | * |
| backend/src/tools/panelDesigner.ts | 342 | L | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 342 | L | TemplateHead |  ×  |
| backend/src/tools/panelDesigner.ts | 342 | L | LastTemplateToken |  nos |
| backend/src/tools/panelDesigner.ts | 342 | L | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 342 | L | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | TemplateHead | Size:  |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | TemplateMiddle |  H ×  |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | TemplateMiddle |  W ×  |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | TemplateMiddle |  D mm,  |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | StringLiteral | floor |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | StringLiteral | floor |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | StringLiteral | wall |
| backend/src/tools/panelDesigner.ts | 346 | buildSummary | LastTemplateToken |  mounted |
| backend/src/tools/panelDesigner.ts | 347 | buildSummary | TemplateHead | Sheet:  |
| backend/src/tools/panelDesigner.ts | 347 | buildSummary | TemplateMiddle |  mm CRCA,  |
| backend/src/tools/panelDesigner.ts | 347 | buildSummary | TemplateMiddle |  door |
| backend/src/tools/panelDesigner.ts | 347 | buildSummary | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 347 | buildSummary | StringLiteral | s |
| backend/src/tools/panelDesigner.ts | 347 | buildSummary | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 347 | buildSummary | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 348 | buildSummary | TemplateHead | Approx. sheet weight:  |
| backend/src/tools/panelDesigner.ts | 348 | buildSummary | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 348 | buildSummary | LastTemplateToken |  kg per panel |
| backend/src/tools/panelDesigner.ts | 352 | listed | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 352 | listed | FirstLiteralToken | 0 |
| backend/src/tools/panelDesigner.ts | 354 | buildSummary | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 354 | buildSummary | StringLiteral | Outgoing feeders: |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | TemplateHead | •  |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | TemplateMiddle |   |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | TemplateMiddle |   |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | TemplateMiddle |  |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | StringLiteral | Motor |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | StringLiteral |  HP |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | StringLiteral |  A |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | TemplateMiddle |  ×  |
| backend/src/tools/panelDesigner.ts | 356 | buildSummary | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 361 | buildSummary | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 361 | buildSummary | TemplateHead | Incomer:  |
| backend/src/tools/panelDesigner.ts | 361 | buildSummary | TemplateMiddle |  A  |
| backend/src/tools/panelDesigner.ts | 361 | buildSummary | TemplateMiddle | ,  |
| backend/src/tools/panelDesigner.ts | 361 | buildSummary | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 364 | buildSummary | TemplateHead | Busbar:  |
| backend/src/tools/panelDesigner.ts | 364 | buildSummary | TemplateMiddle |   |
| backend/src/tools/panelDesigner.ts | 364 | buildSummary | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 366 | buildSummary | TemplateHead |  (neutral  |
| backend/src/tools/panelDesigner.ts | 366 | buildSummary | TemplateMiddle |  ×  |
| backend/src/tools/panelDesigner.ts | 366 | buildSummary | LastTemplateToken |  mm) |
| backend/src/tools/panelDesigner.ts | 367 | buildSummary | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 373 | buildSummary | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 373 | buildSummary | TemplateHead | Price per panel:  |
| backend/src/tools/panelDesigner.ts | 373 | buildSummary | TemplateMiddle |  + GST  |
| backend/src/tools/panelDesigner.ts | 373 | buildSummary | TemplateMiddle | % =  |
| backend/src/tools/panelDesigner.ts | 373 | buildSummary | LastTemplateToken |  |
| backend/src/tools/panelDesigner.ts | 374 | buildSummary | FirstLiteralToken | 1 |
| backend/src/tools/panelDesigner.ts | 374 | buildSummary | TemplateHead | Total for  |
| backend/src/tools/panelDesigner.ts | 374 | buildSummary | TemplateMiddle |  panels:  |
| backend/src/tools/panelDesigner.ts | 374 | buildSummary | LastTemplateToken |  (incl. GST) |
| backend/src/tools/panelDesigner.ts | 377 | buildSummary | StringLiteral |  |
| backend/src/tools/panelDesigner.ts | 377 | buildSummary | StringLiteral | _Made with Solvix Panel Designer · solvixgroup.in_ |
| backend/src/tools/panelDesigner.ts | 378 | buildSummary | StringLiteral |  ↵  |
| backend/src/account/validation.ts | 6 | propertyType | StringLiteral | home |
| backend/src/account/validation.ts | 6 | propertyType | StringLiteral | biz |
| backend/src/account/validation.ts | 7 | bill | FirstLiteralToken | 500 |
| backend/src/account/validation.ts | 7 | bill | FirstLiteralToken | 500000 |
| backend/src/account/validation.ts | 8 | tariff | FirstLiteralToken | 3 |
| backend/src/account/validation.ts | 8 | tariff | FirstLiteralToken | 12 |
| backend/src/account/validation.ts | 9 | windSpeed | FirstLiteralToken | 3 |
| backend/src/account/validation.ts | 9 | windSpeed | FirstLiteralToken | 9 |
| backend/src/account/validation.ts | 11 | solar | StringLiteral | bill |
| backend/src/account/validation.ts | 11 | solar | StringLiteral | land |
| backend/src/account/validation.ts | 11 | solar | StringLiteral | roof |
| backend/src/account/validation.ts | 11 | solar | StringLiteral | ground |
| backend/src/account/validation.ts | 12 | solar | FirstLiteralToken | 10000000 |
| backend/src/account/validation.ts | 12 | solar | StringLiteral | acre |
| backend/src/account/validation.ts | 12 | solar | StringLiteral | hectare |
| backend/src/account/validation.ts | 12 | solar | StringLiteral | sqft |
| backend/src/account/validation.ts | 12 | solar | StringLiteral | sqm |
| backend/src/account/validation.ts | 12 | solar | StringLiteral | dismil |
| backend/src/account/validation.ts | 13 | solar | StringLiteral | CG |
| backend/src/account/validation.ts | 13 | solar | StringLiteral | UP |
| backend/src/account/validation.ts | 13 | solar | StringLiteral | OT |
| backend/src/account/validation.ts | 16 | wind | StringLiteral | bill |
| backend/src/account/validation.ts | 16 | wind | StringLiteral | size |
| backend/src/account/validation.ts | 16 | wind | FirstLiteralToken | 10000 |
| backend/src/account/validation.ts | 20 | battery | FirstLiteralToken | 0.1 |
| backend/src/account/validation.ts | 20 | battery | FirstLiteralToken | 1000000 |
| backend/src/account/validation.ts | 20 | battery | FirstLiteralToken | 0.5 |
| backend/src/account/validation.ts | 20 | battery | FirstLiteralToken | 24 |
| backend/src/account/validation.ts | 21 | battery | FirstLiteralToken | 30 |
| backend/src/account/validation.ts | 21 | battery | FirstLiteralToken | 100 |
| backend/src/account/validation.ts | 21 | battery | FirstLiteralToken | 0 |
| backend/src/account/validation.ts | 21 | battery | FirstLiteralToken | 12 |
| backend/src/account/validation.ts | 22 | battery | StringLiteral | solar |
| backend/src/account/validation.ts | 22 | battery | StringLiteral | wind |
| backend/src/account/validation.ts | 22 | battery | StringLiteral | hybrid |
| backend/src/account/validation.ts | 22 | battery | FirstLiteralToken | 10 |
| backend/src/account/validation.ts | 22 | battery | FirstLiteralToken | 90 |
| backend/src/account/validation.ts | 23 | battery | StringLiteral | lfp |
| backend/src/account/validation.ts | 23 | battery | StringLiteral | la |
| backend/src/account/validation.ts | 26 | toolSubmission | StringLiteral | tool |
| backend/src/account/validation.ts | 27 | toolSubmission | StringLiteral | solar |
| backend/src/account/validation.ts | 28 | toolSubmission | StringLiteral | wind |
| backend/src/account/validation.ts | 29 | toolSubmission | StringLiteral | battery |
| backend/src/account/validation.ts | 30 | toolSubmission | StringLiteral | panel |
| backend/src/account/validation.ts | 30 | toolSubmission | FirstLiteralToken | 160 |
| backend/src/account/validation.ts | 36 | calculate | StringLiteral | solar |
| backend/src/account/validation.ts | 37 | calculate | StringLiteral | wind |
| backend/src/account/validation.ts | 38 | calculate | StringLiteral | battery |
| backend/src/account/validation.ts | 39 | calculate | StringLiteral | panel |
| backend/src/panels/validation.ts | 3 | cost | FirstLiteralToken | 0 |
| backend/src/panels/validation.ts | 3 | cost | FirstLiteralToken | 1000000000 |
| backend/src/panels/validation.ts | 5 | panelData | FirstLiteralToken | 1 |
| backend/src/panels/validation.ts | 5 | panelData | FirstLiteralToken | 10000 |
| backend/src/panels/validation.ts | 6 | panelData | FirstLiteralToken | 20000 |
| backend/src/panels/validation.ts | 7 | panelData | FirstLiteralToken | 20000 |
| backend/src/panels/validation.ts | 8 | panelData | FirstLiteralToken | 20000 |
| backend/src/panels/validation.ts | 9 | panelData | FirstLiteralToken | 50 |
| backend/src/panels/validation.ts | 10 | panelData | FirstLiteralToken | 1 |
| backend/src/panels/validation.ts | 10 | panelData | FirstLiteralToken | 20 |
| backend/src/panels/validation.ts | 11 | panelData | StringLiteral | wall |
| backend/src/panels/validation.ts | 11 | panelData | StringLiteral | floor |
| backend/src/panels/validation.ts | 12 | panelData | FirstLiteralToken | 1 |
| backend/src/panels/validation.ts | 12 | panelData | FirstLiteralToken | 5 |
| backend/src/panels/validation.ts | 14 | panelData | FirstLiteralToken | 1 |
| backend/src/panels/validation.ts | 15 | panelData | StringLiteral | al |
| backend/src/panels/validation.ts | 15 | panelData | StringLiteral | cu |
| backend/src/panels/validation.ts | 17 | panelData | StringLiteral | MCB |
| backend/src/panels/validation.ts | 17 | panelData | StringLiteral | MCCB |
| backend/src/panels/validation.ts | 17 | panelData | StringLiteral | Motor |
| backend/src/panels/validation.ts | 18 | panelData | StringLiteral | SP |
| backend/src/panels/validation.ts | 18 | panelData | StringLiteral | DP |
| backend/src/panels/validation.ts | 18 | panelData | StringLiteral | TP |
| backend/src/panels/validation.ts | 18 | panelData | StringLiteral | TPN |
| backend/src/panels/validation.ts | 18 | panelData | StringLiteral | FP |
| backend/src/panels/validation.ts | 19 | panelData | FirstLiteralToken | 10000 |
| backend/src/panels/validation.ts | 20 | panelData | FirstLiteralToken | 1 |
| backend/src/panels/validation.ts | 20 | panelData | FirstLiteralToken | 10000 |
| backend/src/panels/validation.ts | 21 | panelData | FirstLiteralToken | 100 |
| backend/src/panels/validation.ts | 23 | panelData | FirstLiteralToken | 0 |
| backend/src/panels/validation.ts | 23 | panelData | FirstLiteralToken | 100 |
| backend/src/panels/validation.ts | 24 | panelData | FirstLiteralToken | 0 |
| backend/src/panels/validation.ts | 24 | panelData | FirstLiteralToken | 100 |
| backend/src/panels/validation.ts | 28 | panelJobInput | FirstLiteralToken | 1 |
| backend/src/panels/validation.ts | 28 | panelJobInput | StringLiteral | Enter a panel design name. |
| backend/src/panels/validation.ts | 28 | panelJobInput | FirstLiteralToken | 160 |
| frontend/src/components/calculator/SolarPanel.tsx | 27 | SolarPanel | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 28 | SolarPanel | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 29 | SolarPanel | StringLiteral | ground |
| frontend/src/components/calculator/SolarPanel.tsx | 30 | SolarPanel | FirstLiteralToken | 3000 |
| frontend/src/components/calculator/SolarPanel.tsx | 31 | SolarPanel | FirstLiteralToken | 6.5 |
| frontend/src/components/calculator/SolarPanel.tsx | 32 | SolarPanel | FirstLiteralToken | 1 |
| frontend/src/components/calculator/SolarPanel.tsx | 33 | SolarPanel | StringLiteral | acre |
| frontend/src/components/calculator/SolarPanel.tsx | 34 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 34 | SolarPanel | StringLiteral | text_CG |
| frontend/src/components/calculator/SolarPanel.tsx | 34 | SolarPanel | StringLiteral | CG |
| frontend/src/components/calculator/SolarPanel.tsx | 37 | submission | StringLiteral | solar |
| frontend/src/components/calculator/SolarPanel.tsx | 41 | description | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 42 | description | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 42 | description | StringLiteral | template_monthly_bill_about_0 |
| frontend/src/components/calculator/SolarPanel.tsx | 42 | description | StringLiteral | monthly bill about {0} |
| frontend/src/components/calculator/SolarPanel.tsx | 43 | description | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 43 | description | StringLiteral | template_0_1_of_2 |
| frontend/src/components/calculator/SolarPanel.tsx | 43 | description | StringLiteral | {0} {1} of {2} |
| frontend/src/components/calculator/SolarPanel.tsx | 43 | description | StringLiteral | roof |
| frontend/src/components/calculator/SolarPanel.tsx | 43 | description | StringLiteral | rooftop |
| frontend/src/components/calculator/SolarPanel.tsx | 43 | description | StringLiteral | open land |
| frontend/src/components/calculator/SolarPanel.tsx | 45 | whatsapp | TemplateHead |  |
| frontend/src/components/calculator/SolarPanel.tsx | 45 | whatsapp | StringLiteral | contact.details |
| frontend/src/components/calculator/SolarPanel.tsx | 45 | whatsapp | TemplateMiddle | ?text= |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | StringLiteral | template_Hi_Solvix_Id_like_a |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | StringLiteral | Hi Solvix, I'd like a free site survey. {0}, {1}. Calculator suggests {2} solar{3}. |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | StringLiteral | Residential |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | StringLiteral | Commercial/Industrial |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | TemplateHead |  with  |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | LastTemplateToken |  BESS |
| frontend/src/components/calculator/SolarPanel.tsx | 46 | whatsapp | StringLiteral |  |
| frontend/src/components/calculator/SolarPanel.tsx | 47 | whatsapp | LastTemplateToken |  |
| frontend/src/components/calculator/SolarPanel.tsx | 50 | SolarPanel | StringLiteral | grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] |
| frontend/src/components/calculator/SolarPanel.tsx | 53 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 53 | SolarPanel | StringLiteral | label_Calculate_by |
| frontend/src/components/calculator/SolarPanel.tsx | 53 | SolarPanel | StringLiteral | Calculate by |
| frontend/src/components/calculator/SolarPanel.tsx | 57 | SolarPanel | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 57 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 57 | SolarPanel | StringLiteral | label_Monthly_bill |
| frontend/src/components/calculator/SolarPanel.tsx | 57 | SolarPanel | StringLiteral | Monthly bill |
| frontend/src/components/calculator/SolarPanel.tsx | 58 | SolarPanel | StringLiteral | land |
| frontend/src/components/calculator/SolarPanel.tsx | 58 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 58 | SolarPanel | StringLiteral | label_Land_roof_area |
| frontend/src/components/calculator/SolarPanel.tsx | 58 | SolarPanel | StringLiteral | Land / roof area |
| frontend/src/components/calculator/SolarPanel.tsx | 63 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 63 | SolarPanel | StringLiteral | label_Property_type |
| frontend/src/components/calculator/SolarPanel.tsx | 63 | SolarPanel | StringLiteral | Property type |
| frontend/src/components/calculator/SolarPanel.tsx | 67 | SolarPanel | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 67 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 67 | SolarPanel | StringLiteral | label_Residential |
| frontend/src/components/calculator/SolarPanel.tsx | 67 | SolarPanel | StringLiteral | Residential |
| frontend/src/components/calculator/SolarPanel.tsx | 68 | SolarPanel | StringLiteral | biz |
| frontend/src/components/calculator/SolarPanel.tsx | 68 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 68 | SolarPanel | StringLiteral | label_Commercial_Industrial |
| frontend/src/components/calculator/SolarPanel.tsx | 68 | SolarPanel | StringLiteral | Commercial / Industrial |
| frontend/src/components/calculator/SolarPanel.tsx | 72 | SolarPanel | StringLiteral | bill |
| frontend/src/components/calculator/SolarPanel.tsx | 74 | SolarPanel | StringLiteral | solar-bill |
| frontend/src/components/calculator/SolarPanel.tsx | 75 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 75 | SolarPanel | StringLiteral | label_Average_monthly_electricity_bill |
| frontend/src/components/calculator/SolarPanel.tsx | 75 | SolarPanel | StringLiteral | Average monthly electricity bill |
| frontend/src/components/calculator/SolarPanel.tsx | 77 | SolarPanel | FirstLiteralToken | 500 |
| frontend/src/components/calculator/SolarPanel.tsx | 78 | SolarPanel | FirstLiteralToken | 500000 |
| frontend/src/components/calculator/SolarPanel.tsx | 79 | SolarPanel | FirstLiteralToken | 500 |
| frontend/src/components/calculator/SolarPanel.tsx | 85 | SolarPanel | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/SolarPanel.tsx | 86 | SolarPanel | StringLiteral | solar-area |
| frontend/src/components/calculator/SolarPanel.tsx | 86 | SolarPanel | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/SolarPanel.tsx | 87 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 87 | SolarPanel | StringLiteral | text_Available_area |
| frontend/src/components/calculator/SolarPanel.tsx | 87 | SolarPanel | StringLiteral | Available area |
| frontend/src/components/calculator/SolarPanel.tsx | 88 | SolarPanel | StringLiteral | flex items-center gap-4 |
| frontend/src/components/calculator/SolarPanel.tsx | 90 | SolarPanel | StringLiteral | solar-area |
| frontend/src/components/calculator/SolarPanel.tsx | 91 | SolarPanel | StringLiteral | number |
| frontend/src/components/calculator/SolarPanel.tsx | 92 | SolarPanel | FirstLiteralToken | 0 |
| frontend/src/components/calculator/SolarPanel.tsx | 93 | SolarPanel | StringLiteral | any |
| frontend/src/components/calculator/SolarPanel.tsx | 94 | SolarPanel | StringLiteral | decimal |
| frontend/src/components/calculator/SolarPanel.tsx | 97 | SolarPanel | StringLiteral | min-w-0 flex-1 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 font-display text-base font-semibold text-ink focus:border-blue focus:outline-none |
| frontend/src/components/calculator/SolarPanel.tsx | 100 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 100 | SolarPanel | StringLiteral | aria_label_Area_unit |
| frontend/src/components/calculator/SolarPanel.tsx | 100 | SolarPanel | StringLiteral | Area unit |
| frontend/src/components/calculator/SolarPanel.tsx | 107 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 107 | SolarPanel | StringLiteral | label_Installation |
| frontend/src/components/calculator/SolarPanel.tsx | 107 | SolarPanel | StringLiteral | Installation |
| frontend/src/components/calculator/SolarPanel.tsx | 111 | SolarPanel | StringLiteral | roof |
| frontend/src/components/calculator/SolarPanel.tsx | 111 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 111 | SolarPanel | StringLiteral | label_Rooftop |
| frontend/src/components/calculator/SolarPanel.tsx | 111 | SolarPanel | StringLiteral | Rooftop |
| frontend/src/components/calculator/SolarPanel.tsx | 112 | SolarPanel | StringLiteral | ground |
| frontend/src/components/calculator/SolarPanel.tsx | 112 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 112 | SolarPanel | StringLiteral | label_Groundmounted_open_land |
| frontend/src/components/calculator/SolarPanel.tsx | 112 | SolarPanel | StringLiteral | Ground-mounted (open land) |
| frontend/src/components/calculator/SolarPanel.tsx | 118 | SolarPanel | StringLiteral | home |
| frontend/src/components/calculator/SolarPanel.tsx | 119 | SolarPanel | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/SolarPanel.tsx | 120 | SolarPanel | StringLiteral | solar-state |
| frontend/src/components/calculator/SolarPanel.tsx | 120 | SolarPanel | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/SolarPanel.tsx | 121 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 121 | SolarPanel | StringLiteral | text_State_for_state_topup_subsidy |
| frontend/src/components/calculator/SolarPanel.tsx | 121 | SolarPanel | StringLiteral | State (for state top-up subsidy) |
| frontend/src/components/calculator/SolarPanel.tsx | 123 | SolarPanel | StringLiteral | solar-state |
| frontend/src/components/calculator/SolarPanel.tsx | 123 | SolarPanel | StringLiteral | w-full |
| frontend/src/components/calculator/SolarPanel.tsx | 124 | SolarPanel | StringLiteral | OT |
| frontend/src/components/calculator/SolarPanel.tsx | 124 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 124 | SolarPanel | StringLiteral | text_Other_state_central_subsidy_only |
| frontend/src/components/calculator/SolarPanel.tsx | 124 | SolarPanel | StringLiteral | Other state (central subsidy only) |
| frontend/src/components/calculator/SolarPanel.tsx | 130 | SolarPanel | StringLiteral | solar-tariff |
| frontend/src/components/calculator/SolarPanel.tsx | 131 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 131 | SolarPanel | StringLiteral | label_Electricity_tariff_per_unit |
| frontend/src/components/calculator/SolarPanel.tsx | 131 | SolarPanel | StringLiteral | Electricity tariff per unit |
| frontend/src/components/calculator/SolarPanel.tsx | 133 | SolarPanel | FirstLiteralToken | 3 |
| frontend/src/components/calculator/SolarPanel.tsx | 134 | SolarPanel | FirstLiteralToken | 12 |
| frontend/src/components/calculator/SolarPanel.tsx | 135 | SolarPanel | FirstLiteralToken | 0.5 |
| frontend/src/components/calculator/SolarPanel.tsx | 136 | SolarPanel | TemplateHead | ₹ |
| frontend/src/components/calculator/SolarPanel.tsx | 136 | SolarPanel | LastTemplateToken |  |
| frontend/src/components/calculator/SolarPanel.tsx | 140 | SolarPanel | StringLiteral | mb-6.5 flex cursor-pointer items-center gap-2.5 font-semibold |
| frontend/src/components/calculator/SolarPanel.tsx | 144 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 144 | SolarPanel | StringLiteral | aria_label_Include_recommended_battery_storage |
| frontend/src/components/calculator/SolarPanel.tsx | 144 | SolarPanel | StringLiteral | Include recommended battery storage |
| frontend/src/components/calculator/SolarPanel.tsx | 146 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 146 | SolarPanel | StringLiteral | text_Include_recommended_battery_storage_BESS |
| frontend/src/components/calculator/SolarPanel.tsx | 146 | SolarPanel | StringLiteral | Include recommended battery storage (BESS) |
| frontend/src/components/calculator/SolarPanel.tsx | 149 | SolarPanel | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/calculator/SolarPanel.tsx | 150 | SolarPanel | StringLiteral | _blank |
| frontend/src/components/calculator/SolarPanel.tsx | 150 | SolarPanel | StringLiteral | noopener noreferrer |
| frontend/src/components/calculator/SolarPanel.tsx | 151 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 151 | SolarPanel | StringLiteral | text_Book_a_free_site_survey |
| frontend/src/components/calculator/SolarPanel.tsx | 151 | SolarPanel | StringLiteral | Book a free site survey |
| frontend/src/components/calculator/SolarPanel.tsx | 155 | SolarPanel | StringLiteral | p-0 |
| frontend/src/components/calculator/SolarPanel.tsx | 158 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 158 | SolarPanel | StringLiteral | label_Recommended_solar_size |
| frontend/src/components/calculator/SolarPanel.tsx | 158 | SolarPanel | StringLiteral | Recommended solar size |
| frontend/src/components/calculator/SolarPanel.tsx | 158 | SolarPanel | StringLiteral | highlight |
| frontend/src/components/calculator/SolarPanel.tsx | 159 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 159 | SolarPanel | StringLiteral | label_Units_generated_month |
| frontend/src/components/calculator/SolarPanel.tsx | 159 | SolarPanel | StringLiteral | Units generated / month |
| frontend/src/components/calculator/SolarPanel.tsx | 164 | SolarPanel | StringLiteral | bess |
| frontend/src/components/calculator/SolarPanel.tsx | 165 | SolarPanel | StringLiteral | bess |
| frontend/src/components/calculator/SolarPanel.tsx | 167 | SolarPanel | StringLiteral | px-5.5 py-4 text-[13px] text-sub |
| frontend/src/components/calculator/SolarPanel.tsx | 168 | SolarPanel | StringLiteral | p-8 text-sub |
| frontend/src/components/calculator/SolarPanel.tsx | 168 | SolarPanel | StringLiteral | tools.solar |
| frontend/src/components/calculator/SolarPanel.tsx | 168 | SolarPanel | StringLiteral | text_Choose_your_inputs_then_submit |
| frontend/src/components/calculator/SolarPanel.tsx | 168 | SolarPanel | StringLiteral | Choose your inputs, then submit to view your solar estimate. Each submission uses 5 credits. |
| frontend/src/components/calculator/WindPanel.tsx | 20 | VERDICT_TONE | StringLiteral | bg-[#FFF4E5] text-[#7A4A00] |
| frontend/src/components/calculator/WindPanel.tsx | 21 | VERDICT_TONE | StringLiteral | bg-[#EEF4FC] text-[#0B4C9C] |
| frontend/src/components/calculator/WindPanel.tsx | 22 | VERDICT_TONE | StringLiteral | bg-[#EFFAF3] text-[#14532D] |
| frontend/src/components/calculator/WindPanel.tsx | 26 | WindPanel | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 27 | WindPanel | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 28 | WindPanel | FirstLiteralToken | 3000 |
| frontend/src/components/calculator/WindPanel.tsx | 29 | WindPanel | FirstLiteralToken | 3 |
| frontend/src/components/calculator/WindPanel.tsx | 30 | WindPanel | FirstLiteralToken | 4.5 |
| frontend/src/components/calculator/WindPanel.tsx | 31 | WindPanel | FirstLiteralToken | 6.5 |
| frontend/src/components/calculator/WindPanel.tsx | 40 | WindPanel | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 40 | WindPanel | FirstLiteralToken | 2 |
| frontend/src/components/calculator/WindPanel.tsx | 40 | WindPanel | FirstLiteralToken | 3 |
| frontend/src/components/calculator/WindPanel.tsx | 44 | submission | StringLiteral | wind |
| frontend/src/components/calculator/WindPanel.tsx | 47 | whatsapp | TemplateHead |  |
| frontend/src/components/calculator/WindPanel.tsx | 47 | whatsapp | StringLiteral | contact.details |
| frontend/src/components/calculator/WindPanel.tsx | 47 | whatsapp | TemplateMiddle | ?text= |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | StringLiteral | template_Hi_Solvix_Id_like_a |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | StringLiteral | Hi Solvix, I'd like a wind site assessment. {0}, {1}, wind speed about {2} m/s. Calculator suggests {3}. |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | StringLiteral | Residential |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | StringLiteral | Commercial/Industrial |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | TemplateHead | monthly bill about  |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | LastTemplateToken |  |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | TemplateHead | turbine  |
| frontend/src/components/calculator/WindPanel.tsx | 48 | whatsapp | LastTemplateToken |  |
| frontend/src/components/calculator/WindPanel.tsx | 49 | whatsapp | LastTemplateToken |  |
| frontend/src/components/calculator/WindPanel.tsx | 52 | WindPanel | StringLiteral | grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] |
| frontend/src/components/calculator/WindPanel.tsx | 55 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 55 | WindPanel | StringLiteral | label_Property_type |
| frontend/src/components/calculator/WindPanel.tsx | 55 | WindPanel | StringLiteral | Property type |
| frontend/src/components/calculator/WindPanel.tsx | 59 | WindPanel | StringLiteral | home |
| frontend/src/components/calculator/WindPanel.tsx | 59 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 59 | WindPanel | StringLiteral | label_Residential |
| frontend/src/components/calculator/WindPanel.tsx | 59 | WindPanel | StringLiteral | Residential |
| frontend/src/components/calculator/WindPanel.tsx | 60 | WindPanel | StringLiteral | biz |
| frontend/src/components/calculator/WindPanel.tsx | 60 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 60 | WindPanel | StringLiteral | label_Commercial_Industrial |
| frontend/src/components/calculator/WindPanel.tsx | 60 | WindPanel | StringLiteral | Commercial / Industrial |
| frontend/src/components/calculator/WindPanel.tsx | 65 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 65 | WindPanel | StringLiteral | label_Calculate_by |
| frontend/src/components/calculator/WindPanel.tsx | 65 | WindPanel | StringLiteral | Calculate by |
| frontend/src/components/calculator/WindPanel.tsx | 69 | WindPanel | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 69 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 69 | WindPanel | StringLiteral | label_Monthly_bill |
| frontend/src/components/calculator/WindPanel.tsx | 69 | WindPanel | StringLiteral | Monthly bill |
| frontend/src/components/calculator/WindPanel.tsx | 70 | WindPanel | StringLiteral | size |
| frontend/src/components/calculator/WindPanel.tsx | 70 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 70 | WindPanel | StringLiteral | label_Turbine_size |
| frontend/src/components/calculator/WindPanel.tsx | 70 | WindPanel | StringLiteral | Turbine size |
| frontend/src/components/calculator/WindPanel.tsx | 74 | WindPanel | StringLiteral | bill |
| frontend/src/components/calculator/WindPanel.tsx | 76 | WindPanel | StringLiteral | wind-bill |
| frontend/src/components/calculator/WindPanel.tsx | 77 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 77 | WindPanel | StringLiteral | label_Average_monthly_electricity_bill |
| frontend/src/components/calculator/WindPanel.tsx | 77 | WindPanel | StringLiteral | Average monthly electricity bill |
| frontend/src/components/calculator/WindPanel.tsx | 79 | WindPanel | FirstLiteralToken | 500 |
| frontend/src/components/calculator/WindPanel.tsx | 80 | WindPanel | FirstLiteralToken | 500000 |
| frontend/src/components/calculator/WindPanel.tsx | 81 | WindPanel | FirstLiteralToken | 500 |
| frontend/src/components/calculator/WindPanel.tsx | 86 | WindPanel | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/WindPanel.tsx | 87 | WindPanel | StringLiteral | wind-size |
| frontend/src/components/calculator/WindPanel.tsx | 87 | WindPanel | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/WindPanel.tsx | 88 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 88 | WindPanel | StringLiteral | text_Turbine_size |
| frontend/src/components/calculator/WindPanel.tsx | 88 | WindPanel | StringLiteral | Turbine size |
| frontend/src/components/calculator/WindPanel.tsx | 90 | WindPanel | StringLiteral | wind-size |
| frontend/src/components/calculator/WindPanel.tsx | 90 | WindPanel | StringLiteral | w-full |
| frontend/src/components/calculator/WindPanel.tsx | 97 | WindPanel | StringLiteral | wind-speed |
| frontend/src/components/calculator/WindPanel.tsx | 98 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 98 | WindPanel | StringLiteral | label_Average_wind_speed_at_hub |
| frontend/src/components/calculator/WindPanel.tsx | 98 | WindPanel | StringLiteral | Average wind speed at hub height |
| frontend/src/components/calculator/WindPanel.tsx | 100 | WindPanel | FirstLiteralToken | 3 |
| frontend/src/components/calculator/WindPanel.tsx | 101 | WindPanel | FirstLiteralToken | 9 |
| frontend/src/components/calculator/WindPanel.tsx | 102 | WindPanel | FirstLiteralToken | 0.5 |
| frontend/src/components/calculator/WindPanel.tsx | 103 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 103 | WindPanel | StringLiteral | template_0_ms |
| frontend/src/components/calculator/WindPanel.tsx | 103 | WindPanel | StringLiteral | {0} m/s |
| frontend/src/components/calculator/WindPanel.tsx | 105 | WindPanel | StringLiteral | Most of Chhattisgarh: about 3.5–4.5 m/s at 20 m. Open hilltops and coasts: 6 m/s and above. We measure your site before final design. |
| frontend/src/components/calculator/WindPanel.tsx | 109 | WindPanel | StringLiteral | wind-tariff |
| frontend/src/components/calculator/WindPanel.tsx | 110 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 110 | WindPanel | StringLiteral | label_Electricity_tariff_per_unit |
| frontend/src/components/calculator/WindPanel.tsx | 110 | WindPanel | StringLiteral | Electricity tariff per unit |
| frontend/src/components/calculator/WindPanel.tsx | 112 | WindPanel | FirstLiteralToken | 3 |
| frontend/src/components/calculator/WindPanel.tsx | 113 | WindPanel | FirstLiteralToken | 12 |
| frontend/src/components/calculator/WindPanel.tsx | 114 | WindPanel | FirstLiteralToken | 0.5 |
| frontend/src/components/calculator/WindPanel.tsx | 115 | WindPanel | TemplateHead | ₹ |
| frontend/src/components/calculator/WindPanel.tsx | 115 | WindPanel | LastTemplateToken |  |
| frontend/src/components/calculator/WindPanel.tsx | 119 | WindPanel | StringLiteral | mb-6.5 flex cursor-pointer items-center gap-2.5 font-semibold |
| frontend/src/components/calculator/WindPanel.tsx | 123 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 123 | WindPanel | StringLiteral | aria_label_Include_recommended_battery_storage |
| frontend/src/components/calculator/WindPanel.tsx | 123 | WindPanel | StringLiteral | Include recommended battery storage |
| frontend/src/components/calculator/WindPanel.tsx | 125 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 125 | WindPanel | StringLiteral | text_Include_recommended_battery_storage_BESS |
| frontend/src/components/calculator/WindPanel.tsx | 125 | WindPanel | StringLiteral | Include recommended battery storage (BESS) |
| frontend/src/components/calculator/WindPanel.tsx | 128 | WindPanel | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/calculator/WindPanel.tsx | 129 | WindPanel | StringLiteral | _blank |
| frontend/src/components/calculator/WindPanel.tsx | 129 | WindPanel | StringLiteral | noopener noreferrer |
| frontend/src/components/calculator/WindPanel.tsx | 130 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 130 | WindPanel | StringLiteral | text_Book_a_wind_site_assessment |
| frontend/src/components/calculator/WindPanel.tsx | 130 | WindPanel | StringLiteral | Book a wind site assessment |
| frontend/src/components/calculator/WindPanel.tsx | 134 | WindPanel | StringLiteral | p-0 |
| frontend/src/components/calculator/WindPanel.tsx | 137 | WindPanel | StringLiteral | highlight |
| frontend/src/components/calculator/WindPanel.tsx | 138 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 138 | WindPanel | StringLiteral | label_Units_generated_month |
| frontend/src/components/calculator/WindPanel.tsx | 138 | WindPanel | StringLiteral | Units generated / month |
| frontend/src/components/calculator/WindPanel.tsx | 139 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 139 | WindPanel | StringLiteral | label_Estimated_savings_month |
| frontend/src/components/calculator/WindPanel.tsx | 139 | WindPanel | StringLiteral | Estimated savings / month |
| frontend/src/components/calculator/WindPanel.tsx | 140 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 140 | WindPanel | StringLiteral | label_Estimated_savings_year |
| frontend/src/components/calculator/WindPanel.tsx | 140 | WindPanel | StringLiteral | Estimated savings / year |
| frontend/src/components/calculator/WindPanel.tsx | 142 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 142 | WindPanel | StringLiteral | label_Capacity_factor_at_your_wind |
| frontend/src/components/calculator/WindPanel.tsx | 142 | WindPanel | StringLiteral | Capacity factor at your wind speed |
| frontend/src/components/calculator/WindPanel.tsx | 143 | WindPanel | StringLiteral | bess |
| frontend/src/components/calculator/WindPanel.tsx | 144 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 144 | WindPanel | StringLiteral | label_Solar_needed_for_the_same |
| frontend/src/components/calculator/WindPanel.tsx | 144 | WindPanel | StringLiteral | Solar needed for the same units |
| frontend/src/components/calculator/WindPanel.tsx | 144 | WindPanel | StringLiteral | bess |
| frontend/src/components/calculator/WindPanel.tsx | 149 | WindPanel | StringLiteral | mx-5.5 mt-4 rounded-lg px-4 py-3.5 text-[15px] font-medium |
| frontend/src/components/calculator/WindPanel.tsx | 156 | WindPanel | StringLiteral | px-5.5 py-4 text-[13px] text-sub |
| frontend/src/components/calculator/WindPanel.tsx | 157 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 157 | WindPanel | StringLiteral | text_Estimate_uses_a_standard_windspeed |
| frontend/src/components/calculator/WindPanel.tsx | 157 | WindPanel | StringLiteral | Estimate uses a standard wind-speed distribution and typical small-turbine efficiency, with output capped at rated power. Real output depends on height, obstacles and turbulence, so we confirm with an on-site wind measurement. |
| frontend/src/components/calculator/WindPanel.tsx | 158 | WindPanel | StringLiteral | p-8 text-sub |
| frontend/src/components/calculator/WindPanel.tsx | 158 | WindPanel | StringLiteral | tools.wind |
| frontend/src/components/calculator/WindPanel.tsx | 158 | WindPanel | StringLiteral | text_Choose_your_inputs_then_submit |
| frontend/src/components/calculator/WindPanel.tsx | 158 | WindPanel | StringLiteral | Choose your inputs, then submit to view your wind estimate. Each submission uses 5 credits. |
| frontend/src/components/calculator/BatteryPanel.tsx | 18 | BatteryPanel | FirstLiteralToken | 100 |
| frontend/src/components/calculator/BatteryPanel.tsx | 19 | BatteryPanel | FirstLiteralToken | 8 |
| frontend/src/components/calculator/BatteryPanel.tsx | 20 | BatteryPanel | FirstLiteralToken | 100 |
| frontend/src/components/calculator/BatteryPanel.tsx | 21 | BatteryPanel | FirstLiteralToken | 8 |
| frontend/src/components/calculator/BatteryPanel.tsx | 22 | BatteryPanel | StringLiteral | solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 23 | BatteryPanel | FirstLiteralToken | 5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 24 | BatteryPanel | FirstLiteralToken | 30 |
| frontend/src/components/calculator/BatteryPanel.tsx | 25 | BatteryPanel | StringLiteral | lfp |
| frontend/src/components/calculator/BatteryPanel.tsx | 27 | submission | StringLiteral | battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 30 | whatsapp | TemplateHead |  |
| frontend/src/components/calculator/BatteryPanel.tsx | 30 | whatsapp | StringLiteral | contact.details |
| frontend/src/components/calculator/BatteryPanel.tsx | 30 | whatsapp | TemplateMiddle | ?text= |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | whatsapp | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | whatsapp | StringLiteral | template_Hi_Solvix_I_need_battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | whatsapp | StringLiteral | Hi Solvix, I need battery backup: {0} kW load for {1} hours ({2}% average load), {3}. Calculator suggests {4} battery, {5} inverter and {6} plant; charging time {7}. |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | whatsapp | StringLiteral | lfp |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | whatsapp | StringLiteral | lithium |
| frontend/src/components/calculator/BatteryPanel.tsx | 31 | whatsapp | StringLiteral | lead-acid |
| frontend/src/components/calculator/BatteryPanel.tsx | 32 | whatsapp | LastTemplateToken |  |
| frontend/src/components/calculator/BatteryPanel.tsx | 35 | BatteryPanel | StringLiteral | grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] |
| frontend/src/components/calculator/BatteryPanel.tsx | 37 | BatteryPanel | StringLiteral | mb-6.5 flex flex-col gap-2.5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 38 | BatteryPanel | StringLiteral | bat-load |
| frontend/src/components/calculator/BatteryPanel.tsx | 38 | BatteryPanel | StringLiteral | font-display text-[15px] font-semibold text-ink |
| frontend/src/components/calculator/BatteryPanel.tsx | 39 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 39 | BatteryPanel | StringLiteral | text_Load_to_back_up_kW |
| frontend/src/components/calculator/BatteryPanel.tsx | 39 | BatteryPanel | StringLiteral | Load to back up (kW) |
| frontend/src/components/calculator/BatteryPanel.tsx | 40 | BatteryPanel | StringLiteral | flex items-center gap-4 |
| frontend/src/components/calculator/BatteryPanel.tsx | 42 | BatteryPanel | StringLiteral | bat-load |
| frontend/src/components/calculator/BatteryPanel.tsx | 43 | BatteryPanel | StringLiteral | number |
| frontend/src/components/calculator/BatteryPanel.tsx | 44 | BatteryPanel | FirstLiteralToken | 0.1 |
| frontend/src/components/calculator/BatteryPanel.tsx | 45 | BatteryPanel | StringLiteral | any |
| frontend/src/components/calculator/BatteryPanel.tsx | 46 | BatteryPanel | StringLiteral | decimal |
| frontend/src/components/calculator/BatteryPanel.tsx | 49 | BatteryPanel | StringLiteral | min-w-0 flex-1 rounded-lg border-[1.5px] border-line bg-white px-3.5 py-3 font-display text-base font-semibold text-ink focus:border-blue focus:outline-none |
| frontend/src/components/calculator/BatteryPanel.tsx | 51 | BatteryPanel | StringLiteral | font-semibold |
| frontend/src/components/calculator/BatteryPanel.tsx | 51 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 51 | BatteryPanel | StringLiteral | text_kW |
| frontend/src/components/calculator/BatteryPanel.tsx | 51 | BatteryPanel | StringLiteral | kW |
| frontend/src/components/calculator/BatteryPanel.tsx | 56 | BatteryPanel | StringLiteral | bat-hours |
| frontend/src/components/calculator/BatteryPanel.tsx | 57 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 57 | BatteryPanel | StringLiteral | label_Backup_needed |
| frontend/src/components/calculator/BatteryPanel.tsx | 57 | BatteryPanel | StringLiteral | Backup needed |
| frontend/src/components/calculator/BatteryPanel.tsx | 59 | BatteryPanel | FirstLiteralToken | 0.5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 60 | BatteryPanel | FirstLiteralToken | 24 |
| frontend/src/components/calculator/BatteryPanel.tsx | 61 | BatteryPanel | FirstLiteralToken | 0.5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 62 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 62 | BatteryPanel | StringLiteral | template_0_hrs |
| frontend/src/components/calculator/BatteryPanel.tsx | 62 | BatteryPanel | StringLiteral | {0} hrs |
| frontend/src/components/calculator/BatteryPanel.tsx | 67 | BatteryPanel | StringLiteral | bat-pct |
| frontend/src/components/calculator/BatteryPanel.tsx | 68 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 68 | BatteryPanel | StringLiteral | label_Average_load_during_backup |
| frontend/src/components/calculator/BatteryPanel.tsx | 68 | BatteryPanel | StringLiteral | Average load during backup |
| frontend/src/components/calculator/BatteryPanel.tsx | 70 | BatteryPanel | FirstLiteralToken | 30 |
| frontend/src/components/calculator/BatteryPanel.tsx | 71 | BatteryPanel | FirstLiteralToken | 100 |
| frontend/src/components/calculator/BatteryPanel.tsx | 72 | BatteryPanel | FirstLiteralToken | 5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 73 | BatteryPanel | TemplateHead |  |
| frontend/src/components/calculator/BatteryPanel.tsx | 73 | BatteryPanel | LastTemplateToken | % |
| frontend/src/components/calculator/BatteryPanel.tsx | 75 | BatteryPanel | StringLiteral | Most sites don't run every machine at full load. 60–80% is typical; use 100% for a fixed load. |
| frontend/src/components/calculator/BatteryPanel.tsx | 79 | BatteryPanel | StringLiteral | bat-day |
| frontend/src/components/calculator/BatteryPanel.tsx | 80 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 80 | BatteryPanel | StringLiteral | label_Hours_the_same_load_also |
| frontend/src/components/calculator/BatteryPanel.tsx | 80 | BatteryPanel | StringLiteral | Hours the same load also runs in daytime (on the plant) |
| frontend/src/components/calculator/BatteryPanel.tsx | 82 | BatteryPanel | FirstLiteralToken | 0 |
| frontend/src/components/calculator/BatteryPanel.tsx | 83 | BatteryPanel | FirstLiteralToken | 12 |
| frontend/src/components/calculator/BatteryPanel.tsx | 84 | BatteryPanel | FirstLiteralToken | 1 |
| frontend/src/components/calculator/BatteryPanel.tsx | 85 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 85 | BatteryPanel | StringLiteral | template_0_hrs |
| frontend/src/components/calculator/BatteryPanel.tsx | 85 | BatteryPanel | StringLiteral | {0} hrs |
| frontend/src/components/calculator/BatteryPanel.tsx | 87 | BatteryPanel | StringLiteral | Set 0 if the plant should only charge the battery. |
| frontend/src/components/calculator/BatteryPanel.tsx | 91 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 91 | BatteryPanel | StringLiteral | label_Charge_the_battery_from |
| frontend/src/components/calculator/BatteryPanel.tsx | 91 | BatteryPanel | StringLiteral | Charge the battery from |
| frontend/src/components/calculator/BatteryPanel.tsx | 95 | BatteryPanel | StringLiteral | solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 95 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 95 | BatteryPanel | StringLiteral | label_Solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 95 | BatteryPanel | StringLiteral | Solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 96 | BatteryPanel | StringLiteral | wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 96 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 96 | BatteryPanel | StringLiteral | label_Wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 96 | BatteryPanel | StringLiteral | Wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 97 | BatteryPanel | StringLiteral | hybrid |
| frontend/src/components/calculator/BatteryPanel.tsx | 97 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 97 | BatteryPanel | StringLiteral | label_Solar_Wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 97 | BatteryPanel | StringLiteral | Solar + Wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 101 | BatteryPanel | StringLiteral | solar |
| frontend/src/components/calculator/BatteryPanel.tsx | 103 | BatteryPanel | StringLiteral | bat-ws |
| frontend/src/components/calculator/BatteryPanel.tsx | 104 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 104 | BatteryPanel | StringLiteral | label_Average_wind_speed_at_site |
| frontend/src/components/calculator/BatteryPanel.tsx | 104 | BatteryPanel | StringLiteral | Average wind speed at site |
| frontend/src/components/calculator/BatteryPanel.tsx | 106 | BatteryPanel | FirstLiteralToken | 3 |
| frontend/src/components/calculator/BatteryPanel.tsx | 107 | BatteryPanel | FirstLiteralToken | 9 |
| frontend/src/components/calculator/BatteryPanel.tsx | 108 | BatteryPanel | FirstLiteralToken | 0.5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 109 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 109 | BatteryPanel | StringLiteral | template_0_ms |
| frontend/src/components/calculator/BatteryPanel.tsx | 109 | BatteryPanel | StringLiteral | {0} m/s |
| frontend/src/components/calculator/BatteryPanel.tsx | 114 | BatteryPanel | StringLiteral | hybrid |
| frontend/src/components/calculator/BatteryPanel.tsx | 116 | BatteryPanel | StringLiteral | bat-share |
| frontend/src/components/calculator/BatteryPanel.tsx | 117 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 117 | BatteryPanel | StringLiteral | label_Share_of_energy_from_wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 117 | BatteryPanel | StringLiteral | Share of energy from wind |
| frontend/src/components/calculator/BatteryPanel.tsx | 119 | BatteryPanel | FirstLiteralToken | 10 |
| frontend/src/components/calculator/BatteryPanel.tsx | 120 | BatteryPanel | FirstLiteralToken | 90 |
| frontend/src/components/calculator/BatteryPanel.tsx | 121 | BatteryPanel | FirstLiteralToken | 5 |
| frontend/src/components/calculator/BatteryPanel.tsx | 122 | BatteryPanel | TemplateHead |  |
| frontend/src/components/calculator/BatteryPanel.tsx | 122 | BatteryPanel | LastTemplateToken | % |
| frontend/src/components/calculator/BatteryPanel.tsx | 124 | BatteryPanel | StringLiteral | Solar covers the rest. Wind's night and monsoon output means a hybrid needs less of each. |
| frontend/src/components/calculator/BatteryPanel.tsx | 129 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 129 | BatteryPanel | StringLiteral | label_Battery_type |
| frontend/src/components/calculator/BatteryPanel.tsx | 129 | BatteryPanel | StringLiteral | Battery type |
| frontend/src/components/calculator/BatteryPanel.tsx | 133 | BatteryPanel | StringLiteral | lfp |
| frontend/src/components/calculator/BatteryPanel.tsx | 133 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 133 | BatteryPanel | StringLiteral | label_Lithium_LFP |
| frontend/src/components/calculator/BatteryPanel.tsx | 133 | BatteryPanel | StringLiteral | Lithium (LFP) |
| frontend/src/components/calculator/BatteryPanel.tsx | 134 | BatteryPanel | StringLiteral | la |
| frontend/src/components/calculator/BatteryPanel.tsx | 134 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 134 | BatteryPanel | StringLiteral | label_Leadacid |
| frontend/src/components/calculator/BatteryPanel.tsx | 134 | BatteryPanel | StringLiteral | Lead-acid |
| frontend/src/components/calculator/BatteryPanel.tsx | 139 | BatteryPanel | StringLiteral | rounded-full px-6 py-6 text-[15px] |
| frontend/src/components/calculator/BatteryPanel.tsx | 140 | BatteryPanel | StringLiteral | _blank |
| frontend/src/components/calculator/BatteryPanel.tsx | 140 | BatteryPanel | StringLiteral | noopener noreferrer |
| frontend/src/components/calculator/BatteryPanel.tsx | 141 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 141 | BatteryPanel | StringLiteral | text_Get_a_battery_quotation |
| frontend/src/components/calculator/BatteryPanel.tsx | 141 | BatteryPanel | StringLiteral | Get a battery quotation |
| frontend/src/components/calculator/BatteryPanel.tsx | 145 | BatteryPanel | StringLiteral | p-0 |
| frontend/src/components/calculator/BatteryPanel.tsx | 148 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 148 | BatteryPanel | StringLiteral | label_Battery_capacity_to_install |
| frontend/src/components/calculator/BatteryPanel.tsx | 148 | BatteryPanel | StringLiteral | Battery capacity to install |
| frontend/src/components/calculator/BatteryPanel.tsx | 148 | BatteryPanel | StringLiteral | highlight |
| frontend/src/components/calculator/BatteryPanel.tsx | 149 | BatteryPanel | StringLiteral | highlight |
| frontend/src/components/calculator/BatteryPanel.tsx | 150 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 150 | BatteryPanel | StringLiteral | label_Energy_the_load_uses_in |
| frontend/src/components/calculator/BatteryPanel.tsx | 150 | BatteryPanel | StringLiteral | Energy the load uses in backup |
| frontend/src/components/calculator/BatteryPanel.tsx | 151 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 151 | BatteryPanel | StringLiteral | label_Inverter_PCS_rating |
| frontend/src/components/calculator/BatteryPanel.tsx | 151 | BatteryPanel | StringLiteral | Inverter / PCS rating |
| frontend/src/components/calculator/BatteryPanel.tsx | 153 | BatteryPanel | StringLiteral | bess |
| frontend/src/components/calculator/BatteryPanel.tsx | 154 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 154 | BatteryPanel | StringLiteral | label_Capacity_just_to_recharge_the |
| frontend/src/components/calculator/BatteryPanel.tsx | 154 | BatteryPanel | StringLiteral | Capacity just to recharge the battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 154 | BatteryPanel | StringLiteral | bess |
| frontend/src/components/calculator/BatteryPanel.tsx | 156 | BatteryPanel | StringLiteral | highlight |
| frontend/src/components/calculator/BatteryPanel.tsx | 158 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 158 | BatteryPanel | StringLiteral | label_Discharge_rate_Crate |
| frontend/src/components/calculator/BatteryPanel.tsx | 158 | BatteryPanel | StringLiteral | Discharge rate (C-rate) |
| frontend/src/components/calculator/BatteryPanel.tsx | 161 | BatteryPanel | StringLiteral | px-5.5 py-4 text-[13px] text-sub |
| frontend/src/components/calculator/BatteryPanel.tsx | 162 | BatteryPanel | StringLiteral | p-8 text-sub |
| frontend/src/components/calculator/BatteryPanel.tsx | 162 | BatteryPanel | StringLiteral | tools.battery |
| frontend/src/components/calculator/BatteryPanel.tsx | 162 | BatteryPanel | StringLiteral | text_Choose_your_inputs_then_submit |
| frontend/src/components/calculator/BatteryPanel.tsx | 162 | BatteryPanel | StringLiteral | Choose your inputs, then submit to view your storage estimate. Each submission uses 5 credits. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 64 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 65 | BLANK | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 66 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 67 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 68 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 69 | BLANK | StringLiteral | 1.6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 70 | BLANK | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 71 | BLANK | StringLiteral | 1.3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 72 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 73 | BLANK | StringLiteral | 0.7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 74 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 75 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 76 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 77 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 78 | BLANK | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 79 | BLANK | StringLiteral | 15 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 80 | BLANK | StringLiteral | 18 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 82 | BLANK | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 83 | BLANK | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 89 | getDEMO | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 89 | getDEMO | StringLiteral | name_SPDB1_to_32_example |
| frontend/src/components/sections/PanelDesignerSection.tsx | 89 | getDEMO | StringLiteral | SPDB-1 to 32 (example) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 90 | getDEMO | StringLiteral | 32 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 91 | getDEMO | StringLiteral | 800 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 92 | getDEMO | StringLiteral | 600 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 93 | getDEMO | StringLiteral | 250 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 94 | getDEMO | StringLiteral | 1.6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 95 | getDEMO | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 96 | getDEMO | StringLiteral | 1.3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 97 | getDEMO | StringLiteral | 180 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 98 | getDEMO | StringLiteral | 0.7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 99 | getDEMO | StringLiteral | 4500 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 100 | getDEMO | StringLiteral | 2200 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 101 | getDEMO | StringLiteral | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 102 | getDEMO | StringLiteral | 1500 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 103 | getDEMO | StringLiteral | 2500 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 104 | getDEMO | StringLiteral | 15 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 105 | getDEMO | StringLiteral | 18 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 107 | getDEMO | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 108 | getDEMO | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 110 | getDEMO | StringLiteral | MCB |
| frontend/src/components/sections/PanelDesignerSection.tsx | 110 | getDEMO | StringLiteral | TPN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 110 | getDEMO | FirstLiteralToken | 32 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 110 | getDEMO | FirstLiteralToken | 4 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 111 | getDEMO | StringLiteral | MCB |
| frontend/src/components/sections/PanelDesignerSection.tsx | 111 | getDEMO | StringLiteral | SP |
| frontend/src/components/sections/PanelDesignerSection.tsx | 111 | getDEMO | FirstLiteralToken | 16 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 111 | getDEMO | FirstLiteralToken | 6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 112 | getDEMO | StringLiteral | MCCB |
| frontend/src/components/sections/PanelDesignerSection.tsx | 112 | getDEMO | StringLiteral | TPN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 112 | getDEMO | FirstLiteralToken | 63 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 112 | getDEMO | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 119 | n | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 123 | PanelDesignerSection | StringLiteral | en |
| frontend/src/components/sections/PanelDesignerSection.tsx | 127 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 128 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 132 | templates | StringLiteral | panel-jobs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 132 | templates | StringLiteral | published |
| frontend/src/components/sections/PanelDesignerSection.tsx | 133 | templates | StringLiteral | /api/panel-jobs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 134 | templates | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 145 | input | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 150 | input | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 170 | submission | StringLiteral | panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 172 | emptyResult | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 173 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 173 | emptyResult | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 173 | emptyResult | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 174 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 174 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 174 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 174 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 174 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 174 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 174 | emptyResult | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 177 | summary | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 178 | qty | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 182 | checklist | StringLiteral | size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 182 | checklist | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 182 | checklist | StringLiteral | label_Panel_size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 182 | checklist | StringLiteral | Panel size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 183 | checklist | StringLiteral | rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 183 | checklist | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 183 | checklist | StringLiteral | label_Fabrication_rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 183 | checklist | StringLiteral | Fabrication rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 183 | checklist | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 184 | checklist | StringLiteral | feed |
| frontend/src/components/sections/PanelDesignerSection.tsx | 184 | checklist | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 184 | checklist | StringLiteral | label_Feeders |
| frontend/src/components/sections/PanelDesignerSection.tsx | 184 | checklist | StringLiteral | Feeders |
| frontend/src/components/sections/PanelDesignerSection.tsx | 185 | checklist | StringLiteral | price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 185 | checklist | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 185 | checklist | StringLiteral | label_Price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 185 | checklist | StringLiteral | Price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 186 | checklist | StringLiteral | save |
| frontend/src/components/sections/PanelDesignerSection.tsx | 186 | checklist | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 186 | checklist | StringLiteral | label_First_saved_job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 186 | checklist | StringLiteral | First saved job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 186 | checklist | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 187 | checklist | StringLiteral | save |
| frontend/src/components/sections/PanelDesignerSection.tsx | 199 | copySummary | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 199 | copySummary | StringLiteral | copied |
| frontend/src/components/sections/PanelDesignerSection.tsx | 199 | copySummary | StringLiteral | Copied. Paste it in WhatsApp. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 199 | copySummary | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 199 | copySummary | StringLiteral | copyFallback |
| frontend/src/components/sections/PanelDesignerSection.tsx | 199 | copySummary | StringLiteral | Select the text above and copy it. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 200 | copySummary | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 200 | copySummary | FirstLiteralToken | 4000 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 205 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 205 | onSave | StringLiteral | text_The_example_panel_isnt_saved |
| frontend/src/components/sections/PanelDesignerSection.tsx | 205 | onSave | StringLiteral | The example panel isn’t saved. Tap “New job” to start your own. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 210 | name | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 210 | name | StringLiteral | template_Panel_012 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 210 | name | StringLiteral | Panel {0}×{1}×{2} |
| frontend/src/components/sections/PanelDesignerSection.tsx | 210 | name | StringLiteral | ? |
| frontend/src/components/sections/PanelDesignerSection.tsx | 210 | name | StringLiteral | ? |
| frontend/src/components/sections/PanelDesignerSection.tsx | 210 | name | StringLiteral | ? |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | onSave | StringLiteral | text_You_have |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | onSave | StringLiteral | You have  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | onSave | StringLiteral | text_saved_jobs_Delete_one_to |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | onSave | StringLiteral |  saved jobs. Delete one to save this job, or |
| frontend/src/components/sections/PanelDesignerSection.tsx | 216 | onSave | StringLiteral |   |
| frontend/src/components/sections/PanelDesignerSection.tsx | 217 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 217 | onSave | StringLiteral | href_pdpro |
| frontend/src/components/sections/PanelDesignerSection.tsx | 217 | onSave | StringLiteral | #pd-pro |
| frontend/src/components/sections/PanelDesignerSection.tsx | 217 | onSave | StringLiteral | font-semibold underline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 218 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 218 | onSave | StringLiteral | text_upgrade_to_Pro |
| frontend/src/components/sections/PanelDesignerSection.tsx | 218 | onSave | StringLiteral | upgrade to Pro |
| frontend/src/components/sections/PanelDesignerSection.tsx | 218 | onSave | StringLiteral |   |
| frontend/src/components/sections/PanelDesignerSection.tsx | 219 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 219 | onSave | StringLiteral | text_to_see_the_upcoming_subscription |
| frontend/src/components/sections/PanelDesignerSection.tsx | 219 | onSave | StringLiteral | to see the upcoming subscription. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | onSave | StringLiteral | saved |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | onSave | StringLiteral | Saved. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | onSave | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | onSave | StringLiteral | saveError |
| frontend/src/components/sections/PanelDesignerSection.tsx | 224 | onSave | StringLiteral | This browser blocked saving. Copy the summary instead. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 225 | onSave | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 225 | onSave | FirstLiteralToken | 3000 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 230 | loadTemplate | StringLiteral | Replace the current panel inputs with this template? Save your job first if you want to keep it. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 244 | loadTemplate | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 244 | loadTemplate | StringLiteral | template_Loaded_0_Customise_it_then |
| frontend/src/components/sections/PanelDesignerSection.tsx | 244 | loadTemplate | StringLiteral | Loaded “{0}”. Customise it, then save your own copy in this browser. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 248 | PanelDesignerSection | StringLiteral | panel-designer |
| frontend/src/components/sections/PanelDesignerSection.tsx | 249 | PanelDesignerSection | StringLiteral | mx-auto max-w-[900px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 250 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 250 | PanelDesignerSection | StringLiteral | aria_label_Published_panel_designs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 250 | PanelDesignerSection | StringLiteral | Published panel designs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 250 | PanelDesignerSection | StringLiteral | mb-6 rounded-lg border border-line bg-soft p-5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 251 | PanelDesignerSection | StringLiteral | font-display text-lg font-semibold text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 251 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 251 | PanelDesignerSection | StringLiteral | text_Start_from_a_Solvix_panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 251 | PanelDesignerSection | StringLiteral | Start from a Solvix panel design |
| frontend/src/components/sections/PanelDesignerSection.tsx | 252 | PanelDesignerSection | StringLiteral | mt-1 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 252 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 252 | PanelDesignerSection | StringLiteral | text_Load_a_published_template_then |
| frontend/src/components/sections/PanelDesignerSection.tsx | 252 | PanelDesignerSection | StringLiteral | Load a published template, then adjust its dimensions, feeders and costs for your job. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | PanelDesignerSection | StringLiteral | status |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | PanelDesignerSection | StringLiteral | mt-3 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | PanelDesignerSection | StringLiteral | text_Loading_panel_designs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 254 | PanelDesignerSection | StringLiteral | Loading panel designs… |
| frontend/src/components/sections/PanelDesignerSection.tsx | 256 | PanelDesignerSection | StringLiteral | status |
| frontend/src/components/sections/PanelDesignerSection.tsx | 256 | PanelDesignerSection | StringLiteral | mt-3 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 257 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 257 | PanelDesignerSection | StringLiteral | text_Published_designs_are_unavailable_You |
| frontend/src/components/sections/PanelDesignerSection.tsx | 257 | PanelDesignerSection | StringLiteral | Published designs are unavailable. You can still design a panel below. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 257 | PanelDesignerSection | StringLiteral |   |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | PanelDesignerSection | StringLiteral | link |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | PanelDesignerSection | StringLiteral | h-auto p-0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | PanelDesignerSection | StringLiteral | text_Retry |
| frontend/src/components/sections/PanelDesignerSection.tsx | 258 | PanelDesignerSection | StringLiteral | Retry |
| frontend/src/components/sections/PanelDesignerSection.tsx | 261 | PanelDesignerSection | StringLiteral | mt-4 divide-y divide-line |
| frontend/src/components/sections/PanelDesignerSection.tsx | 263 | PanelDesignerSection | StringLiteral | flex flex-wrap items-center justify-between gap-3 py-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 265 | PanelDesignerSection | StringLiteral | font-display font-semibold text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text_copy |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral |  ×  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text_copy |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral |  ×  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text_mm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral |  mm ·  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text_Wallmounted |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | Wall-mounted |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text_Floorstanding |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | Floor-standing |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text_copy2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral |  ·  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral | text_feeder_rows |
| frontend/src/components/sections/PanelDesignerSection.tsx | 266 | PanelDesignerSection | StringLiteral |  feeder rows |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | PanelDesignerSection | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | PanelDesignerSection | StringLiteral | template_Load_design_0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | PanelDesignerSection | StringLiteral | Load design: {0} |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | PanelDesignerSection | StringLiteral | text_Load_design |
| frontend/src/components/sections/PanelDesignerSection.tsx | 268 | PanelDesignerSection | StringLiteral | Load design |
| frontend/src/components/sections/PanelDesignerSection.tsx | 272 | PanelDesignerSection | StringLiteral | mt-3 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 272 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 272 | PanelDesignerSection | StringLiteral | text_No_published_designs_yet_Start |
| frontend/src/components/sections/PanelDesignerSection.tsx | 272 | PanelDesignerSection | StringLiteral | No published designs yet. Start a new panel below. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 275 | PanelDesignerSection | StringLiteral | mb-4 flex flex-wrap items-center gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 281 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 284 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 284 | PanelDesignerSection | StringLiteral | text_New_job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 284 | PanelDesignerSection | StringLiteral | New job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 290 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 293 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 293 | PanelDesignerSection | StringLiteral | text_Load_example_panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 293 | PanelDesignerSection | StringLiteral | Load example panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 295 | PanelDesignerSection | StringLiteral | flex-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 298 | PanelDesignerSection | StringLiteral | inline-flex overflow-hidden rounded-full border-[1.5px] border-line bg-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 299 | PanelDesignerSection | StringLiteral | group |
| frontend/src/components/sections/PanelDesignerSection.tsx | 300 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 300 | PanelDesignerSection | StringLiteral | aria_label_Help_language |
| frontend/src/components/sections/PanelDesignerSection.tsx | 300 | PanelDesignerSection | StringLiteral | Help language |
| frontend/src/components/sections/PanelDesignerSection.tsx | 302 | PanelDesignerSection | StringLiteral | en |
| frontend/src/components/sections/PanelDesignerSection.tsx | 302 | PanelDesignerSection | StringLiteral | hi |
| frontend/src/components/sections/PanelDesignerSection.tsx | 304 | PanelDesignerSection | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 306 | PanelDesignerSection | StringLiteral | button |
| frontend/src/components/sections/PanelDesignerSection.tsx | 310 | PanelDesignerSection | StringLiteral | cursor-pointer px-3.5 py-2 font-display text-[13.5px] font-semibold transition-colors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 311 | PanelDesignerSection | StringLiteral | bg-ink text-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 311 | PanelDesignerSection | StringLiteral | text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 314 | PanelDesignerSection | StringLiteral | en |
| frontend/src/components/sections/PanelDesignerSection.tsx | 314 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 314 | PanelDesignerSection | StringLiteral | text_English |
| frontend/src/components/sections/PanelDesignerSection.tsx | 314 | PanelDesignerSection | StringLiteral | English |
| frontend/src/components/sections/PanelDesignerSection.tsx | 314 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 314 | PanelDesignerSection | StringLiteral | text_Hinglish |
| frontend/src/components/sections/PanelDesignerSection.tsx | 314 | PanelDesignerSection | StringLiteral | Hinglish |
| frontend/src/components/sections/PanelDesignerSection.tsx | 319 | PanelDesignerSection | TemplateHead |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 319 | PanelDesignerSection | StringLiteral | contact.details |
| frontend/src/components/sections/PanelDesignerSection.tsx | 319 | PanelDesignerSection | TemplateMiddle | ?text= |
| frontend/src/components/sections/PanelDesignerSection.tsx | 319 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 319 | PanelDesignerSection | StringLiteral | text_Hi_Solvix_I_need_help |
| frontend/src/components/sections/PanelDesignerSection.tsx | 319 | PanelDesignerSection | StringLiteral | Hi Solvix, I need help with the Panel Designer. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 319 | PanelDesignerSection | LastTemplateToken |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 320 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 320 | PanelDesignerSection | StringLiteral | text_WhatsApp_help |
| frontend/src/components/sections/PanelDesignerSection.tsx | 320 | PanelDesignerSection | StringLiteral | WhatsApp help |
| frontend/src/components/sections/PanelDesignerSection.tsx | 324 | PanelDesignerSection | StringLiteral | status |
| frontend/src/components/sections/PanelDesignerSection.tsx | 324 | PanelDesignerSection | StringLiteral | mb-5 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 324 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 324 | PanelDesignerSection | StringLiteral | text_Enter_your_panel_inputs_below |
| frontend/src/components/sections/PanelDesignerSection.tsx | 324 | PanelDesignerSection | StringLiteral | Enter your panel inputs below, then submit to see weight, recommendations, price and summary. Editing or saving inputs does not use credits. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 328 | PanelDesignerSection | StringLiteral | mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-[#C9D6E8] bg-[#FAFCFF] px-3.5 py-3 text-[13.5px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 329 | PanelDesignerSection | StringLiteral | mr-1 font-display text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 329 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 329 | PanelDesignerSection | StringLiteral | text_Getting_started |
| frontend/src/components/sections/PanelDesignerSection.tsx | 329 | PanelDesignerSection | StringLiteral | Getting started |
| frontend/src/components/sections/PanelDesignerSection.tsx | 334 | PanelDesignerSection | StringLiteral | inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 336 | PanelDesignerSection | StringLiteral | border-[#BFE5CD] bg-[#EFFAF3] text-[#14532D] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 337 | PanelDesignerSection | StringLiteral | border-line bg-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 342 | PanelDesignerSection | StringLiteral | size-2 rounded-full border-[1.5px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 343 | PanelDesignerSection | StringLiteral | border-[#2E9D5B] bg-[#2E9D5B] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 343 | PanelDesignerSection | StringLiteral | border-[#A9B8CD] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 345 | PanelDesignerSection | StringLiteral | true |
| frontend/src/components/sections/PanelDesignerSection.tsx | 354 | PanelDesignerSection | StringLiteral | mb-3.5 rounded-xl border border-line bg-white p-[clamp(20px,3vw,30px)] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 355 | PanelDesignerSection | StringLiteral | grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 356 | PanelDesignerSection | StringLiteral | pd-name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 356 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 356 | PanelDesignerSection | StringLiteral | label_Panel_name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 356 | PanelDesignerSection | StringLiteral | Panel name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 356 | PanelDesignerSection | StringLiteral | name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 358 | PanelDesignerSection | StringLiteral | pd-name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 360 | PanelDesignerSection | StringLiteral | name |
| frontend/src/components/sections/PanelDesignerSection.tsx | 361 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 361 | PanelDesignerSection | StringLiteral | placeholder_eg_SPDB1_to_32 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 361 | PanelDesignerSection | StringLiteral | e.g. SPDB-1 to 32 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 365 | PanelDesignerSection | StringLiteral | pd-qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 365 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 365 | PanelDesignerSection | StringLiteral | label_Order_quantity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 365 | PanelDesignerSection | StringLiteral | Order quantity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 365 | PanelDesignerSection | StringLiteral | qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 365 | PanelDesignerSection | StringLiteral | nos |
| frontend/src/components/sections/PanelDesignerSection.tsx | 367 | PanelDesignerSection | StringLiteral | pd-qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 368 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 369 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 370 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 371 | PanelDesignerSection | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 373 | PanelDesignerSection | StringLiteral | qty |
| frontend/src/components/sections/PanelDesignerSection.tsx | 374 | PanelDesignerSection | StringLiteral | pr-12 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 381 | PanelDesignerSection | StringLiteral | pd-step-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 381 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 381 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 381 | PanelDesignerSection | StringLiteral | title_Panel_size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 381 | PanelDesignerSection | StringLiteral | Panel size |
| frontend/src/components/sections/PanelDesignerSection.tsx | 382 | PanelDesignerSection | StringLiteral | grid grid-cols-3 gap-3.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 383 | PanelDesignerSection | StringLiteral | H |
| frontend/src/components/sections/PanelDesignerSection.tsx | 383 | PanelDesignerSection | StringLiteral | W |
| frontend/src/components/sections/PanelDesignerSection.tsx | 383 | PanelDesignerSection | StringLiteral | D |
| frontend/src/components/sections/PanelDesignerSection.tsx | 386 | PanelDesignerSection | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 386 | PanelDesignerSection | LastTemplateToken |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | H_Height |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | Height |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | W_Width |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | Width |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | D_Depth |
| frontend/src/components/sections/PanelDesignerSection.tsx | 387 | PanelDesignerSection | StringLiteral | Depth |
| frontend/src/components/sections/PanelDesignerSection.tsx | 390 | PanelDesignerSection | StringLiteral | mm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 393 | PanelDesignerSection | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 393 | PanelDesignerSection | LastTemplateToken |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 394 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 395 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 396 | PanelDesignerSection | FirstLiteralToken | 10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 397 | PanelDesignerSection | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 398 | PanelDesignerSection | StringLiteral | 800 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 398 | PanelDesignerSection | StringLiteral | 600 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 398 | PanelDesignerSection | StringLiteral | 250 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 401 | PanelDesignerSection | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 407 | PanelDesignerSection | StringLiteral | mt-3.5 grid gap-3.5 sm:grid-cols-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 409 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 409 | PanelDesignerSection | StringLiteral | label_Mounting |
| frontend/src/components/sections/PanelDesignerSection.tsx | 409 | PanelDesignerSection | StringLiteral | Mounting |
| frontend/src/components/sections/PanelDesignerSection.tsx | 410 | PanelDesignerSection | StringLiteral | mount |
| frontend/src/components/sections/PanelDesignerSection.tsx | 415 | PanelDesignerSection | StringLiteral | wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 415 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 415 | PanelDesignerSection | StringLiteral | label_Wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 415 | PanelDesignerSection | StringLiteral | Wall |
| frontend/src/components/sections/PanelDesignerSection.tsx | 416 | PanelDesignerSection | StringLiteral | floor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 416 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 416 | PanelDesignerSection | StringLiteral | label_Floor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 416 | PanelDesignerSection | StringLiteral | Floor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | PanelDesignerSection | StringLiteral | pd-t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | PanelDesignerSection | StringLiteral | label_Sheet_thickness |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | PanelDesignerSection | StringLiteral | Sheet thickness |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | PanelDesignerSection | StringLiteral | t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 419 | PanelDesignerSection | StringLiteral | mm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 421 | PanelDesignerSection | StringLiteral | pd-t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 422 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 423 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 424 | PanelDesignerSection | FirstLiteralToken | 0.1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 425 | PanelDesignerSection | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 427 | PanelDesignerSection | StringLiteral | t |
| frontend/src/components/sections/PanelDesignerSection.tsx | 428 | PanelDesignerSection | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 431 | PanelDesignerSection | StringLiteral | pd-doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 431 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 431 | PanelDesignerSection | StringLiteral | label_Doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 431 | PanelDesignerSection | StringLiteral | Doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 431 | PanelDesignerSection | StringLiteral | doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 432 | PanelDesignerSection | StringLiteral | doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 433 | PanelDesignerSection | StringLiteral | pd-doors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 434 | PanelDesignerSection | StringLiteral | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 434 | PanelDesignerSection | StringLiteral | 2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 434 | PanelDesignerSection | StringLiteral | 3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 434 | PanelDesignerSection | StringLiteral | 4 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 443 | PanelDesignerSection | StringLiteral | pd-step-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 443 | PanelDesignerSection | FirstLiteralToken | 2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 443 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 443 | PanelDesignerSection | StringLiteral | title_Weight_fabrication |
| frontend/src/components/sections/PanelDesignerSection.tsx | 443 | PanelDesignerSection | StringLiteral | Weight & fabrication |
| frontend/src/components/sections/PanelDesignerSection.tsx | 444 | PanelDesignerSection | StringLiteral | grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 445 | PanelDesignerSection | StringLiteral | pd-wf |
| frontend/src/components/sections/PanelDesignerSection.tsx | 445 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 445 | PanelDesignerSection | StringLiteral | label_Wastage_factor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 445 | PanelDesignerSection | StringLiteral | Wastage factor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 445 | PanelDesignerSection | StringLiteral | wf |
| frontend/src/components/sections/PanelDesignerSection.tsx | 445 | PanelDesignerSection | StringLiteral | × |
| frontend/src/components/sections/PanelDesignerSection.tsx | 447 | PanelDesignerSection | StringLiteral | pd-wf |
| frontend/src/components/sections/PanelDesignerSection.tsx | 448 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 449 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 450 | PanelDesignerSection | FirstLiteralToken | 0.05 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 451 | PanelDesignerSection | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 453 | PanelDesignerSection | StringLiteral | wastage |
| frontend/src/components/sections/PanelDesignerSection.tsx | 454 | PanelDesignerSection | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 458 | PanelDesignerSection | StringLiteral | pd-fab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 459 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 459 | PanelDesignerSection | StringLiteral | label_Fabrication_rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 459 | PanelDesignerSection | StringLiteral | Fabrication rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 460 | PanelDesignerSection | StringLiteral | fab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 462 | PanelDesignerSection | StringLiteral | ₹/kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 464 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 465 | PanelDesignerSection | StringLiteral | rounded-full bg-destructive px-2 py-0.5 font-display text-[11px] font-semibold tracking-[0.06em] text-white |
| frontend/src/components/sections/PanelDesignerSection.tsx | 466 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 466 | PanelDesignerSection | StringLiteral | text_Enter_rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 466 | PanelDesignerSection | StringLiteral | Enter rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 471 | PanelDesignerSection | StringLiteral | pd-fab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 472 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 473 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 474 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 475 | PanelDesignerSection | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 476 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 476 | PanelDesignerSection | StringLiteral | placeholder_eg_180 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 476 | PanelDesignerSection | StringLiteral | e.g. 180 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 478 | PanelDesignerSection | StringLiteral | fabRate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 479 | PanelDesignerSection | StringLiteral | pr-14 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 486 | PanelDesignerSection | StringLiteral | mt-4 w-full border-collapse text-[14.5px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 492 | PanelDesignerSection | StringLiteral | border-b border-line py-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 493 | PanelDesignerSection | StringLiteral | border-b border-line py-2 text-right font-display font-semibold text-ink tabular |
| frontend/src/components/sections/PanelDesignerSection.tsx | 494 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 494 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 494 | PanelDesignerSection | StringLiteral | text_kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 494 | PanelDesignerSection | StringLiteral |  kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 498 | PanelDesignerSection | StringLiteral | pt-3 font-bold text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 498 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 498 | PanelDesignerSection | StringLiteral | text_Net_sheet_weight |
| frontend/src/components/sections/PanelDesignerSection.tsx | 498 | PanelDesignerSection | StringLiteral | Net sheet weight |
| frontend/src/components/sections/PanelDesignerSection.tsx | 499 | PanelDesignerSection | StringLiteral | pt-3 text-right font-display font-bold text-ink tabular |
| frontend/src/components/sections/PanelDesignerSection.tsx | 500 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 500 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 500 | PanelDesignerSection | StringLiteral | text_kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 500 | PanelDesignerSection | StringLiteral |  kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 505 | PanelDesignerSection | StringLiteral | py-2 text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 506 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 506 | PanelDesignerSection | StringLiteral | text_Enter_your_panel_inputs_then |
| frontend/src/components/sections/PanelDesignerSection.tsx | 506 | PanelDesignerSection | StringLiteral | Enter your panel inputs, then submit to see the weight. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 513 | PanelDesignerSection | StringLiteral | mt-4 grid gap-2.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 515 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 515 | PanelDesignerSection | StringLiteral | template_0_kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 515 | PanelDesignerSection | StringLiteral | {0} kg |
| frontend/src/components/sections/PanelDesignerSection.tsx | 515 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 515 | PanelDesignerSection | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 516 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 516 | PanelDesignerSection | StringLiteral | label_Billed_weight_per_panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 516 | PanelDesignerSection | StringLiteral | Billed weight per panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 523 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 523 | PanelDesignerSection | StringLiteral | text_Enter_rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 523 | PanelDesignerSection | StringLiteral | Enter rate |
| frontend/src/components/sections/PanelDesignerSection.tsx | 524 | PanelDesignerSection | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 526 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 526 | PanelDesignerSection | StringLiteral | label_Fabrication_cost_per_panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 526 | PanelDesignerSection | StringLiteral | Fabrication cost per panel |
| frontend/src/components/sections/PanelDesignerSection.tsx | 533 | PanelDesignerSection | StringLiteral | pd-step-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 533 | PanelDesignerSection | FirstLiteralToken | 3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 533 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 533 | PanelDesignerSection | StringLiteral | title_Feeders |
| frontend/src/components/sections/PanelDesignerSection.tsx | 533 | PanelDesignerSection | StringLiteral | Feeders |
| frontend/src/components/sections/PanelDesignerSection.tsx | 540 | PanelDesignerSection | StringLiteral | mt-4 grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 541 | PanelDesignerSection | StringLiteral | pd-div |
| frontend/src/components/sections/PanelDesignerSection.tsx | 541 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 541 | PanelDesignerSection | StringLiteral | label_Diversity_factor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 541 | PanelDesignerSection | StringLiteral | Diversity factor |
| frontend/src/components/sections/PanelDesignerSection.tsx | 541 | PanelDesignerSection | StringLiteral | div |
| frontend/src/components/sections/PanelDesignerSection.tsx | 543 | PanelDesignerSection | StringLiteral | pd-div |
| frontend/src/components/sections/PanelDesignerSection.tsx | 544 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 545 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 546 | PanelDesignerSection | FirstLiteralToken | 0.05 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 547 | PanelDesignerSection | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 549 | PanelDesignerSection | StringLiteral | diversity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 554 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 554 | PanelDesignerSection | StringLiteral | label_Busbar_material |
| frontend/src/components/sections/PanelDesignerSection.tsx | 554 | PanelDesignerSection | StringLiteral | Busbar material |
| frontend/src/components/sections/PanelDesignerSection.tsx | 555 | PanelDesignerSection | StringLiteral | mat |
| frontend/src/components/sections/PanelDesignerSection.tsx | 560 | PanelDesignerSection | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 560 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 560 | PanelDesignerSection | StringLiteral | label_Aluminium |
| frontend/src/components/sections/PanelDesignerSection.tsx | 560 | PanelDesignerSection | StringLiteral | Aluminium |
| frontend/src/components/sections/PanelDesignerSection.tsx | 561 | PanelDesignerSection | StringLiteral | cu |
| frontend/src/components/sections/PanelDesignerSection.tsx | 561 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 561 | PanelDesignerSection | StringLiteral | label_Copper |
| frontend/src/components/sections/PanelDesignerSection.tsx | 561 | PanelDesignerSection | StringLiteral | Copper |
| frontend/src/components/sections/PanelDesignerSection.tsx | 568 | PanelDesignerSection | StringLiteral | mt-4 grid gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 572 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 572 | PanelDesignerSection | StringLiteral | template_Incomer_0_A_1_2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 572 | PanelDesignerSection | StringLiteral | Incomer: {0} A {1}, {2} |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | StringLiteral | text_Why_connected_load |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | StringLiteral | Why: connected load  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | StringLiteral | text_A_per_phase_diversity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | StringLiteral |  A per phase × diversity |
| frontend/src/components/sections/PanelDesignerSection.tsx | 574 | PanelDesignerSection | StringLiteral |   |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | text_copy3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral |  =  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | text_A_largest_outgoing |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral |  A; largest outgoing  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | text_A_Next_standard_rating_above |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral |  A. Next standard rating above both is  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral | text_A |
| frontend/src/components/sections/PanelDesignerSection.tsx | 575 | PanelDesignerSection | StringLiteral |  A. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 579 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 579 | PanelDesignerSection | StringLiteral | template_Busbar_0_1_per_phase2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 579 | PanelDesignerSection | StringLiteral | Busbar: {0} {1} per phase{2} |
| frontend/src/components/sections/PanelDesignerSection.tsx | 580 | PanelDesignerSection | TemplateHead | , neutral  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 580 | PanelDesignerSection | LastTemplateToken |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 581 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | text_Why |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | Why:  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | text_A2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral |  A ÷  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | al |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | FirstLiteralToken | 0.8 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | FirstLiteralToken | 1.6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral | text_Amm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral |  A/mm² = |
| frontend/src/components/sections/PanelDesignerSection.tsx | 583 | PanelDesignerSection | StringLiteral |   |
| frontend/src/components/sections/PanelDesignerSection.tsx | 584 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 584 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 584 | PanelDesignerSection | StringLiteral | text_mm_needed |
| frontend/src/components/sections/PanelDesignerSection.tsx | 584 | PanelDesignerSection | StringLiteral |  mm² needed; |
| frontend/src/components/sections/PanelDesignerSection.tsx | 584 | PanelDesignerSection | StringLiteral |   |
| frontend/src/components/sections/PanelDesignerSection.tsx | 585 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 585 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 585 | PanelDesignerSection | StringLiteral | template_0_runs_of |
| frontend/src/components/sections/PanelDesignerSection.tsx | 585 | PanelDesignerSection | StringLiteral | {0} runs of  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 585 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | text_copy |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral |  ×  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | text_gives |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral |  gives  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | text_mm2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral |  mm². |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral | text_Neutral_sized_at_half_of |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral |  Neutral sized at half of phase. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 586 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 589 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 589 | PanelDesignerSection | StringLiteral | title_Busbar_special_design_needed |
| frontend/src/components/sections/PanelDesignerSection.tsx | 589 | PanelDesignerSection | StringLiteral | Busbar: special design needed |
| frontend/src/components/sections/PanelDesignerSection.tsx | 590 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 590 | PanelDesignerSection | StringLiteral | text_Above |
| frontend/src/components/sections/PanelDesignerSection.tsx | 590 | PanelDesignerSection | StringLiteral | Above  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 590 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 590 | PanelDesignerSection | StringLiteral | text_A_get_the_busbar_designed |
| frontend/src/components/sections/PanelDesignerSection.tsx | 590 | PanelDesignerSection | StringLiteral |  A, get the busbar designed for your enclosure. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 594 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 594 | PanelDesignerSection | StringLiteral | title_Incomer_and_busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 594 | PanelDesignerSection | StringLiteral | Incomer and busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | PanelDesignerSection | StringLiteral | text_Add_at_least_one_feeder |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | PanelDesignerSection | StringLiteral | Add at least one feeder with a rating and submit again to get a suggested incomer and busbar. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | PanelDesignerSection | StringLiteral | text_Submit_your_panel_inputs_to |
| frontend/src/components/sections/PanelDesignerSection.tsx | 595 | PanelDesignerSection | StringLiteral | Submit your panel inputs to see the suggested incomer and busbar. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 602 | PanelDesignerSection | StringLiteral | pd-step-4 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 602 | PanelDesignerSection | FirstLiteralToken | 4 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 602 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 602 | PanelDesignerSection | StringLiteral | title_Quick_price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 602 | PanelDesignerSection | StringLiteral | Quick price |
| frontend/src/components/sections/PanelDesignerSection.tsx | 603 | PanelDesignerSection | StringLiteral | grid gap-3.5 sm:grid-cols-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 606 | PanelDesignerSection | StringLiteral | busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 606 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 606 | PanelDesignerSection | StringLiteral | text_Busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 606 | PanelDesignerSection | StringLiteral | Busbar |
| frontend/src/components/sections/PanelDesignerSection.tsx | 606 | PanelDesignerSection | StringLiteral | cbus |
| frontend/src/components/sections/PanelDesignerSection.tsx | 607 | PanelDesignerSection | StringLiteral | wiring |
| frontend/src/components/sections/PanelDesignerSection.tsx | 607 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 607 | PanelDesignerSection | StringLiteral | text_Wiring |
| frontend/src/components/sections/PanelDesignerSection.tsx | 607 | PanelDesignerSection | StringLiteral | Wiring |
| frontend/src/components/sections/PanelDesignerSection.tsx | 607 | PanelDesignerSection | StringLiteral | cwire |
| frontend/src/components/sections/PanelDesignerSection.tsx | 608 | PanelDesignerSection | StringLiteral | switchgear |
| frontend/src/components/sections/PanelDesignerSection.tsx | 608 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 608 | PanelDesignerSection | StringLiteral | text_Switchgear |
| frontend/src/components/sections/PanelDesignerSection.tsx | 608 | PanelDesignerSection | StringLiteral | Switchgear |
| frontend/src/components/sections/PanelDesignerSection.tsx | 608 | PanelDesignerSection | StringLiteral | csw |
| frontend/src/components/sections/PanelDesignerSection.tsx | 609 | PanelDesignerSection | StringLiteral | accessories |
| frontend/src/components/sections/PanelDesignerSection.tsx | 609 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 609 | PanelDesignerSection | StringLiteral | text_Accessories |
| frontend/src/components/sections/PanelDesignerSection.tsx | 609 | PanelDesignerSection | StringLiteral | Accessories |
| frontend/src/components/sections/PanelDesignerSection.tsx | 609 | PanelDesignerSection | StringLiteral | cacc |
| frontend/src/components/sections/PanelDesignerSection.tsx | 610 | PanelDesignerSection | StringLiteral | labour |
| frontend/src/components/sections/PanelDesignerSection.tsx | 610 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 610 | PanelDesignerSection | StringLiteral | text_Labour |
| frontend/src/components/sections/PanelDesignerSection.tsx | 610 | PanelDesignerSection | StringLiteral | Labour |
| frontend/src/components/sections/PanelDesignerSection.tsx | 610 | PanelDesignerSection | StringLiteral | clab |
| frontend/src/components/sections/PanelDesignerSection.tsx | 615 | PanelDesignerSection | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 615 | PanelDesignerSection | LastTemplateToken |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 619 | PanelDesignerSection | StringLiteral | ₹ |
| frontend/src/components/sections/PanelDesignerSection.tsx | 620 | PanelDesignerSection | StringLiteral | start |
| frontend/src/components/sections/PanelDesignerSection.tsx | 623 | PanelDesignerSection | TemplateHead | pd- |
| frontend/src/components/sections/PanelDesignerSection.tsx | 623 | PanelDesignerSection | LastTemplateToken |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 624 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 625 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 626 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 627 | PanelDesignerSection | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 628 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 628 | PanelDesignerSection | StringLiteral | placeholder_0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 628 | PanelDesignerSection | StringLiteral | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 631 | PanelDesignerSection | StringLiteral | pl-7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 637 | PanelDesignerSection | StringLiteral | pd-fabcost |
| frontend/src/components/sections/PanelDesignerSection.tsx | 638 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 638 | PanelDesignerSection | StringLiteral | label_Fabrication_from_step_2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 638 | PanelDesignerSection | StringLiteral | Fabrication (from step 2) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 640 | PanelDesignerSection | StringLiteral | ₹ |
| frontend/src/components/sections/PanelDesignerSection.tsx | 641 | PanelDesignerSection | StringLiteral | start |
| frontend/src/components/sections/PanelDesignerSection.tsx | 644 | PanelDesignerSection | StringLiteral | pd-fabcost |
| frontend/src/components/sections/PanelDesignerSection.tsx | 646 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 647 | PanelDesignerSection | StringLiteral | en-IN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 647 | PanelDesignerSection | StringLiteral | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 648 | PanelDesignerSection | StringLiteral | bg-soft pl-7 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 653 | PanelDesignerSection | StringLiteral | mt-3.5 grid gap-3.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 654 | PanelDesignerSection | StringLiteral | pd-profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 654 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 654 | PanelDesignerSection | StringLiteral | label_Profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 654 | PanelDesignerSection | StringLiteral | Profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 654 | PanelDesignerSection | StringLiteral | profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 654 | PanelDesignerSection | StringLiteral | % |
| frontend/src/components/sections/PanelDesignerSection.tsx | 656 | PanelDesignerSection | StringLiteral | pd-profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 657 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 658 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 659 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 660 | PanelDesignerSection | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 662 | PanelDesignerSection | StringLiteral | profit |
| frontend/src/components/sections/PanelDesignerSection.tsx | 663 | PanelDesignerSection | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 666 | PanelDesignerSection | StringLiteral | pd-gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 666 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 666 | PanelDesignerSection | StringLiteral | label_GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 666 | PanelDesignerSection | StringLiteral | GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 666 | PanelDesignerSection | StringLiteral | gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 666 | PanelDesignerSection | StringLiteral | % |
| frontend/src/components/sections/PanelDesignerSection.tsx | 668 | PanelDesignerSection | StringLiteral | pd-gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 669 | PanelDesignerSection | StringLiteral | number |
| frontend/src/components/sections/PanelDesignerSection.tsx | 670 | PanelDesignerSection | FirstLiteralToken | 0 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 671 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 672 | PanelDesignerSection | StringLiteral | decimal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 674 | PanelDesignerSection | StringLiteral | gst |
| frontend/src/components/sections/PanelDesignerSection.tsx | 675 | PanelDesignerSection | StringLiteral | pr-10 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 682 | PanelDesignerSection | StringLiteral | mt-4 grid gap-2.5 sm:grid-cols-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 684 | PanelDesignerSection | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 685 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 685 | PanelDesignerSection | StringLiteral | label_Your_cost_per_panel_internal |
| frontend/src/components/sections/PanelDesignerSection.tsx | 685 | PanelDesignerSection | StringLiteral | Your cost per panel (internal) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 688 | PanelDesignerSection | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 689 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 689 | PanelDesignerSection | StringLiteral | label_Selling_price_per_panel_before |
| frontend/src/components/sections/PanelDesignerSection.tsx | 689 | PanelDesignerSection | StringLiteral | Selling price per panel, before GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 692 | PanelDesignerSection | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 693 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 693 | PanelDesignerSection | StringLiteral | template_Selling_price_per_panel_with |
| frontend/src/components/sections/PanelDesignerSection.tsx | 693 | PanelDesignerSection | StringLiteral | Selling price per panel, with {0}% GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 697 | PanelDesignerSection | StringLiteral | — |
| frontend/src/components/sections/PanelDesignerSection.tsx | 698 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 698 | PanelDesignerSection | StringLiteral | template_Total_for_0_panel1_with |
| frontend/src/components/sections/PanelDesignerSection.tsx | 698 | PanelDesignerSection | StringLiteral | Total for {0} panel{1}, with GST |
| frontend/src/components/sections/PanelDesignerSection.tsx | 698 | PanelDesignerSection | FirstLiteralToken | 1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 698 | PanelDesignerSection | StringLiteral | s |
| frontend/src/components/sections/PanelDesignerSection.tsx | 698 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 704 | PanelDesignerSection | StringLiteral | mt-3 rounded-lg bg-[#FDEDED] px-3 py-2.5 text-[13.5px] text-[#7A1F1F] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 705 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 705 | PanelDesignerSection | StringLiteral | text_Fabrication_rate_is_missing_in |
| frontend/src/components/sections/PanelDesignerSection.tsx | 705 | PanelDesignerSection | StringLiteral | Fabrication rate is missing in step 2, so this price leaves out fabrication cost. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 710 | PanelDesignerSection | StringLiteral | pd-step-5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 710 | PanelDesignerSection | FirstLiteralToken | 5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 710 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 710 | PanelDesignerSection | StringLiteral | title_WhatsApp_summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 710 | PanelDesignerSection | StringLiteral | WhatsApp summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 711 | PanelDesignerSection | StringLiteral | pd-summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 711 | PanelDesignerSection | StringLiteral | sr-only |
| frontend/src/components/sections/PanelDesignerSection.tsx | 712 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 712 | PanelDesignerSection | StringLiteral | text_Summary_to_send |
| frontend/src/components/sections/PanelDesignerSection.tsx | 712 | PanelDesignerSection | StringLiteral | Summary to send |
| frontend/src/components/sections/PanelDesignerSection.tsx | 714 | PanelDesignerSection | StringLiteral | pd-summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 717 | PanelDesignerSection | StringLiteral | min-h-[220px] w-full resize-y rounded-lg border-[1.5px] border-line bg-[#FAFCFF] px-3.5 py-3 font-mono text-sm leading-[1.55] text-body |
| frontend/src/components/sections/PanelDesignerSection.tsx | 719 | PanelDesignerSection | StringLiteral | mt-3 flex flex-wrap items-center gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 721 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 721 | PanelDesignerSection | StringLiteral | text_Copy_summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 721 | PanelDesignerSection | StringLiteral | Copy summary |
| frontend/src/components/sections/PanelDesignerSection.tsx | 722 | PanelDesignerSection | TemplateHead | https://wa.me/?text= |
| frontend/src/components/sections/PanelDesignerSection.tsx | 722 | PanelDesignerSection | LastTemplateToken |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 723 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 723 | PanelDesignerSection | StringLiteral | text_Open_in_WhatsApp |
| frontend/src/components/sections/PanelDesignerSection.tsx | 723 | PanelDesignerSection | StringLiteral | Open in WhatsApp |
| frontend/src/components/sections/PanelDesignerSection.tsx | 724 | PanelDesignerSection | StringLiteral | text-[13.5px] text-[#14532D] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 724 | PanelDesignerSection | StringLiteral | polite |
| frontend/src/components/sections/PanelDesignerSection.tsx | 728 | PanelDesignerSection | StringLiteral | mt-2.5 text-[13px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 729 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 729 | PanelDesignerSection | StringLiteral | text_Your_costs_and_profit_never |
| frontend/src/components/sections/PanelDesignerSection.tsx | 729 | PanelDesignerSection | StringLiteral | Your costs and profit never appear in this summary. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 733 | PanelDesignerSection | StringLiteral | pd-step-6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 733 | PanelDesignerSection | FirstLiteralToken | 6 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 733 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 733 | PanelDesignerSection | StringLiteral | title_Saved_jobs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 733 | PanelDesignerSection | StringLiteral | Saved jobs |
| frontend/src/components/sections/PanelDesignerSection.tsx | 734 | PanelDesignerSection | StringLiteral | -mt-3 mb-3 text-[15px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | text_copy4 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | ( |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | text_of |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral |  of  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | text_copy5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 735 | PanelDesignerSection | StringLiteral | ) |
| frontend/src/components/sections/PanelDesignerSection.tsx | 737 | PanelDesignerSection | StringLiteral | grid gap-2 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 742 | PanelDesignerSection | StringLiteral | flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 744 | PanelDesignerSection | StringLiteral | min-w-0 flex-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 745 | PanelDesignerSection | StringLiteral | font-display text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 746 | PanelDesignerSection | StringLiteral | block text-[12.5px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 747 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 747 | PanelDesignerSection | StringLiteral | text_Saved |
| frontend/src/components/sections/PanelDesignerSection.tsx | 747 | PanelDesignerSection | StringLiteral | Saved |
| frontend/src/components/sections/PanelDesignerSection.tsx | 747 | PanelDesignerSection | StringLiteral |   |
| frontend/src/components/sections/PanelDesignerSection.tsx | 748 | PanelDesignerSection | StringLiteral | en-IN |
| frontend/src/components/sections/PanelDesignerSection.tsx | 749 | PanelDesignerSection | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 750 | PanelDesignerSection | StringLiteral | short |
| frontend/src/components/sections/PanelDesignerSection.tsx | 751 | PanelDesignerSection | StringLiteral | numeric |
| frontend/src/components/sections/PanelDesignerSection.tsx | 753 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 753 | PanelDesignerSection | StringLiteral | text_open_now |
| frontend/src/components/sections/PanelDesignerSection.tsx | 753 | PanelDesignerSection | StringLiteral |  · open now |
| frontend/src/components/sections/PanelDesignerSection.tsx | 753 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 762 | PanelDesignerSection | StringLiteral |  |
| frontend/src/components/sections/PanelDesignerSection.tsx | 763 | PanelDesignerSection | StringLiteral | pd-step-1 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 763 | PanelDesignerSection | StringLiteral | smooth |
| frontend/src/components/sections/PanelDesignerSection.tsx | 766 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 766 | PanelDesignerSection | StringLiteral | text_Open |
| frontend/src/components/sections/PanelDesignerSection.tsx | 766 | PanelDesignerSection | StringLiteral | Open |
| frontend/src/components/sections/PanelDesignerSection.tsx | 768 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 768 | PanelDesignerSection | StringLiteral | text_Delete |
| frontend/src/components/sections/PanelDesignerSection.tsx | 768 | PanelDesignerSection | StringLiteral | Delete |
| frontend/src/components/sections/PanelDesignerSection.tsx | 772 | PanelDesignerSection | StringLiteral | rounded-lg border border-dashed border-line p-3.5 text-sm text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 773 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 773 | PanelDesignerSection | StringLiteral | text_No_saved_jobs_yet_Fill |
| frontend/src/components/sections/PanelDesignerSection.tsx | 773 | PanelDesignerSection | StringLiteral | No saved jobs yet. Fill in a panel and tap “Save this job”. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 777 | PanelDesignerSection | StringLiteral | mt-3 flex flex-wrap items-center gap-2.5 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 779 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 779 | PanelDesignerSection | StringLiteral | text_Save_this_job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 779 | PanelDesignerSection | StringLiteral | Save this job |
| frontend/src/components/sections/PanelDesignerSection.tsx | 780 | PanelDesignerSection | StringLiteral | text-[13.5px] text-[#14532D] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 780 | PanelDesignerSection | StringLiteral | polite |
| frontend/src/components/sections/PanelDesignerSection.tsx | 784 | PanelDesignerSection | StringLiteral | mt-2.5 text-[13px] text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 785 | PanelDesignerSection | StringLiteral | home.panelDesigner |
| frontend/src/components/sections/PanelDesignerSection.tsx | 785 | PanelDesignerSection | StringLiteral | text_Jobs_are_saved_in_this |
| frontend/src/components/sections/PanelDesignerSection.tsx | 785 | PanelDesignerSection | StringLiteral | Jobs are saved in this browser on this device. |
| frontend/src/components/sections/PanelDesignerSection.tsx | 812 | className | StringLiteral | inline-flex cursor-pointer items-center gap-2 rounded-full border-[1.5px] font-display font-semibold no-underline transition-colors |
| frontend/src/components/sections/PanelDesignerSection.tsx | 813 | className | StringLiteral | px-3 py-1.5 text-[13px] |
| frontend/src/components/sections/PanelDesignerSection.tsx | 813 | className | StringLiteral | px-4 py-2.5 text-sm |
| frontend/src/components/sections/PanelDesignerSection.tsx | 815 | className | StringLiteral | border-blue bg-blue text-white hover:bg-blue-dark |
| frontend/src/components/sections/PanelDesignerSection.tsx | 816 | className | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 817 | className | StringLiteral | hover:border-destructive hover:text-destructive |
| frontend/src/components/sections/PanelDesignerSection.tsx | 822 | ToolButton | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 822 | ToolButton | StringLiteral | _blank |
| frontend/src/components/sections/PanelDesignerSection.tsx | 822 | ToolButton | StringLiteral | noopener noreferrer |
| frontend/src/components/sections/PanelDesignerSection.tsx | 828 | ToolButton | StringLiteral | outline |
| frontend/src/components/sections/PanelDesignerSection.tsx | 828 | ToolButton | StringLiteral | button |
| frontend/src/components/sections/PanelDesignerSection.tsx | 846 | RecCard | StringLiteral | rounded-lg border border-line border-l-4 px-3.5 py-3 |
| frontend/src/components/sections/PanelDesignerSection.tsx | 847 | RecCard | StringLiteral | border-l-line |
| frontend/src/components/sections/PanelDesignerSection.tsx | 847 | RecCard | StringLiteral | border-l-blue |
| frontend/src/components/sections/PanelDesignerSection.tsx | 850 | RecCard | StringLiteral | font-display text-lg font-bold |
| frontend/src/components/sections/PanelDesignerSection.tsx | 850 | RecCard | StringLiteral | text-sub |
| frontend/src/components/sections/PanelDesignerSection.tsx | 850 | RecCard | StringLiteral | text-ink |
| frontend/src/components/sections/PanelDesignerSection.tsx | 853 | RecCard | StringLiteral | mt-1 text-[13.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | FEEDER_TYPES | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | FEEDER_TYPES | StringLiteral | MCCB |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | FEEDER_TYPES | StringLiteral | RCBO |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | FEEDER_TYPES | StringLiteral | Motor (DOL) |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | FEEDER_TYPES | StringLiteral | Motor (S/D) |
| frontend/src/pages/PanelDesignerPage.tsx | 31 | FEEDER_TYPES | StringLiteral | Socket |
| frontend/src/pages/PanelDesignerPage.tsx | 32 | POLES | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 32 | POLES | StringLiteral | 2P |
| frontend/src/pages/PanelDesignerPage.tsx | 32 | POLES | StringLiteral | 3P |
| frontend/src/pages/PanelDesignerPage.tsx | 32 | POLES | StringLiteral | 4P |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | SPDB |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | PDB |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | MLDB |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | MCC |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | PCC |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | APFC |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | ACDB |
| frontend/src/pages/PanelDesignerPage.tsx | 34 | PANEL_TYPES | StringLiteral | DCDB |
| frontend/src/pages/PanelDesignerPage.tsx | 37 | getTABS | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 37 | getTABS | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 37 | getTABS | StringLiteral | label_GA_drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 37 | getTABS | StringLiteral | GA drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 38 | getTABS | StringLiteral | sld |
| frontend/src/pages/PanelDesignerPage.tsx | 38 | getTABS | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 38 | getTABS | StringLiteral | label_SLD |
| frontend/src/pages/PanelDesignerPage.tsx | 38 | getTABS | StringLiteral | SLD |
| frontend/src/pages/PanelDesignerPage.tsx | 39 | getTABS | StringLiteral | cost |
| frontend/src/pages/PanelDesignerPage.tsx | 39 | getTABS | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 39 | getTABS | StringLiteral | label_Cost_breakup |
| frontend/src/pages/PanelDesignerPage.tsx | 39 | getTABS | StringLiteral | Cost breakup |
| frontend/src/pages/PanelDesignerPage.tsx | 40 | getTABS | StringLiteral | bal |
| frontend/src/pages/PanelDesignerPage.tsx | 40 | getTABS | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 40 | getTABS | StringLiteral | label_Phase_balance |
| frontend/src/pages/PanelDesignerPage.tsx | 40 | getTABS | StringLiteral | Phase balance |
| frontend/src/pages/PanelDesignerPage.tsx | 41 | getTABS | StringLiteral | quote |
| frontend/src/pages/PanelDesignerPage.tsx | 41 | getTABS | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 41 | getTABS | StringLiteral | label_Quotation_PDF |
| frontend/src/pages/PanelDesignerPage.tsx | 41 | getTABS | StringLiteral | Quotation PDF |
| frontend/src/pages/PanelDesignerPage.tsx | 42 | getTABS | StringLiteral | wa |
| frontend/src/pages/PanelDesignerPage.tsx | 42 | getTABS | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 42 | getTABS | StringLiteral | label_WhatsApp |
| frontend/src/pages/PanelDesignerPage.tsx | 42 | getTABS | StringLiteral | WhatsApp |
| frontend/src/pages/PanelDesignerPage.tsx | 46 | money | TemplateHead | ₹ |
| frontend/src/pages/PanelDesignerPage.tsx | 46 | money | StringLiteral | en-IN |
| frontend/src/pages/PanelDesignerPage.tsx | 46 | money | LastTemplateToken |  |
| frontend/src/pages/PanelDesignerPage.tsx | 64 | Field | StringLiteral | flex min-w-0 flex-col gap-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 65 | Field | StringLiteral | font-display text-[13px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 69 | Field | StringLiteral | relative |
| frontend/src/pages/PanelDesignerPage.tsx | 71 | Field | StringLiteral | pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-sub not-italic |
| frontend/src/pages/PanelDesignerPage.tsx | 83 | Note | StringLiteral | mt-2 text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 97 | Pill | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 98 | Pill | StringLiteral | tab |
| frontend/src/pages/PanelDesignerPage.tsx | 102 | Pill | StringLiteral | min-h-[38px] cursor-pointer rounded-full border-[1.5px] px-3.5 py-1.5 font-display text-[13px] font-semibold transition-colors |
| frontend/src/pages/PanelDesignerPage.tsx | 104 | Pill | StringLiteral | border-ink bg-ink text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 105 | Pill | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 124 | GhostButton | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 127 | GhostButton | StringLiteral | inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 py-2 font-display text-sm font-semibold transition-colors |
| frontend/src/pages/PanelDesignerPage.tsx | 129 | GhostButton | StringLiteral | border-blue bg-blue text-white hover:bg-blue-dark |
| frontend/src/pages/PanelDesignerPage.tsx | 130 | GhostButton | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 143 | vbW | FirstLiteralToken | 560 |
| frontend/src/pages/PanelDesignerPage.tsx | 144 | vbH | FirstLiteralToken | 520 |
| frontend/src/pages/PanelDesignerPage.tsx | 145 | scale | FirstLiteralToken | 140 |
| frontend/src/pages/PanelDesignerPage.tsx | 145 | scale | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 145 | scale | FirstLiteralToken | 140 |
| frontend/src/pages/PanelDesignerPage.tsx | 145 | scale | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 148 | x | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 149 | y | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 150 | doorW | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 153 | GaDrawing | TemplateHead | 0 0  |
| frontend/src/pages/PanelDesignerPage.tsx | 153 | GaDrawing | TemplateMiddle |   |
| frontend/src/pages/PanelDesignerPage.tsx | 153 | GaDrawing | LastTemplateToken |  |
| frontend/src/pages/PanelDesignerPage.tsx | 153 | GaDrawing | StringLiteral | img |
| frontend/src/pages/PanelDesignerPage.tsx | 153 | GaDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 153 | GaDrawing | StringLiteral | template_General_arrangement_front_view_0 |
| frontend/src/pages/PanelDesignerPage.tsx | 153 | GaDrawing | StringLiteral | General arrangement front view, {0} by {1} by {2} millimetres |
| frontend/src/pages/PanelDesignerPage.tsx | 154 | GaDrawing | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 154 | GaDrawing | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 154 | GaDrawing | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 156 | GaDrawing | StringLiteral | #F5F7FA |
| frontend/src/pages/PanelDesignerPage.tsx | 156 | GaDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 156 | GaDrawing | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 161 | GaDrawing | FirstLiteralToken | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 162 | GaDrawing | FirstLiteralToken | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 163 | GaDrawing | FirstLiteralToken | 16 |
| frontend/src/pages/PanelDesignerPage.tsx | 164 | GaDrawing | FirstLiteralToken | 16 |
| frontend/src/pages/PanelDesignerPage.tsx | 165 | GaDrawing | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 166 | GaDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 167 | GaDrawing | StringLiteral | 1.2 |
| frontend/src/pages/PanelDesignerPage.tsx | 171 | GaDrawing | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 171 | GaDrawing | FirstLiteralToken | 22 |
| frontend/src/pages/PanelDesignerPage.tsx | 172 | GaDrawing | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 172 | GaDrawing | FirstLiteralToken | 14 |
| frontend/src/pages/PanelDesignerPage.tsx | 173 | GaDrawing | StringLiteral | 6 |
| frontend/src/pages/PanelDesignerPage.tsx | 174 | GaDrawing | StringLiteral | 28 |
| frontend/src/pages/PanelDesignerPage.tsx | 175 | GaDrawing | StringLiteral | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 176 | GaDrawing | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | FirstLiteralToken | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | FirstLiteralToken | 46 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | FirstLiteralToken | 16 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | StringLiteral | 38 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | StringLiteral | #EEF4FC |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | StringLiteral | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 181 | GaDrawing | StringLiteral | 4 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 182 | GaDrawing | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 182 | GaDrawing | FirstLiteralToken | 22 |
| frontend/src/pages/PanelDesignerPage.tsx | 182 | GaDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 182 | GaDrawing | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 182 | GaDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 183 | GaDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 183 | GaDrawing | StringLiteral | text_Gland_plate |
| frontend/src/pages/PanelDesignerPage.tsx | 183 | GaDrawing | StringLiteral | Gland plate |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | GaDrawing | FirstLiteralToken | 26 |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | GaDrawing | FirstLiteralToken | 26 |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | GaDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 185 | GaDrawing | StringLiteral | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 186 | GaDrawing | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 186 | GaDrawing | FirstLiteralToken | 44 |
| frontend/src/pages/PanelDesignerPage.tsx | 186 | GaDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 186 | GaDrawing | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 186 | GaDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 186 | GaDrawing | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 187 | GaDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 187 | GaDrawing | StringLiteral | text_mm |
| frontend/src/pages/PanelDesignerPage.tsx | 187 | GaDrawing | StringLiteral |  mm |
| frontend/src/pages/PanelDesignerPage.tsx | 189 | GaDrawing | FirstLiteralToken | 26 |
| frontend/src/pages/PanelDesignerPage.tsx | 189 | GaDrawing | FirstLiteralToken | 26 |
| frontend/src/pages/PanelDesignerPage.tsx | 189 | GaDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 189 | GaDrawing | StringLiteral | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 191 | GaDrawing | FirstLiteralToken | 34 |
| frontend/src/pages/PanelDesignerPage.tsx | 192 | GaDrawing | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 193 | GaDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 194 | GaDrawing | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 195 | GaDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 196 | GaDrawing | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 197 | GaDrawing | TemplateHead | rotate(-90  |
| frontend/src/pages/PanelDesignerPage.tsx | 197 | GaDrawing | FirstLiteralToken | 34 |
| frontend/src/pages/PanelDesignerPage.tsx | 197 | GaDrawing | TemplateMiddle |   |
| frontend/src/pages/PanelDesignerPage.tsx | 197 | GaDrawing | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 197 | GaDrawing | LastTemplateToken | ) |
| frontend/src/pages/PanelDesignerPage.tsx | 199 | GaDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 199 | GaDrawing | StringLiteral | text_mm |
| frontend/src/pages/PanelDesignerPage.tsx | 199 | GaDrawing | StringLiteral |  mm |
| frontend/src/pages/PanelDesignerPage.tsx | 201 | GaDrawing | FirstLiteralToken | 24 |
| frontend/src/pages/PanelDesignerPage.tsx | 201 | GaDrawing | FirstLiteralToken | 34 |
| frontend/src/pages/PanelDesignerPage.tsx | 201 | GaDrawing | StringLiteral | end |
| frontend/src/pages/PanelDesignerPage.tsx | 201 | GaDrawing | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 201 | GaDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | GaDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | GaDrawing | StringLiteral | text_Depth |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | GaDrawing | StringLiteral | Depth  |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | GaDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | GaDrawing | StringLiteral | text_mm |
| frontend/src/pages/PanelDesignerPage.tsx | 202 | GaDrawing | StringLiteral |  mm |
| frontend/src/pages/PanelDesignerPage.tsx | 203 | GaDrawing | FirstLiteralToken | 24 |
| frontend/src/pages/PanelDesignerPage.tsx | 203 | GaDrawing | FirstLiteralToken | 34 |
| frontend/src/pages/PanelDesignerPage.tsx | 203 | GaDrawing | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 203 | GaDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 203 | GaDrawing | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 204 | GaDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 204 | GaDrawing | StringLiteral | text_FRONT_VIEW_GA |
| frontend/src/pages/PanelDesignerPage.tsx | 204 | GaDrawing | StringLiteral | FRONT VIEW · GA |
| frontend/src/pages/PanelDesignerPage.tsx | 210 | ways | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 210 | ways | FirstLiteralToken | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 211 | gap | FirstLiteralToken | 760 |
| frontend/src/pages/PanelDesignerPage.tsx | 211 | gap | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 214 | SldDrawing | StringLiteral | 0 0 760 420 |
| frontend/src/pages/PanelDesignerPage.tsx | 214 | SldDrawing | StringLiteral | img |
| frontend/src/pages/PanelDesignerPage.tsx | 214 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 214 | SldDrawing | StringLiteral | aria_label_Single_line_diagram |
| frontend/src/pages/PanelDesignerPage.tsx | 214 | SldDrawing | StringLiteral | Single line diagram |
| frontend/src/pages/PanelDesignerPage.tsx | 215 | SldDrawing | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 215 | SldDrawing | StringLiteral | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 215 | SldDrawing | StringLiteral | 760 |
| frontend/src/pages/PanelDesignerPage.tsx | 215 | SldDrawing | StringLiteral | 420 |
| frontend/src/pages/PanelDesignerPage.tsx | 215 | SldDrawing | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 216 | SldDrawing | StringLiteral | 24 |
| frontend/src/pages/PanelDesignerPage.tsx | 216 | SldDrawing | StringLiteral | 30 |
| frontend/src/pages/PanelDesignerPage.tsx | 216 | SldDrawing | StringLiteral | 13 |
| frontend/src/pages/PanelDesignerPage.tsx | 216 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 216 | SldDrawing | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 217 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 217 | SldDrawing | StringLiteral | text_SINGLE_LINE_DIAGRAM |
| frontend/src/pages/PanelDesignerPage.tsx | 217 | SldDrawing | StringLiteral | SINGLE LINE DIAGRAM |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | SldDrawing | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | SldDrawing | StringLiteral | 48 |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | SldDrawing | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | SldDrawing | StringLiteral | 96 |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 219 | SldDrawing | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | SldDrawing | StringLiteral | 352 |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | SldDrawing | StringLiteral | 96 |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | SldDrawing | StringLiteral | 56 |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | SldDrawing | StringLiteral | 34 |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | SldDrawing | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 220 | SldDrawing | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 221 | SldDrawing | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 221 | SldDrawing | StringLiteral | 118 |
| frontend/src/pages/PanelDesignerPage.tsx | 221 | SldDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 221 | SldDrawing | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 221 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 221 | SldDrawing | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 222 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 222 | SldDrawing | StringLiteral | text_A |
| frontend/src/pages/PanelDesignerPage.tsx | 222 | SldDrawing | StringLiteral | A |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | SldDrawing | StringLiteral | 420 |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | SldDrawing | StringLiteral | 118 |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | SldDrawing | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 223 | SldDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | SldDrawing | StringLiteral | text_Incomer_MCCB |
| frontend/src/pages/PanelDesignerPage.tsx | 224 | SldDrawing | StringLiteral | Incomer MCCB |
| frontend/src/pages/PanelDesignerPage.tsx | 226 | SldDrawing | StringLiteral | 40 |
| frontend/src/pages/PanelDesignerPage.tsx | 226 | SldDrawing | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 226 | SldDrawing | StringLiteral | 720 |
| frontend/src/pages/PanelDesignerPage.tsx | 226 | SldDrawing | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 226 | SldDrawing | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 226 | SldDrawing | StringLiteral | 5 |
| frontend/src/pages/PanelDesignerPage.tsx | 227 | SldDrawing | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 227 | SldDrawing | StringLiteral | 130 |
| frontend/src/pages/PanelDesignerPage.tsx | 227 | SldDrawing | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 227 | SldDrawing | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 227 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 227 | SldDrawing | StringLiteral | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | SldDrawing | StringLiteral | 40 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | SldDrawing | StringLiteral | 160 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | SldDrawing | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | SldDrawing | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 228 | SldDrawing | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 229 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 229 | SldDrawing | StringLiteral | text_BUSBAR |
| frontend/src/pages/PanelDesignerPage.tsx | 229 | SldDrawing | StringLiteral | BUSBAR |
| frontend/src/pages/PanelDesignerPage.tsx | 232 | cx | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 235 | SldDrawing | StringLiteral | 170 |
| frontend/src/pages/PanelDesignerPage.tsx | 235 | SldDrawing | StringLiteral | 226 |
| frontend/src/pages/PanelDesignerPage.tsx | 235 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 235 | SldDrawing | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 236 | SldDrawing | FirstLiteralToken | 22 |
| frontend/src/pages/PanelDesignerPage.tsx | 236 | SldDrawing | StringLiteral | 226 |
| frontend/src/pages/PanelDesignerPage.tsx | 236 | SldDrawing | StringLiteral | 44 |
| frontend/src/pages/PanelDesignerPage.tsx | 236 | SldDrawing | StringLiteral | 30 |
| frontend/src/pages/PanelDesignerPage.tsx | 236 | SldDrawing | StringLiteral | #FFFFFF |
| frontend/src/pages/PanelDesignerPage.tsx | 236 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 236 | SldDrawing | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 237 | SldDrawing | StringLiteral | 246 |
| frontend/src/pages/PanelDesignerPage.tsx | 237 | SldDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 237 | SldDrawing | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 237 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 237 | SldDrawing | StringLiteral | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 238 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 238 | SldDrawing | StringLiteral | text_A |
| frontend/src/pages/PanelDesignerPage.tsx | 238 | SldDrawing | StringLiteral | A |
| frontend/src/pages/PanelDesignerPage.tsx | 239 | SldDrawing | StringLiteral | 256 |
| frontend/src/pages/PanelDesignerPage.tsx | 239 | SldDrawing | StringLiteral | 300 |
| frontend/src/pages/PanelDesignerPage.tsx | 239 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 239 | SldDrawing | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 240 | SldDrawing | StringLiteral | 308 |
| frontend/src/pages/PanelDesignerPage.tsx | 240 | SldDrawing | StringLiteral | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 240 | SldDrawing | StringLiteral | #EEF4FC |
| frontend/src/pages/PanelDesignerPage.tsx | 240 | SldDrawing | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 240 | SldDrawing | StringLiteral | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 241 | SldDrawing | StringLiteral | 336 |
| frontend/src/pages/PanelDesignerPage.tsx | 241 | SldDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 241 | SldDrawing | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 241 | SldDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | SldDrawing | StringLiteral | 352 |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | SldDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | SldDrawing | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 244 | SldDrawing | StringLiteral | #0B1F3A |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | SldDrawing | StringLiteral | 368 |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | SldDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | SldDrawing | StringLiteral | 11 |
| frontend/src/pages/PanelDesignerPage.tsx | 247 | SldDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | SldDrawing | StringLiteral | text_copy |
| frontend/src/pages/PanelDesignerPage.tsx | 248 | SldDrawing | StringLiteral | × |
| frontend/src/pages/PanelDesignerPage.tsx | 253 | SldDrawing | FirstLiteralToken | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 254 | SldDrawing | StringLiteral | 380 |
| frontend/src/pages/PanelDesignerPage.tsx | 254 | SldDrawing | StringLiteral | 400 |
| frontend/src/pages/PanelDesignerPage.tsx | 254 | SldDrawing | StringLiteral | middle |
| frontend/src/pages/PanelDesignerPage.tsx | 254 | SldDrawing | StringLiteral | 12 |
| frontend/src/pages/PanelDesignerPage.tsx | 254 | SldDrawing | StringLiteral | #5B6B82 |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | SldDrawing | StringLiteral | text_copy2 |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | SldDrawing | StringLiteral | +  |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | SldDrawing | FirstLiteralToken | 8 |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | SldDrawing | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | SldDrawing | StringLiteral | text_more_feeder_types_on_sheet |
| frontend/src/pages/PanelDesignerPage.tsx | 255 | SldDrawing | StringLiteral |  more feeder types on sheet 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 265 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 265 | PanelDesignerPage | StringLiteral | text_SPDB1_to_32 |
| frontend/src/pages/PanelDesignerPage.tsx | 265 | PanelDesignerPage | StringLiteral | SPDB-1 to 32 |
| frontend/src/pages/PanelDesignerPage.tsx | 266 | PanelDesignerPage | FirstLiteralToken | 32 |
| frontend/src/pages/PanelDesignerPage.tsx | 267 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 267 | PanelDesignerPage | StringLiteral | text_SPDB |
| frontend/src/pages/PanelDesignerPage.tsx | 267 | PanelDesignerPage | StringLiteral | SPDB |
| frontend/src/pages/PanelDesignerPage.tsx | 268 | PanelDesignerPage | FirstLiteralToken | 0.7 |
| frontend/src/pages/PanelDesignerPage.tsx | 269 | PanelDesignerPage | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 273 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 273 | PanelDesignerPage | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 273 | PanelDesignerPage | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 273 | PanelDesignerPage | FirstLiteralToken | 16 |
| frontend/src/pages/PanelDesignerPage.tsx | 273 | PanelDesignerPage | FirstLiteralToken | 6 |
| frontend/src/pages/PanelDesignerPage.tsx | 274 | PanelDesignerPage | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 274 | PanelDesignerPage | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 274 | PanelDesignerPage | StringLiteral | 2P |
| frontend/src/pages/PanelDesignerPage.tsx | 274 | PanelDesignerPage | FirstLiteralToken | 32 |
| frontend/src/pages/PanelDesignerPage.tsx | 274 | PanelDesignerPage | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 275 | PanelDesignerPage | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 275 | PanelDesignerPage | StringLiteral | MCCB |
| frontend/src/pages/PanelDesignerPage.tsx | 275 | PanelDesignerPage | StringLiteral | 4P |
| frontend/src/pages/PanelDesignerPage.tsx | 275 | PanelDesignerPage | FirstLiteralToken | 100 |
| frontend/src/pages/PanelDesignerPage.tsx | 275 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 276 | PanelDesignerPage | FirstLiteralToken | 4 |
| frontend/src/pages/PanelDesignerPage.tsx | 276 | PanelDesignerPage | StringLiteral | Socket |
| frontend/src/pages/PanelDesignerPage.tsx | 276 | PanelDesignerPage | StringLiteral | 3P |
| frontend/src/pages/PanelDesignerPage.tsx | 276 | PanelDesignerPage | FirstLiteralToken | 63 |
| frontend/src/pages/PanelDesignerPage.tsx | 276 | PanelDesignerPage | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 280 | PanelDesignerPage | StringLiteral | auto |
| frontend/src/pages/PanelDesignerPage.tsx | 281 | PanelDesignerPage | FirstLiteralToken | 1200 |
| frontend/src/pages/PanelDesignerPage.tsx | 282 | PanelDesignerPage | FirstLiteralToken | 800 |
| frontend/src/pages/PanelDesignerPage.tsx | 283 | PanelDesignerPage | FirstLiteralToken | 300 |
| frontend/src/pages/PanelDesignerPage.tsx | 284 | PanelDesignerPage | FirstLiteralToken | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 285 | PanelDesignerPage | FirstLiteralToken | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 286 | PanelDesignerPage | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 287 | PanelDesignerPage | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 288 | PanelDesignerPage | StringLiteral | wall |
| frontend/src/pages/PanelDesignerPage.tsx | 289 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 290 | PanelDesignerPage | FirstLiteralToken | 1.3 |
| frontend/src/pages/PanelDesignerPage.tsx | 293 | PanelDesignerPage | FirstLiteralToken | 180 |
| frontend/src/pages/PanelDesignerPage.tsx | 294 | PanelDesignerPage | FirstLiteralToken | 90 |
| frontend/src/pages/PanelDesignerPage.tsx | 295 | PanelDesignerPage | FirstLiteralToken | 600 |
| frontend/src/pages/PanelDesignerPage.tsx | 296 | PanelDesignerPage | FirstLiteralToken | 320 |
| frontend/src/pages/PanelDesignerPage.tsx | 297 | PanelDesignerPage | FirstLiteralToken | 9 |
| frontend/src/pages/PanelDesignerPage.tsx | 298 | PanelDesignerPage | FirstLiteralToken | 400 |
| frontend/src/pages/PanelDesignerPage.tsx | 299 | PanelDesignerPage | FirstLiteralToken | 1200 |
| frontend/src/pages/PanelDesignerPage.tsx | 300 | PanelDesignerPage | FirstLiteralToken | 1800 |
| frontend/src/pages/PanelDesignerPage.tsx | 301 | PanelDesignerPage | FirstLiteralToken | 300 |
| frontend/src/pages/PanelDesignerPage.tsx | 302 | PanelDesignerPage | StringLiteral | cust |
| frontend/src/pages/PanelDesignerPage.tsx | 303 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 304 | PanelDesignerPage | FirstLiteralToken | 2.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 305 | PanelDesignerPage | FirstLiteralToken | 20 |
| frontend/src/pages/PanelDesignerPage.tsx | 306 | PanelDesignerPage | FirstLiteralToken | 18 |
| frontend/src/pages/PanelDesignerPage.tsx | 309 | PanelDesignerPage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 309 | PanelDesignerPage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 309 | PanelDesignerPage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 309 | PanelDesignerPage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 309 | PanelDesignerPage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 313 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 313 | PanelDesignerPage | StringLiteral | name_ABC_Industries_Pvt_Ltd |
| frontend/src/pages/PanelDesignerPage.tsx | 313 | PanelDesignerPage | StringLiteral | ABC Industries Pvt Ltd |
| frontend/src/pages/PanelDesignerPage.tsx | 314 | PanelDesignerPage | StringLiteral | Purchase Manager |
| frontend/src/pages/PanelDesignerPage.tsx | 315 | PanelDesignerPage | StringLiteral | Industrial Area, Bhilai, Chhattisgarh |
| frontend/src/pages/PanelDesignerPage.tsx | 316 | PanelDesignerPage | StringLiteral | SVX/Q/2026/014 |
| frontend/src/pages/PanelDesignerPage.tsx | 317 | PanelDesignerPage | StringLiteral | 2026-12-01 |
| frontend/src/pages/PanelDesignerPage.tsx | 318 | PanelDesignerPage | FirstLiteralToken | 15 |
| frontend/src/pages/PanelDesignerPage.tsx | 319 | PanelDesignerPage | StringLiteral | 3–4 weeks from PO and drawing approval |
| frontend/src/pages/PanelDesignerPage.tsx | 320 | PanelDesignerPage | StringLiteral | 50% advance with PO, balance before dispatch |
| frontend/src/pages/PanelDesignerPage.tsx | 323 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 323 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 323 | PanelDesignerPage | StringLiteral | label_Transport_to_site |
| frontend/src/pages/PanelDesignerPage.tsx | 323 | PanelDesignerPage | StringLiteral | Transport to site |
| frontend/src/pages/PanelDesignerPage.tsx | 323 | PanelDesignerPage | FirstLiteralToken | 18000 |
| frontend/src/pages/PanelDesignerPage.tsx | 327 | PanelDesignerPage | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 331 | ways | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 332 | connected | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 63 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 100 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 125 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 160 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 200 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 250 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 400 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 630 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 800 |
| frontend/src/pages/PanelDesignerPage.tsx | 334 | incomer | FirstLiteralToken | 1000 |
| frontend/src/pages/PanelDesignerPage.tsx | 337 | m2 | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 337 | m2 | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 337 | m2 | FirstLiteralToken | 1000000 |
| frontend/src/pages/PanelDesignerPage.tsx | 338 | bodyKg | FirstLiteralToken | 7.85 |
| frontend/src/pages/PanelDesignerPage.tsx | 339 | doorKg | FirstLiteralToken | 1000000 |
| frontend/src/pages/PanelDesignerPage.tsx | 339 | doorKg | FirstLiteralToken | 7.85 |
| frontend/src/pages/PanelDesignerPage.tsx | 340 | plateKg | FirstLiteralToken | 1000000 |
| frontend/src/pages/PanelDesignerPage.tsx | 340 | plateKg | FirstLiteralToken | 7.85 |
| frontend/src/pages/PanelDesignerPage.tsx | 341 | glandKg | FirstLiteralToken | 1000000 |
| frontend/src/pages/PanelDesignerPage.tsx | 341 | glandKg | FirstLiteralToken | 7.85 |
| frontend/src/pages/PanelDesignerPage.tsx | 344 | busDensity | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 344 | busDensity | FirstLiteralToken | 0.8 |
| frontend/src/pages/PanelDesignerPage.tsx | 344 | busDensity | FirstLiteralToken | 1.6 |
| frontend/src/pages/PanelDesignerPage.tsx | 345 | busKg | FirstLiteralToken | 1000 |
| frontend/src/pages/PanelDesignerPage.tsx | 345 | busKg | FirstLiteralToken | 1000 |
| frontend/src/pages/PanelDesignerPage.tsx | 345 | busKg | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 345 | busKg | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 345 | busKg | FirstLiteralToken | 2.7 |
| frontend/src/pages/PanelDesignerPage.tsx | 345 | busKg | FirstLiteralToken | 8.9 |
| frontend/src/pages/PanelDesignerPage.tsx | 350 | wire | FirstLiteralToken | 2.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 351 | base | StringLiteral | floor |
| frontend/src/pages/PanelDesignerPage.tsx | 351 | base | FirstLiteralToken | 2400 |
| frontend/src/pages/PanelDesignerPage.tsx | 351 | base | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 352 | switchgear | StringLiteral | us |
| frontend/src/pages/PanelDesignerPage.tsx | 352 | switchgear | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 352 | switchgear | FirstLiteralToken | 100 |
| frontend/src/pages/PanelDesignerPage.tsx | 352 | switchgear | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 355 | sell | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 355 | sell | FirstLiteralToken | 100 |
| frontend/src/pages/PanelDesignerPage.tsx | 356 | sellGst | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 356 | sellGst | FirstLiteralToken | 100 |
| frontend/src/pages/PanelDesignerPage.tsx | 357 | extrasTotal | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 358 | orderTotal | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 358 | orderTotal | FirstLiteralToken | 100 |
| frontend/src/pages/PanelDesignerPage.tsx | 361 | phases | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 361 | phases | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 361 | phases | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 363 | calc | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 364 | k | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 364 | calc | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 366 | each | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 367 | calc | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 368 | calc | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 369 | calc | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 403 | num | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | template_0_panel_quotation12_3_Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | *{0}* — panel quotation ↵ {1} ↵ {2} · {3} · Qty {4} ↵  ↵ Enclosure: {5} × {6} × {7} mm, {8} door{9} ↵ Incomer: {10}A · {11} outgoing ways ↵ Busbar: {12} ↵  ↵ Price per panel: {13} + {14}% GST ↵ Order total: {15} incl. GST ↵  ↵ Delivery: {16} ↵ Payment: {17} ↵ Validity: {18} days |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | Your firm |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | s |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | Aluminium |
| frontend/src/pages/PanelDesignerPage.tsx | 408 | waMessage | StringLiteral | Copper |
| frontend/src/pages/PanelDesignerPage.tsx | 411 | PanelDesignerPage | StringLiteral | min-h-screen bg-soft |
| frontend/src/pages/PanelDesignerPage.tsx | 413 | PanelDesignerPage | StringLiteral | flex flex-wrap items-center gap-3.5 bg-ink px-[max(4vw,16px)] py-3.5 text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 415 | PanelDesignerPage | StringLiteral | site.logo |
| frontend/src/pages/PanelDesignerPage.tsx | 415 | PanelDesignerPage | StringLiteral | markImage |
| frontend/src/pages/PanelDesignerPage.tsx | 415 | PanelDesignerPage | StringLiteral | /assets/logo.png |
| frontend/src/pages/PanelDesignerPage.tsx | 416 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 416 | PanelDesignerPage | StringLiteral | alt_Solvix_Group |
| frontend/src/pages/PanelDesignerPage.tsx | 416 | PanelDesignerPage | StringLiteral | Solvix Group |
| frontend/src/pages/PanelDesignerPage.tsx | 417 | PanelDesignerPage | StringLiteral | size-10 shrink-0 rounded-lg bg-white object-contain p-0.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 419 | PanelDesignerPage | StringLiteral | mr-auto |
| frontend/src/pages/PanelDesignerPage.tsx | 420 | PanelDesignerPage | StringLiteral | font-display text-[17px] font-bold tracking-[0.08em] |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | PanelDesignerPage | StringLiteral | text_SOLVIX_PANEL_DESIGNER |
| frontend/src/pages/PanelDesignerPage.tsx | 421 | PanelDesignerPage | StringLiteral | SOLVIX PANEL DESIGNER |
| frontend/src/pages/PanelDesignerPage.tsx | 422 | PanelDesignerPage | StringLiteral | block text-[12.5px] text-[#9FB0C8] |
| frontend/src/pages/PanelDesignerPage.tsx | 423 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 423 | PanelDesignerPage | StringLiteral | text_LT_panel_sizing_drawings_and |
| frontend/src/pages/PanelDesignerPage.tsx | 423 | PanelDesignerPage | StringLiteral | LT panel sizing, drawings and costing · Electrical Capex |
| frontend/src/pages/PanelDesignerPage.tsx | 425 | PanelDesignerPage | StringLiteral | flex flex-wrap items-center gap-2.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 426 | PanelDesignerPage | StringLiteral | max-w-[220px] truncate text-[13px] text-[#C9D5E6] |
| frontend/src/pages/PanelDesignerPage.tsx | 427 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 427 | PanelDesignerPage | StringLiteral | text_youyourfirmin |
| frontend/src/pages/PanelDesignerPage.tsx | 427 | PanelDesignerPage | StringLiteral | you@yourfirm.in |
| frontend/src/pages/PanelDesignerPage.tsx | 428 | PanelDesignerPage | StringLiteral | rounded-full bg-sun px-2.5 py-1 font-display text-[11.5px] font-bold tracking-[0.04em] text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 429 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 429 | PanelDesignerPage | StringLiteral | text_PRO |
| frontend/src/pages/PanelDesignerPage.tsx | 429 | PanelDesignerPage | StringLiteral | PRO |
| frontend/src/pages/PanelDesignerPage.tsx | 431 | PanelDesignerPage | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 432 | PanelDesignerPage | StringLiteral | min-h-9 cursor-pointer rounded-full border-[1.5px] border-white/30 px-3 py-1.5 font-display text-[13px] font-semibold text-white hover:bg-white/10 |
| frontend/src/pages/PanelDesignerPage.tsx | 434 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 434 | PanelDesignerPage | StringLiteral | text_Users |
| frontend/src/pages/PanelDesignerPage.tsx | 434 | PanelDesignerPage | StringLiteral | Users |
| frontend/src/pages/PanelDesignerPage.tsx | 436 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 436 | PanelDesignerPage | StringLiteral | to_copy |
| frontend/src/pages/PanelDesignerPage.tsx | 436 | PanelDesignerPage | StringLiteral | / |
| frontend/src/pages/PanelDesignerPage.tsx | 437 | PanelDesignerPage | StringLiteral | inline-flex min-h-9 items-center gap-1.5 rounded-full border-[1.5px] border-white/30 px-3 py-1.5 font-display text-[13px] font-semibold text-white hover:bg-white/10 |
| frontend/src/pages/PanelDesignerPage.tsx | 439 | PanelDesignerPage | StringLiteral | size-3.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 439 | PanelDesignerPage | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 440 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 440 | PanelDesignerPage | StringLiteral | text_Back_to_site |
| frontend/src/pages/PanelDesignerPage.tsx | 440 | PanelDesignerPage | StringLiteral | Back to site |
| frontend/src/pages/PanelDesignerPage.tsx | 445 | PanelDesignerPage | StringLiteral | mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-5 px-[max(3vw,16px)] pt-5 pb-15 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] |
| frontend/src/pages/PanelDesignerPage.tsx | 447 | PanelDesignerPage | StringLiteral | order-2 lg:order-1 |
| frontend/src/pages/PanelDesignerPage.tsx | 448 | PanelDesignerPage | StringLiteral | pd-job |
| frontend/src/pages/PanelDesignerPage.tsx | 448 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 448 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 448 | PanelDesignerPage | StringLiteral | title_Job |
| frontend/src/pages/PanelDesignerPage.tsx | 448 | PanelDesignerPage | StringLiteral | Job |
| frontend/src/pages/PanelDesignerPage.tsx | 449 | PanelDesignerPage | StringLiteral | grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 450 | PanelDesignerPage | StringLiteral | pd-name |
| frontend/src/pages/PanelDesignerPage.tsx | 450 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 450 | PanelDesignerPage | StringLiteral | label_Panel_name |
| frontend/src/pages/PanelDesignerPage.tsx | 450 | PanelDesignerPage | StringLiteral | Panel name |
| frontend/src/pages/PanelDesignerPage.tsx | 450 | PanelDesignerPage | StringLiteral | col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 451 | PanelDesignerPage | StringLiteral | pd-name |
| frontend/src/pages/PanelDesignerPage.tsx | 453 | PanelDesignerPage | StringLiteral | pd-qty |
| frontend/src/pages/PanelDesignerPage.tsx | 453 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 453 | PanelDesignerPage | StringLiteral | label_Quantity |
| frontend/src/pages/PanelDesignerPage.tsx | 453 | PanelDesignerPage | StringLiteral | Quantity |
| frontend/src/pages/PanelDesignerPage.tsx | 454 | PanelDesignerPage | StringLiteral | pd-qty |
| frontend/src/pages/PanelDesignerPage.tsx | 454 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 454 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 456 | PanelDesignerPage | StringLiteral | pd-ptype |
| frontend/src/pages/PanelDesignerPage.tsx | 456 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 456 | PanelDesignerPage | StringLiteral | label_Panel_type |
| frontend/src/pages/PanelDesignerPage.tsx | 456 | PanelDesignerPage | StringLiteral | Panel type |
| frontend/src/pages/PanelDesignerPage.tsx | 457 | PanelDesignerPage | StringLiteral | pd-ptype |
| frontend/src/pages/PanelDesignerPage.tsx | 458 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 458 | PanelDesignerPage | StringLiteral | panelTypes |
| frontend/src/pages/PanelDesignerPage.tsx | 461 | PanelDesignerPage | StringLiteral | pd-div |
| frontend/src/pages/PanelDesignerPage.tsx | 461 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 461 | PanelDesignerPage | StringLiteral | label_Diversity |
| frontend/src/pages/PanelDesignerPage.tsx | 461 | PanelDesignerPage | StringLiteral | Diversity |
| frontend/src/pages/PanelDesignerPage.tsx | 462 | PanelDesignerPage | StringLiteral | pd-div |
| frontend/src/pages/PanelDesignerPage.tsx | 462 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 462 | PanelDesignerPage | FirstLiteralToken | 0.05 |
| frontend/src/pages/PanelDesignerPage.tsx | 464 | PanelDesignerPage | StringLiteral | pd-mat |
| frontend/src/pages/PanelDesignerPage.tsx | 464 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 464 | PanelDesignerPage | StringLiteral | label_Busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 464 | PanelDesignerPage | StringLiteral | Busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 465 | PanelDesignerPage | StringLiteral | pd-mat |
| frontend/src/pages/PanelDesignerPage.tsx | 466 | PanelDesignerPage | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 466 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 466 | PanelDesignerPage | StringLiteral | text_Aluminium_08_Amm |
| frontend/src/pages/PanelDesignerPage.tsx | 466 | PanelDesignerPage | StringLiteral | Aluminium 0.8 A/mm² |
| frontend/src/pages/PanelDesignerPage.tsx | 467 | PanelDesignerPage | StringLiteral | cu |
| frontend/src/pages/PanelDesignerPage.tsx | 467 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 467 | PanelDesignerPage | StringLiteral | text_Copper_16_Amm |
| frontend/src/pages/PanelDesignerPage.tsx | 467 | PanelDesignerPage | StringLiteral | Copper 1.6 A/mm² |
| frontend/src/pages/PanelDesignerPage.tsx | 473 | PanelDesignerPage | StringLiteral | pd-feeders |
| frontend/src/pages/PanelDesignerPage.tsx | 473 | PanelDesignerPage | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 473 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 473 | PanelDesignerPage | StringLiteral | title_Outgoing_feeders |
| frontend/src/pages/PanelDesignerPage.tsx | 473 | PanelDesignerPage | StringLiteral | Outgoing feeders |
| frontend/src/pages/PanelDesignerPage.tsx | 474 | PanelDesignerPage | StringLiteral | mb-1 hidden grid-cols-[1fr_0.8fr_0.9fr_0.6fr_40px] gap-2 font-display text-[11.5px] font-semibold tracking-[0.06em] text-sub uppercase sm:grid |
| frontend/src/pages/PanelDesignerPage.tsx | 475 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 475 | PanelDesignerPage | StringLiteral | text_Type |
| frontend/src/pages/PanelDesignerPage.tsx | 475 | PanelDesignerPage | StringLiteral | Type |
| frontend/src/pages/PanelDesignerPage.tsx | 476 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 476 | PanelDesignerPage | StringLiteral | text_Poles |
| frontend/src/pages/PanelDesignerPage.tsx | 476 | PanelDesignerPage | StringLiteral | Poles |
| frontend/src/pages/PanelDesignerPage.tsx | 477 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 477 | PanelDesignerPage | StringLiteral | text_Rating |
| frontend/src/pages/PanelDesignerPage.tsx | 477 | PanelDesignerPage | StringLiteral | Rating |
| frontend/src/pages/PanelDesignerPage.tsx | 478 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 478 | PanelDesignerPage | StringLiteral | text_Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 478 | PanelDesignerPage | StringLiteral | Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 481 | PanelDesignerPage | StringLiteral | grid gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 485 | PanelDesignerPage | StringLiteral | grid grid-cols-[1fr_1fr_40px] items-center gap-2 border-b border-line pb-2 sm:grid-cols-[1fr_0.8fr_0.9fr_0.6fr_40px] sm:border-0 sm:pb-0 |
| frontend/src/pages/PanelDesignerPage.tsx | 488 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 488 | PanelDesignerPage | StringLiteral | aria_label_Feeder_type |
| frontend/src/pages/PanelDesignerPage.tsx | 488 | PanelDesignerPage | StringLiteral | Feeder type |
| frontend/src/pages/PanelDesignerPage.tsx | 496 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 496 | PanelDesignerPage | StringLiteral | aria_label_Poles |
| frontend/src/pages/PanelDesignerPage.tsx | 496 | PanelDesignerPage | StringLiteral | Poles |
| frontend/src/pages/PanelDesignerPage.tsx | 504 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 504 | PanelDesignerPage | StringLiteral | aria_label_Rating_in_amps |
| frontend/src/pages/PanelDesignerPage.tsx | 504 | PanelDesignerPage | StringLiteral | Rating in amps |
| frontend/src/pages/PanelDesignerPage.tsx | 505 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 506 | PanelDesignerPage | StringLiteral | col-start-1 sm:col-start-auto |
| frontend/src/pages/PanelDesignerPage.tsx | 508 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 511 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 511 | PanelDesignerPage | StringLiteral | aria_label_Quantity |
| frontend/src/pages/PanelDesignerPage.tsx | 511 | PanelDesignerPage | StringLiteral | Quantity |
| frontend/src/pages/PanelDesignerPage.tsx | 512 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 515 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 518 | PanelDesignerPage | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 519 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 519 | PanelDesignerPage | StringLiteral | template_Remove_0_feeder |
| frontend/src/pages/PanelDesignerPage.tsx | 519 | PanelDesignerPage | StringLiteral | Remove {0} feeder |
| frontend/src/pages/PanelDesignerPage.tsx | 521 | PanelDesignerPage | StringLiteral | col-start-3 row-start-1 grid h-[42px] w-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub hover:border-ink hover:text-ink sm:col-start-auto sm:row-start-auto |
| frontend/src/pages/PanelDesignerPage.tsx | 523 | PanelDesignerPage | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 523 | PanelDesignerPage | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 528 | PanelDesignerPage | StringLiteral | mt-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 533 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 533 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 533 | PanelDesignerPage | StringLiteral | MCB |
| frontend/src/pages/PanelDesignerPage.tsx | 533 | PanelDesignerPage | StringLiteral | 1P |
| frontend/src/pages/PanelDesignerPage.tsx | 533 | PanelDesignerPage | FirstLiteralToken | 16 |
| frontend/src/pages/PanelDesignerPage.tsx | 533 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 537 | PanelDesignerPage | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 537 | PanelDesignerPage | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 538 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 538 | PanelDesignerPage | StringLiteral | text_Add_feeder |
| frontend/src/pages/PanelDesignerPage.tsx | 538 | PanelDesignerPage | StringLiteral | Add feeder |
| frontend/src/pages/PanelDesignerPage.tsx | 540 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 540 | PanelDesignerPage | StringLiteral | text_One_row_per_feeder_type |
| frontend/src/pages/PanelDesignerPage.tsx | 540 | PanelDesignerPage | StringLiteral | One row per feeder type. A for breakers, HP for motors. Do not add the incomer here. |
| frontend/src/pages/PanelDesignerPage.tsx | 543 | PanelDesignerPage | StringLiteral | pd-enclosure |
| frontend/src/pages/PanelDesignerPage.tsx | 543 | PanelDesignerPage | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 543 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 543 | PanelDesignerPage | StringLiteral | title_Enclosure_sheet |
| frontend/src/pages/PanelDesignerPage.tsx | 543 | PanelDesignerPage | StringLiteral | Enclosure & sheet |
| frontend/src/pages/PanelDesignerPage.tsx | 544 | PanelDesignerPage | StringLiteral | mb-3 flex gap-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 544 | PanelDesignerPage | StringLiteral | group |
| frontend/src/pages/PanelDesignerPage.tsx | 544 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 544 | PanelDesignerPage | StringLiteral | aria_label_Size_mode |
| frontend/src/pages/PanelDesignerPage.tsx | 544 | PanelDesignerPage | StringLiteral | Size mode |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | auto |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | text_Auto_size |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | Auto size |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | man |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | text_Manual_from_customer_GA |
| frontend/src/pages/PanelDesignerPage.tsx | 545 | PanelDesignerPage | StringLiteral | Manual (from customer GA) |
| frontend/src/pages/PanelDesignerPage.tsx | 548 | PanelDesignerPage | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 552 | PanelDesignerPage | StringLiteral | flex-1 cursor-pointer rounded-lg border-[1.5px] p-2.5 font-display text-[14.5px] font-semibold transition-colors |
| frontend/src/pages/PanelDesignerPage.tsx | 553 | PanelDesignerPage | StringLiteral | border-blue bg-[#EEF4FC] text-blue |
| frontend/src/pages/PanelDesignerPage.tsx | 553 | PanelDesignerPage | StringLiteral | border-line bg-white text-ink hover:border-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 560 | PanelDesignerPage | StringLiteral | grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 561 | PanelDesignerPage | StringLiteral | pd-h |
| frontend/src/pages/PanelDesignerPage.tsx | 561 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 561 | PanelDesignerPage | StringLiteral | label_Height |
| frontend/src/pages/PanelDesignerPage.tsx | 561 | PanelDesignerPage | StringLiteral | Height |
| frontend/src/pages/PanelDesignerPage.tsx | 561 | PanelDesignerPage | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 562 | PanelDesignerPage | StringLiteral | pd-h |
| frontend/src/pages/PanelDesignerPage.tsx | 562 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 562 | PanelDesignerPage | FirstLiteralToken | 50 |
| frontend/src/pages/PanelDesignerPage.tsx | 564 | PanelDesignerPage | StringLiteral | pd-w |
| frontend/src/pages/PanelDesignerPage.tsx | 564 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 564 | PanelDesignerPage | StringLiteral | label_Width |
| frontend/src/pages/PanelDesignerPage.tsx | 564 | PanelDesignerPage | StringLiteral | Width |
| frontend/src/pages/PanelDesignerPage.tsx | 564 | PanelDesignerPage | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 565 | PanelDesignerPage | StringLiteral | pd-w |
| frontend/src/pages/PanelDesignerPage.tsx | 565 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 565 | PanelDesignerPage | FirstLiteralToken | 50 |
| frontend/src/pages/PanelDesignerPage.tsx | 567 | PanelDesignerPage | StringLiteral | pd-d |
| frontend/src/pages/PanelDesignerPage.tsx | 567 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 567 | PanelDesignerPage | StringLiteral | label_Depth |
| frontend/src/pages/PanelDesignerPage.tsx | 567 | PanelDesignerPage | StringLiteral | Depth |
| frontend/src/pages/PanelDesignerPage.tsx | 567 | PanelDesignerPage | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 568 | PanelDesignerPage | StringLiteral | pd-d |
| frontend/src/pages/PanelDesignerPage.tsx | 568 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 568 | PanelDesignerPage | FirstLiteralToken | 25 |
| frontend/src/pages/PanelDesignerPage.tsx | 571 | PanelDesignerPage | StringLiteral | mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 572 | PanelDesignerPage | StringLiteral | pd-tb |
| frontend/src/pages/PanelDesignerPage.tsx | 572 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 572 | PanelDesignerPage | StringLiteral | label_Body |
| frontend/src/pages/PanelDesignerPage.tsx | 572 | PanelDesignerPage | StringLiteral | Body |
| frontend/src/pages/PanelDesignerPage.tsx | 572 | PanelDesignerPage | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 573 | PanelDesignerPage | StringLiteral | pd-tb |
| frontend/src/pages/PanelDesignerPage.tsx | 573 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 573 | PanelDesignerPage | FirstLiteralToken | 0.1 |
| frontend/src/pages/PanelDesignerPage.tsx | 575 | PanelDesignerPage | StringLiteral | pd-td |
| frontend/src/pages/PanelDesignerPage.tsx | 575 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 575 | PanelDesignerPage | StringLiteral | label_Door |
| frontend/src/pages/PanelDesignerPage.tsx | 575 | PanelDesignerPage | StringLiteral | Door |
| frontend/src/pages/PanelDesignerPage.tsx | 575 | PanelDesignerPage | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 576 | PanelDesignerPage | StringLiteral | pd-td |
| frontend/src/pages/PanelDesignerPage.tsx | 576 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 576 | PanelDesignerPage | FirstLiteralToken | 0.1 |
| frontend/src/pages/PanelDesignerPage.tsx | 578 | PanelDesignerPage | StringLiteral | pd-tm |
| frontend/src/pages/PanelDesignerPage.tsx | 578 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 578 | PanelDesignerPage | StringLiteral | label_Mtg_plate |
| frontend/src/pages/PanelDesignerPage.tsx | 578 | PanelDesignerPage | StringLiteral | Mtg plate |
| frontend/src/pages/PanelDesignerPage.tsx | 578 | PanelDesignerPage | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 579 | PanelDesignerPage | StringLiteral | pd-tm |
| frontend/src/pages/PanelDesignerPage.tsx | 579 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 579 | PanelDesignerPage | FirstLiteralToken | 0.1 |
| frontend/src/pages/PanelDesignerPage.tsx | 581 | PanelDesignerPage | StringLiteral | pd-tg |
| frontend/src/pages/PanelDesignerPage.tsx | 581 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 581 | PanelDesignerPage | StringLiteral | label_Gland_plate |
| frontend/src/pages/PanelDesignerPage.tsx | 581 | PanelDesignerPage | StringLiteral | Gland plate |
| frontend/src/pages/PanelDesignerPage.tsx | 581 | PanelDesignerPage | StringLiteral | mm |
| frontend/src/pages/PanelDesignerPage.tsx | 582 | PanelDesignerPage | StringLiteral | pd-tg |
| frontend/src/pages/PanelDesignerPage.tsx | 582 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 582 | PanelDesignerPage | FirstLiteralToken | 0.1 |
| frontend/src/pages/PanelDesignerPage.tsx | 585 | PanelDesignerPage | StringLiteral | mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 586 | PanelDesignerPage | StringLiteral | pd-mount |
| frontend/src/pages/PanelDesignerPage.tsx | 586 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 586 | PanelDesignerPage | StringLiteral | label_Mounting |
| frontend/src/pages/PanelDesignerPage.tsx | 586 | PanelDesignerPage | StringLiteral | Mounting |
| frontend/src/pages/PanelDesignerPage.tsx | 587 | PanelDesignerPage | StringLiteral | pd-mount |
| frontend/src/pages/PanelDesignerPage.tsx | 588 | PanelDesignerPage | StringLiteral | wall |
| frontend/src/pages/PanelDesignerPage.tsx | 588 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 588 | PanelDesignerPage | StringLiteral | text_Wall |
| frontend/src/pages/PanelDesignerPage.tsx | 588 | PanelDesignerPage | StringLiteral | Wall |
| frontend/src/pages/PanelDesignerPage.tsx | 589 | PanelDesignerPage | StringLiteral | floor |
| frontend/src/pages/PanelDesignerPage.tsx | 589 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 589 | PanelDesignerPage | StringLiteral | text_Floor_base_channel |
| frontend/src/pages/PanelDesignerPage.tsx | 589 | PanelDesignerPage | StringLiteral | Floor + base channel |
| frontend/src/pages/PanelDesignerPage.tsx | 592 | PanelDesignerPage | StringLiteral | pd-doors |
| frontend/src/pages/PanelDesignerPage.tsx | 592 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 592 | PanelDesignerPage | StringLiteral | label_Doors |
| frontend/src/pages/PanelDesignerPage.tsx | 592 | PanelDesignerPage | StringLiteral | Doors |
| frontend/src/pages/PanelDesignerPage.tsx | 593 | PanelDesignerPage | StringLiteral | pd-doors |
| frontend/src/pages/PanelDesignerPage.tsx | 594 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 594 | PanelDesignerPage | FirstLiteralToken | 2 |
| frontend/src/pages/PanelDesignerPage.tsx | 594 | PanelDesignerPage | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 594 | PanelDesignerPage | FirstLiteralToken | 4 |
| frontend/src/pages/PanelDesignerPage.tsx | 597 | PanelDesignerPage | StringLiteral | pd-wf |
| frontend/src/pages/PanelDesignerPage.tsx | 597 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 597 | PanelDesignerPage | StringLiteral | label_Wastage_factor |
| frontend/src/pages/PanelDesignerPage.tsx | 597 | PanelDesignerPage | StringLiteral | Wastage factor |
| frontend/src/pages/PanelDesignerPage.tsx | 598 | PanelDesignerPage | StringLiteral | pd-wf |
| frontend/src/pages/PanelDesignerPage.tsx | 598 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 598 | PanelDesignerPage | FirstLiteralToken | 0.05 |
| frontend/src/pages/PanelDesignerPage.tsx | 603 | PanelDesignerPage | StringLiteral | pd-rates |
| frontend/src/pages/PanelDesignerPage.tsx | 603 | PanelDesignerPage | FirstLiteralToken | 4 |
| frontend/src/pages/PanelDesignerPage.tsx | 603 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 603 | PanelDesignerPage | StringLiteral | title_Rates_costing |
| frontend/src/pages/PanelDesignerPage.tsx | 603 | PanelDesignerPage | StringLiteral | Rates & costing |
| frontend/src/pages/PanelDesignerPage.tsx | 604 | PanelDesignerPage | StringLiteral | grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 605 | PanelDesignerPage | StringLiteral | pd-rfab |
| frontend/src/pages/PanelDesignerPage.tsx | 605 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 605 | PanelDesignerPage | StringLiteral | label_Fabrication |
| frontend/src/pages/PanelDesignerPage.tsx | 605 | PanelDesignerPage | StringLiteral | Fabrication |
| frontend/src/pages/PanelDesignerPage.tsx | 605 | PanelDesignerPage | StringLiteral | ₹/kg |
| frontend/src/pages/PanelDesignerPage.tsx | 606 | PanelDesignerPage | StringLiteral | pd-rfab |
| frontend/src/pages/PanelDesignerPage.tsx | 606 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 608 | PanelDesignerPage | StringLiteral | pd-rpc |
| frontend/src/pages/PanelDesignerPage.tsx | 608 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 608 | PanelDesignerPage | StringLiteral | label_Powder_coating |
| frontend/src/pages/PanelDesignerPage.tsx | 608 | PanelDesignerPage | StringLiteral | Powder coating |
| frontend/src/pages/PanelDesignerPage.tsx | 608 | PanelDesignerPage | StringLiteral | ₹/m² |
| frontend/src/pages/PanelDesignerPage.tsx | 609 | PanelDesignerPage | StringLiteral | pd-rpc |
| frontend/src/pages/PanelDesignerPage.tsx | 609 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 611 | PanelDesignerPage | StringLiteral | pd-rcnc |
| frontend/src/pages/PanelDesignerPage.tsx | 611 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 611 | PanelDesignerPage | StringLiteral | label_CNC_cutting |
| frontend/src/pages/PanelDesignerPage.tsx | 611 | PanelDesignerPage | StringLiteral | CNC cutting |
| frontend/src/pages/PanelDesignerPage.tsx | 611 | PanelDesignerPage | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 612 | PanelDesignerPage | StringLiteral | pd-rcnc |
| frontend/src/pages/PanelDesignerPage.tsx | 612 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 614 | PanelDesignerPage | StringLiteral | pd-rbus |
| frontend/src/pages/PanelDesignerPage.tsx | 614 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 614 | PanelDesignerPage | StringLiteral | label_Busbar_rate |
| frontend/src/pages/PanelDesignerPage.tsx | 614 | PanelDesignerPage | StringLiteral | Busbar rate |
| frontend/src/pages/PanelDesignerPage.tsx | 614 | PanelDesignerPage | StringLiteral | ₹/kg |
| frontend/src/pages/PanelDesignerPage.tsx | 615 | PanelDesignerPage | StringLiteral | pd-rbus |
| frontend/src/pages/PanelDesignerPage.tsx | 615 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 617 | PanelDesignerPage | StringLiteral | pd-rwire |
| frontend/src/pages/PanelDesignerPage.tsx | 617 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 617 | PanelDesignerPage | StringLiteral | label_Wire_avg |
| frontend/src/pages/PanelDesignerPage.tsx | 617 | PanelDesignerPage | StringLiteral | Wire (avg) |
| frontend/src/pages/PanelDesignerPage.tsx | 617 | PanelDesignerPage | StringLiteral | ₹/sq·m |
| frontend/src/pages/PanelDesignerPage.tsx | 618 | PanelDesignerPage | StringLiteral | pd-rwire |
| frontend/src/pages/PanelDesignerPage.tsx | 618 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 620 | PanelDesignerPage | StringLiteral | pd-rctl |
| frontend/src/pages/PanelDesignerPage.tsx | 620 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 620 | PanelDesignerPage | StringLiteral | label_Control_wiring |
| frontend/src/pages/PanelDesignerPage.tsx | 620 | PanelDesignerPage | StringLiteral | Control wiring |
| frontend/src/pages/PanelDesignerPage.tsx | 620 | PanelDesignerPage | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 621 | PanelDesignerPage | StringLiteral | pd-rctl |
| frontend/src/pages/PanelDesignerPage.tsx | 621 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 623 | PanelDesignerPage | StringLiteral | pd-racc |
| frontend/src/pages/PanelDesignerPage.tsx | 623 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 623 | PanelDesignerPage | StringLiteral | label_Accessories |
| frontend/src/pages/PanelDesignerPage.tsx | 623 | PanelDesignerPage | StringLiteral | Accessories |
| frontend/src/pages/PanelDesignerPage.tsx | 623 | PanelDesignerPage | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 624 | PanelDesignerPage | StringLiteral | pd-racc |
| frontend/src/pages/PanelDesignerPage.tsx | 624 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 626 | PanelDesignerPage | StringLiteral | pd-rlab |
| frontend/src/pages/PanelDesignerPage.tsx | 626 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 626 | PanelDesignerPage | StringLiteral | label_Labour |
| frontend/src/pages/PanelDesignerPage.tsx | 626 | PanelDesignerPage | StringLiteral | Labour |
| frontend/src/pages/PanelDesignerPage.tsx | 626 | PanelDesignerPage | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 627 | PanelDesignerPage | StringLiteral | pd-rlab |
| frontend/src/pages/PanelDesignerPage.tsx | 627 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 629 | PanelDesignerPage | StringLiteral | pd-rtest |
| frontend/src/pages/PanelDesignerPage.tsx | 629 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 629 | PanelDesignerPage | StringLiteral | label_Testing |
| frontend/src/pages/PanelDesignerPage.tsx | 629 | PanelDesignerPage | StringLiteral | Testing |
| frontend/src/pages/PanelDesignerPage.tsx | 629 | PanelDesignerPage | StringLiteral | ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 630 | PanelDesignerPage | StringLiteral | pd-rtest |
| frontend/src/pages/PanelDesignerPage.tsx | 630 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 633 | PanelDesignerPage | StringLiteral | mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 634 | PanelDesignerPage | StringLiteral | pd-swby |
| frontend/src/pages/PanelDesignerPage.tsx | 634 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 634 | PanelDesignerPage | StringLiteral | label_Switchgear_by |
| frontend/src/pages/PanelDesignerPage.tsx | 634 | PanelDesignerPage | StringLiteral | Switchgear by |
| frontend/src/pages/PanelDesignerPage.tsx | 635 | PanelDesignerPage | StringLiteral | pd-swby |
| frontend/src/pages/PanelDesignerPage.tsx | 636 | PanelDesignerPage | StringLiteral | cust |
| frontend/src/pages/PanelDesignerPage.tsx | 636 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 636 | PanelDesignerPage | StringLiteral | text_Customer_excluded |
| frontend/src/pages/PanelDesignerPage.tsx | 636 | PanelDesignerPage | StringLiteral | Customer (excluded) |
| frontend/src/pages/PanelDesignerPage.tsx | 637 | PanelDesignerPage | StringLiteral | us |
| frontend/src/pages/PanelDesignerPage.tsx | 637 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 637 | PanelDesignerPage | StringLiteral | text_Our_firm |
| frontend/src/pages/PanelDesignerPage.tsx | 637 | PanelDesignerPage | StringLiteral | Our firm |
| frontend/src/pages/PanelDesignerPage.tsx | 640 | PanelDesignerPage | StringLiteral | pd-rsw |
| frontend/src/pages/PanelDesignerPage.tsx | 640 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 640 | PanelDesignerPage | StringLiteral | label_Switchgear_pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 640 | PanelDesignerPage | StringLiteral | Switchgear ₹/pnl |
| frontend/src/pages/PanelDesignerPage.tsx | 641 | PanelDesignerPage | StringLiteral | pd-rsw |
| frontend/src/pages/PanelDesignerPage.tsx | 641 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | PanelDesignerPage | StringLiteral | pd-swm |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | PanelDesignerPage | StringLiteral | label_Switchgear_margin |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | PanelDesignerPage | StringLiteral | Switchgear margin |
| frontend/src/pages/PanelDesignerPage.tsx | 643 | PanelDesignerPage | StringLiteral | % |
| frontend/src/pages/PanelDesignerPage.tsx | 644 | PanelDesignerPage | StringLiteral | pd-swm |
| frontend/src/pages/PanelDesignerPage.tsx | 644 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 644 | PanelDesignerPage | FirstLiteralToken | 0.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | PanelDesignerPage | StringLiteral | pd-prof |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | PanelDesignerPage | StringLiteral | label_Profit_markup |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | PanelDesignerPage | StringLiteral | Profit (markup) |
| frontend/src/pages/PanelDesignerPage.tsx | 646 | PanelDesignerPage | StringLiteral | % |
| frontend/src/pages/PanelDesignerPage.tsx | 647 | PanelDesignerPage | StringLiteral | pd-prof |
| frontend/src/pages/PanelDesignerPage.tsx | 647 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | PanelDesignerPage | StringLiteral | pd-gst |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | PanelDesignerPage | StringLiteral | label_GST |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | PanelDesignerPage | StringLiteral | GST |
| frontend/src/pages/PanelDesignerPage.tsx | 649 | PanelDesignerPage | StringLiteral | % |
| frontend/src/pages/PanelDesignerPage.tsx | 650 | PanelDesignerPage | StringLiteral | pd-gst |
| frontend/src/pages/PanelDesignerPage.tsx | 650 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 653 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 653 | PanelDesignerPage | StringLiteral | text_Demo_rates_Replace_them_with |
| frontend/src/pages/PanelDesignerPage.tsx | 653 | PanelDesignerPage | StringLiteral | Demo rates. Replace them with your own supplier invoice rates (excluding GST). |
| frontend/src/pages/PanelDesignerPage.tsx | 656 | PanelDesignerPage | StringLiteral | pd-firm |
| frontend/src/pages/PanelDesignerPage.tsx | 656 | PanelDesignerPage | FirstLiteralToken | 5 |
| frontend/src/pages/PanelDesignerPage.tsx | 656 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 656 | PanelDesignerPage | StringLiteral | title_Your_firm_printed_on_the |
| frontend/src/pages/PanelDesignerPage.tsx | 656 | PanelDesignerPage | StringLiteral | Your firm (printed on the quotation) |
| frontend/src/pages/PanelDesignerPage.tsx | 657 | PanelDesignerPage | StringLiteral | mb-3 flex flex-wrap items-center gap-3.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 658 | PanelDesignerPage | StringLiteral | grid h-[72px] w-[120px] shrink-0 place-items-center overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-white text-xs text-[#8A97AA] |
| frontend/src/pages/PanelDesignerPage.tsx | 659 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 659 | PanelDesignerPage | StringLiteral | text_No_logo |
| frontend/src/pages/PanelDesignerPage.tsx | 659 | PanelDesignerPage | StringLiteral | No logo |
| frontend/src/pages/PanelDesignerPage.tsx | 660 | PanelDesignerPage | StringLiteral | flex flex-wrap gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 661 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 661 | PanelDesignerPage | StringLiteral | text_Upload_logo |
| frontend/src/pages/PanelDesignerPage.tsx | 661 | PanelDesignerPage | StringLiteral | Upload logo |
| frontend/src/pages/PanelDesignerPage.tsx | 662 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 662 | PanelDesignerPage | StringLiteral | text_Remove |
| frontend/src/pages/PanelDesignerPage.tsx | 662 | PanelDesignerPage | StringLiteral | Remove |
| frontend/src/pages/PanelDesignerPage.tsx | 664 | PanelDesignerPage | StringLiteral | m-0 basis-full text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 665 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 665 | PanelDesignerPage | StringLiteral | text_PNG_or_JPG_Saved_on |
| frontend/src/pages/PanelDesignerPage.tsx | 665 | PanelDesignerPage | StringLiteral | PNG or JPG. Saved on this device with your login. |
| frontend/src/pages/PanelDesignerPage.tsx | 667 | PanelDesignerPage | StringLiteral | grid grid-cols-1 gap-3 sm:grid-cols-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 668 | PanelDesignerPage | StringLiteral | pd-fname |
| frontend/src/pages/PanelDesignerPage.tsx | 668 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 668 | PanelDesignerPage | StringLiteral | label_Firm_name |
| frontend/src/pages/PanelDesignerPage.tsx | 668 | PanelDesignerPage | StringLiteral | Firm name |
| frontend/src/pages/PanelDesignerPage.tsx | 669 | PanelDesignerPage | StringLiteral | pd-fname |
| frontend/src/pages/PanelDesignerPage.tsx | 669 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 669 | PanelDesignerPage | StringLiteral | placeholder_Your_company_name |
| frontend/src/pages/PanelDesignerPage.tsx | 669 | PanelDesignerPage | StringLiteral | Your company name |
| frontend/src/pages/PanelDesignerPage.tsx | 671 | PanelDesignerPage | StringLiteral | pd-fphone |
| frontend/src/pages/PanelDesignerPage.tsx | 671 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 671 | PanelDesignerPage | StringLiteral | label_Phone |
| frontend/src/pages/PanelDesignerPage.tsx | 671 | PanelDesignerPage | StringLiteral | Phone |
| frontend/src/pages/PanelDesignerPage.tsx | 672 | PanelDesignerPage | StringLiteral | pd-fphone |
| frontend/src/pages/PanelDesignerPage.tsx | 672 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 672 | PanelDesignerPage | StringLiteral | placeholder_91 |
| frontend/src/pages/PanelDesignerPage.tsx | 672 | PanelDesignerPage | StringLiteral | +91 … |
| frontend/src/pages/PanelDesignerPage.tsx | 674 | PanelDesignerPage | StringLiteral | pd-femail |
| frontend/src/pages/PanelDesignerPage.tsx | 674 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 674 | PanelDesignerPage | StringLiteral | label_Email |
| frontend/src/pages/PanelDesignerPage.tsx | 674 | PanelDesignerPage | StringLiteral | Email |
| frontend/src/pages/PanelDesignerPage.tsx | 675 | PanelDesignerPage | StringLiteral | pd-femail |
| frontend/src/pages/PanelDesignerPage.tsx | 675 | PanelDesignerPage | StringLiteral | email |
| frontend/src/pages/PanelDesignerPage.tsx | 677 | PanelDesignerPage | StringLiteral | pd-fgst |
| frontend/src/pages/PanelDesignerPage.tsx | 677 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 677 | PanelDesignerPage | StringLiteral | label_GSTIN_optional |
| frontend/src/pages/PanelDesignerPage.tsx | 677 | PanelDesignerPage | StringLiteral | GSTIN (optional) |
| frontend/src/pages/PanelDesignerPage.tsx | 678 | PanelDesignerPage | StringLiteral | pd-fgst |
| frontend/src/pages/PanelDesignerPage.tsx | 680 | PanelDesignerPage | StringLiteral | pd-faddr |
| frontend/src/pages/PanelDesignerPage.tsx | 680 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 680 | PanelDesignerPage | StringLiteral | label_Address |
| frontend/src/pages/PanelDesignerPage.tsx | 680 | PanelDesignerPage | StringLiteral | Address |
| frontend/src/pages/PanelDesignerPage.tsx | 680 | PanelDesignerPage | StringLiteral | sm:col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 681 | PanelDesignerPage | StringLiteral | pd-faddr |
| frontend/src/pages/PanelDesignerPage.tsx | 686 | PanelDesignerPage | StringLiteral | pd-quote |
| frontend/src/pages/PanelDesignerPage.tsx | 686 | PanelDesignerPage | FirstLiteralToken | 6 |
| frontend/src/pages/PanelDesignerPage.tsx | 686 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 686 | PanelDesignerPage | StringLiteral | title_Customer_quotation |
| frontend/src/pages/PanelDesignerPage.tsx | 686 | PanelDesignerPage | StringLiteral | Customer & quotation |
| frontend/src/pages/PanelDesignerPage.tsx | 687 | PanelDesignerPage | StringLiteral | grid grid-cols-1 gap-3 sm:grid-cols-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 688 | PanelDesignerPage | StringLiteral | pd-cust |
| frontend/src/pages/PanelDesignerPage.tsx | 688 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 688 | PanelDesignerPage | StringLiteral | label_Customer_company |
| frontend/src/pages/PanelDesignerPage.tsx | 688 | PanelDesignerPage | StringLiteral | Customer / company |
| frontend/src/pages/PanelDesignerPage.tsx | 689 | PanelDesignerPage | StringLiteral | pd-cust |
| frontend/src/pages/PanelDesignerPage.tsx | 691 | PanelDesignerPage | StringLiteral | pd-attn |
| frontend/src/pages/PanelDesignerPage.tsx | 691 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 691 | PanelDesignerPage | StringLiteral | label_Kind_attention |
| frontend/src/pages/PanelDesignerPage.tsx | 691 | PanelDesignerPage | StringLiteral | Kind attention |
| frontend/src/pages/PanelDesignerPage.tsx | 692 | PanelDesignerPage | StringLiteral | pd-attn |
| frontend/src/pages/PanelDesignerPage.tsx | 694 | PanelDesignerPage | StringLiteral | pd-site |
| frontend/src/pages/PanelDesignerPage.tsx | 694 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 694 | PanelDesignerPage | StringLiteral | label_Site_address |
| frontend/src/pages/PanelDesignerPage.tsx | 694 | PanelDesignerPage | StringLiteral | Site / address |
| frontend/src/pages/PanelDesignerPage.tsx | 694 | PanelDesignerPage | StringLiteral | sm:col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 695 | PanelDesignerPage | StringLiteral | pd-site |
| frontend/src/pages/PanelDesignerPage.tsx | 697 | PanelDesignerPage | StringLiteral | pd-qno |
| frontend/src/pages/PanelDesignerPage.tsx | 697 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 697 | PanelDesignerPage | StringLiteral | label_Quotation_no |
| frontend/src/pages/PanelDesignerPage.tsx | 697 | PanelDesignerPage | StringLiteral | Quotation no. |
| frontend/src/pages/PanelDesignerPage.tsx | 698 | PanelDesignerPage | StringLiteral | pd-qno |
| frontend/src/pages/PanelDesignerPage.tsx | 700 | PanelDesignerPage | StringLiteral | pd-qdate |
| frontend/src/pages/PanelDesignerPage.tsx | 700 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 700 | PanelDesignerPage | StringLiteral | label_Date |
| frontend/src/pages/PanelDesignerPage.tsx | 700 | PanelDesignerPage | StringLiteral | Date |
| frontend/src/pages/PanelDesignerPage.tsx | 701 | PanelDesignerPage | StringLiteral | pd-qdate |
| frontend/src/pages/PanelDesignerPage.tsx | 701 | PanelDesignerPage | StringLiteral | date |
| frontend/src/pages/PanelDesignerPage.tsx | 703 | PanelDesignerPage | StringLiteral | pd-qvalid |
| frontend/src/pages/PanelDesignerPage.tsx | 703 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 703 | PanelDesignerPage | StringLiteral | label_Valid_for |
| frontend/src/pages/PanelDesignerPage.tsx | 703 | PanelDesignerPage | StringLiteral | Valid for |
| frontend/src/pages/PanelDesignerPage.tsx | 703 | PanelDesignerPage | StringLiteral | days |
| frontend/src/pages/PanelDesignerPage.tsx | 704 | PanelDesignerPage | StringLiteral | pd-qvalid |
| frontend/src/pages/PanelDesignerPage.tsx | 704 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 704 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 706 | PanelDesignerPage | StringLiteral | pd-qdel |
| frontend/src/pages/PanelDesignerPage.tsx | 706 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 706 | PanelDesignerPage | StringLiteral | label_Delivery |
| frontend/src/pages/PanelDesignerPage.tsx | 706 | PanelDesignerPage | StringLiteral | Delivery |
| frontend/src/pages/PanelDesignerPage.tsx | 707 | PanelDesignerPage | StringLiteral | pd-qdel |
| frontend/src/pages/PanelDesignerPage.tsx | 709 | PanelDesignerPage | StringLiteral | pd-qpay |
| frontend/src/pages/PanelDesignerPage.tsx | 709 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 709 | PanelDesignerPage | StringLiteral | label_Payment_terms |
| frontend/src/pages/PanelDesignerPage.tsx | 709 | PanelDesignerPage | StringLiteral | Payment terms |
| frontend/src/pages/PanelDesignerPage.tsx | 709 | PanelDesignerPage | StringLiteral | sm:col-span-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 710 | PanelDesignerPage | StringLiteral | pd-qpay |
| frontend/src/pages/PanelDesignerPage.tsx | 713 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 713 | PanelDesignerPage | StringLiteral | text_Sample_customer_filled_in_Replace |
| frontend/src/pages/PanelDesignerPage.tsx | 713 | PanelDesignerPage | StringLiteral | Sample customer filled in. Replace it with your customer's details. |
| frontend/src/pages/PanelDesignerPage.tsx | 715 | PanelDesignerPage | StringLiteral | mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 716 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 716 | PanelDesignerPage | StringLiteral | text_Extra_lines_excl_GST_for |
| frontend/src/pages/PanelDesignerPage.tsx | 716 | PanelDesignerPage | StringLiteral | Extra lines (excl. GST, for the whole order) |
| frontend/src/pages/PanelDesignerPage.tsx | 717 | PanelDesignerPage | StringLiteral | grid gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 719 | PanelDesignerPage | StringLiteral | grid grid-cols-[minmax(0,1fr)_120px_40px] gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 721 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 721 | PanelDesignerPage | StringLiteral | aria_label_Extra_line_description |
| frontend/src/pages/PanelDesignerPage.tsx | 721 | PanelDesignerPage | StringLiteral | Extra line description |
| frontend/src/pages/PanelDesignerPage.tsx | 727 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 727 | PanelDesignerPage | StringLiteral | aria_label_Extra_line_amount |
| frontend/src/pages/PanelDesignerPage.tsx | 727 | PanelDesignerPage | StringLiteral | Extra line amount |
| frontend/src/pages/PanelDesignerPage.tsx | 728 | PanelDesignerPage | StringLiteral | number |
| frontend/src/pages/PanelDesignerPage.tsx | 731 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 734 | PanelDesignerPage | StringLiteral | button |
| frontend/src/pages/PanelDesignerPage.tsx | 735 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 735 | PanelDesignerPage | StringLiteral | template_Remove_0 |
| frontend/src/pages/PanelDesignerPage.tsx | 735 | PanelDesignerPage | StringLiteral | Remove {0} |
| frontend/src/pages/PanelDesignerPage.tsx | 735 | PanelDesignerPage | StringLiteral | extra line |
| frontend/src/pages/PanelDesignerPage.tsx | 737 | PanelDesignerPage | StringLiteral | grid h-[42px] w-10 cursor-pointer place-items-center rounded-lg border-[1.5px] border-line bg-white text-sub hover:border-ink hover:text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 739 | PanelDesignerPage | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 739 | PanelDesignerPage | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 744 | PanelDesignerPage | StringLiteral | mt-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 746 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 746 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 746 | PanelDesignerPage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 746 | PanelDesignerPage | FirstLiteralToken | 0 |
| frontend/src/pages/PanelDesignerPage.tsx | 748 | PanelDesignerPage | StringLiteral | size-4 |
| frontend/src/pages/PanelDesignerPage.tsx | 748 | PanelDesignerPage | StringLiteral | true |
| frontend/src/pages/PanelDesignerPage.tsx | 749 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 749 | PanelDesignerPage | StringLiteral | text_Add_line |
| frontend/src/pages/PanelDesignerPage.tsx | 749 | PanelDesignerPage | StringLiteral | Add line |
| frontend/src/pages/PanelDesignerPage.tsx | 752 | PanelDesignerPage | StringLiteral | mt-3.5 mb-1.5 font-display text-[13px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 753 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 753 | PanelDesignerPage | StringLiteral | text_Annexures_in_the_PDF |
| frontend/src/pages/PanelDesignerPage.tsx | 753 | PanelDesignerPage | StringLiteral | Annexures in the PDF |
| frontend/src/pages/PanelDesignerPage.tsx | 754 | PanelDesignerPage | StringLiteral | flex flex-wrap gap-4 text-sm |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | text_GA_drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | GA drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | sld |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | text_SLD |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | SLD |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | spec |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | text_Technical_specification |
| frontend/src/pages/PanelDesignerPage.tsx | 755 | PanelDesignerPage | StringLiteral | Technical specification |
| frontend/src/pages/PanelDesignerPage.tsx | 756 | PanelDesignerPage | StringLiteral | flex min-h-9 cursor-pointer items-center gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 758 | PanelDesignerPage | StringLiteral | checkbox |
| frontend/src/pages/PanelDesignerPage.tsx | 759 | PanelDesignerPage | StringLiteral | size-[18px] accent-blue |
| frontend/src/pages/PanelDesignerPage.tsx | 771 | PanelDesignerPage | StringLiteral | order-1 lg:sticky lg:top-3 lg:order-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 773 | PanelDesignerPage | StringLiteral | polite |
| frontend/src/pages/PanelDesignerPage.tsx | 774 | PanelDesignerPage | StringLiteral | mb-3.5 grid grid-cols-2 gap-3 rounded-xl bg-ink px-5 py-4.5 text-[#C9D5E6] sm:grid-cols-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 777 | PanelDesignerPage | StringLiteral | block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-white tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 780 | PanelDesignerPage | StringLiteral | text-[12.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 780 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 780 | PanelDesignerPage | StringLiteral | text_Cost_panel |
| frontend/src/pages/PanelDesignerPage.tsx | 780 | PanelDesignerPage | StringLiteral | Cost / panel |
| frontend/src/pages/PanelDesignerPage.tsx | 783 | PanelDesignerPage | StringLiteral | block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-white tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 786 | PanelDesignerPage | StringLiteral | text-[12.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 786 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 786 | PanelDesignerPage | StringLiteral | text_Price_panel_GST |
| frontend/src/pages/PanelDesignerPage.tsx | 786 | PanelDesignerPage | StringLiteral | Price / panel + GST |
| frontend/src/pages/PanelDesignerPage.tsx | 788 | PanelDesignerPage | StringLiteral | col-span-2 sm:col-span-1 |
| frontend/src/pages/PanelDesignerPage.tsx | 789 | PanelDesignerPage | StringLiteral | block font-display text-[clamp(19px,2.2vw,26px)] font-bold whitespace-nowrap text-amber-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 792 | PanelDesignerPage | StringLiteral | text-[12.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 792 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 792 | PanelDesignerPage | StringLiteral | text_Order_total_incl_GST |
| frontend/src/pages/PanelDesignerPage.tsx | 792 | PanelDesignerPage | StringLiteral | Order total incl. GST |
| frontend/src/pages/PanelDesignerPage.tsx | 796 | PanelDesignerPage | StringLiteral | mb-3.5 grid gap-2.5 sm:grid-cols-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 798 | PanelDesignerPage | TemplateHead |  |
| frontend/src/pages/PanelDesignerPage.tsx | 798 | PanelDesignerPage | LastTemplateToken |  A |
| frontend/src/pages/PanelDesignerPage.tsx | 798 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 798 | PanelDesignerPage | StringLiteral | template_Incomer_for_0_A_design |
| frontend/src/pages/PanelDesignerPage.tsx | 798 | PanelDesignerPage | StringLiteral | Incomer for {0} A design load |
| frontend/src/pages/PanelDesignerPage.tsx | 799 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 799 | PanelDesignerPage | StringLiteral | template_0_ways |
| frontend/src/pages/PanelDesignerPage.tsx | 799 | PanelDesignerPage | StringLiteral | {0} ways |
| frontend/src/pages/PanelDesignerPage.tsx | 799 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 799 | PanelDesignerPage | StringLiteral | template_0_feeder_types_1_A |
| frontend/src/pages/PanelDesignerPage.tsx | 799 | PanelDesignerPage | StringLiteral | {0} feeder types, {1} A connected |
| frontend/src/pages/PanelDesignerPage.tsx | 800 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 800 | PanelDesignerPage | StringLiteral | template_0_kg |
| frontend/src/pages/PanelDesignerPage.tsx | 800 | PanelDesignerPage | StringLiteral | {0} kg |
| frontend/src/pages/PanelDesignerPage.tsx | 800 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 800 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 800 | PanelDesignerPage | StringLiteral | template_CRCA_sheet_at_0_wastage |
| frontend/src/pages/PanelDesignerPage.tsx | 800 | PanelDesignerPage | StringLiteral | CRCA sheet at {0}× wastage |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | template_0_kg |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | {0} kg |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | template_0_busbar_3_runs |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | {0} busbar, 3 runs |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | text_Aluminium |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | Aluminium |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | text_Copper |
| frontend/src/pages/PanelDesignerPage.tsx | 801 | PanelDesignerPage | StringLiteral | Copper |
| frontend/src/pages/PanelDesignerPage.tsx | 803 | PanelDesignerPage | StringLiteral | rounded-[10px] border border-line border-l-4 border-l-blue bg-white px-3.5 py-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 804 | PanelDesignerPage | StringLiteral | font-display text-base font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 805 | PanelDesignerPage | StringLiteral | mt-1 text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 810 | PanelDesignerPage | StringLiteral | rounded-xl border border-line bg-white p-[clamp(16px,2.2vw,22px)] |
| frontend/src/pages/PanelDesignerPage.tsx | 811 | PanelDesignerPage | StringLiteral | mb-2.5 flex flex-wrap gap-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 811 | PanelDesignerPage | StringLiteral | tablist |
| frontend/src/pages/PanelDesignerPage.tsx | 811 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 811 | PanelDesignerPage | StringLiteral | aria_label_Panel_outputs |
| frontend/src/pages/PanelDesignerPage.tsx | 811 | PanelDesignerPage | StringLiteral | Panel outputs |
| frontend/src/pages/PanelDesignerPage.tsx | 819 | PanelDesignerPage | StringLiteral | ga |
| frontend/src/pages/PanelDesignerPage.tsx | 820 | PanelDesignerPage | StringLiteral | rounded-[10px] border border-line bg-white p-2.5 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full |
| frontend/src/pages/PanelDesignerPage.tsx | 825 | PanelDesignerPage | StringLiteral | sld |
| frontend/src/pages/PanelDesignerPage.tsx | 826 | PanelDesignerPage | StringLiteral | rounded-[10px] border border-line bg-white p-2.5 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full |
| frontend/src/pages/PanelDesignerPage.tsx | 831 | PanelDesignerPage | StringLiteral | cost |
| frontend/src/pages/PanelDesignerPage.tsx | 832 | PanelDesignerPage | StringLiteral | w-full border-collapse text-sm |
| frontend/src/pages/PanelDesignerPage.tsx | 833 | PanelDesignerPage | StringLiteral | sr-only |
| frontend/src/pages/PanelDesignerPage.tsx | 833 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 833 | PanelDesignerPage | StringLiteral | text_Cost_breakup_per_panel |
| frontend/src/pages/PanelDesignerPage.tsx | 833 | PanelDesignerPage | StringLiteral | Cost breakup per panel |
| frontend/src/pages/PanelDesignerPage.tsx | 836 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 836 | PanelDesignerPage | StringLiteral | text_Fabrication |
| frontend/src/pages/PanelDesignerPage.tsx | 836 | PanelDesignerPage | StringLiteral | Fabrication |
| frontend/src/pages/PanelDesignerPage.tsx | 837 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 837 | PanelDesignerPage | StringLiteral | text_Powder_coating |
| frontend/src/pages/PanelDesignerPage.tsx | 837 | PanelDesignerPage | StringLiteral | Powder coating |
| frontend/src/pages/PanelDesignerPage.tsx | 838 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 838 | PanelDesignerPage | StringLiteral | text_CNC_cutting |
| frontend/src/pages/PanelDesignerPage.tsx | 838 | PanelDesignerPage | StringLiteral | CNC cutting |
| frontend/src/pages/PanelDesignerPage.tsx | 839 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 839 | PanelDesignerPage | StringLiteral | text_Busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 839 | PanelDesignerPage | StringLiteral | Busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 840 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 840 | PanelDesignerPage | StringLiteral | text_Power_control_wire |
| frontend/src/pages/PanelDesignerPage.tsx | 840 | PanelDesignerPage | StringLiteral | Power & control wire |
| frontend/src/pages/PanelDesignerPage.tsx | 841 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 841 | PanelDesignerPage | StringLiteral | text_Accessories |
| frontend/src/pages/PanelDesignerPage.tsx | 841 | PanelDesignerPage | StringLiteral | Accessories |
| frontend/src/pages/PanelDesignerPage.tsx | 842 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 842 | PanelDesignerPage | StringLiteral | text_Labour |
| frontend/src/pages/PanelDesignerPage.tsx | 842 | PanelDesignerPage | StringLiteral | Labour |
| frontend/src/pages/PanelDesignerPage.tsx | 843 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 843 | PanelDesignerPage | StringLiteral | text_Testing |
| frontend/src/pages/PanelDesignerPage.tsx | 843 | PanelDesignerPage | StringLiteral | Testing |
| frontend/src/pages/PanelDesignerPage.tsx | 844 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 844 | PanelDesignerPage | StringLiteral | text_Base_channel |
| frontend/src/pages/PanelDesignerPage.tsx | 844 | PanelDesignerPage | StringLiteral | Base channel |
| frontend/src/pages/PanelDesignerPage.tsx | 845 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 845 | PanelDesignerPage | StringLiteral | text_Switchgear |
| frontend/src/pages/PanelDesignerPage.tsx | 845 | PanelDesignerPage | StringLiteral | Switchgear |
| frontend/src/pages/PanelDesignerPage.tsx | 848 | PanelDesignerPage | StringLiteral | border-b border-line py-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 849 | PanelDesignerPage | StringLiteral | border-b border-line py-1.5 text-right font-semibold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 855 | PanelDesignerPage | StringLiteral | border-b-2 border-ink py-1.5 font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 855 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 855 | PanelDesignerPage | StringLiteral | text_Cost_per_panel |
| frontend/src/pages/PanelDesignerPage.tsx | 855 | PanelDesignerPage | StringLiteral | Cost per panel |
| frontend/src/pages/PanelDesignerPage.tsx | 856 | PanelDesignerPage | StringLiteral | border-b-2 border-ink py-1.5 text-right font-bold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 861 | PanelDesignerPage | StringLiteral | border-b border-line py-1.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 861 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 861 | PanelDesignerPage | StringLiteral | text_Profit |
| frontend/src/pages/PanelDesignerPage.tsx | 861 | PanelDesignerPage | StringLiteral | Profit  |
| frontend/src/pages/PanelDesignerPage.tsx | 861 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 861 | PanelDesignerPage | StringLiteral | text_copy3 |
| frontend/src/pages/PanelDesignerPage.tsx | 861 | PanelDesignerPage | StringLiteral | % |
| frontend/src/pages/PanelDesignerPage.tsx | 862 | PanelDesignerPage | StringLiteral | border-b border-line py-1.5 text-right font-semibold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 867 | PanelDesignerPage | StringLiteral | border-b-2 border-ink py-1.5 font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 867 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 867 | PanelDesignerPage | StringLiteral | text_Price_per_panel |
| frontend/src/pages/PanelDesignerPage.tsx | 867 | PanelDesignerPage | StringLiteral | Price per panel |
| frontend/src/pages/PanelDesignerPage.tsx | 868 | PanelDesignerPage | StringLiteral | border-b-2 border-ink py-1.5 text-right font-bold whitespace-nowrap text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 876 | PanelDesignerPage | StringLiteral | bal |
| frontend/src/pages/PanelDesignerPage.tsx | 877 | PanelDesignerPage | StringLiteral | grid gap-2 |
| frontend/src/pages/PanelDesignerPage.tsx | 879 | max | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 881 | PanelDesignerPage | StringLiteral | grid grid-cols-[28px_minmax(0,1fr)_64px] items-center gap-2 text-[13.5px] |
| frontend/src/pages/PanelDesignerPage.tsx | 882 | PanelDesignerPage | StringLiteral | font-display font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 882 | PanelDesignerPage | StringLiteral | R |
| frontend/src/pages/PanelDesignerPage.tsx | 882 | PanelDesignerPage | StringLiteral | Y |
| frontend/src/pages/PanelDesignerPage.tsx | 882 | PanelDesignerPage | StringLiteral | B |
| frontend/src/pages/PanelDesignerPage.tsx | 884 | PanelDesignerPage | StringLiteral | block h-3.5 rounded-full |
| frontend/src/pages/PanelDesignerPage.tsx | 886 | PanelDesignerPage | TemplateHead |  |
| frontend/src/pages/PanelDesignerPage.tsx | 886 | PanelDesignerPage | FirstLiteralToken | 100 |
| frontend/src/pages/PanelDesignerPage.tsx | 886 | PanelDesignerPage | LastTemplateToken | % |
| frontend/src/pages/PanelDesignerPage.tsx | 887 | PanelDesignerPage | StringLiteral | #1F6FD1 |
| frontend/src/pages/PanelDesignerPage.tsx | 887 | PanelDesignerPage | StringLiteral | #F2A007 |
| frontend/src/pages/PanelDesignerPage.tsx | 887 | PanelDesignerPage | StringLiteral | #0B2447 |
| frontend/src/pages/PanelDesignerPage.tsx | 890 | PanelDesignerPage | StringLiteral | text-right font-semibold tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 890 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 890 | PanelDesignerPage | StringLiteral | text_A2 |
| frontend/src/pages/PanelDesignerPage.tsx | 890 | PanelDesignerPage | StringLiteral |  A |
| frontend/src/pages/PanelDesignerPage.tsx | 894 | PanelDesignerPage | StringLiteral | mt-2 rounded-md bg-[#FFF6E6] px-2.5 py-1.5 text-[13px] text-[#8A4B00] |
| frontend/src/pages/PanelDesignerPage.tsx | 895 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 895 | PanelDesignerPage | StringLiteral | text_Singlepole_feeders_are_spread_RYB |
| frontend/src/pages/PanelDesignerPage.tsx | 895 | PanelDesignerPage | StringLiteral | Single-pole feeders are spread R→Y→B in the order they are listed. Reorder rows to even out the phases. |
| frontend/src/pages/PanelDesignerPage.tsx | 899 | PanelDesignerPage | StringLiteral | quote |
| frontend/src/pages/PanelDesignerPage.tsx | 900 | PanelDesignerPage | StringLiteral | rounded-lg border border-line bg-white p-5 text-[12.5px] leading-[1.5] text-body |
| frontend/src/pages/PanelDesignerPage.tsx | 901 | PanelDesignerPage | StringLiteral | mb-3 flex items-start gap-3.5 border-b-2 border-ink pb-3 |
| frontend/src/pages/PanelDesignerPage.tsx | 903 | PanelDesignerPage | StringLiteral | block font-display text-base font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 904 | PanelDesignerPage | StringLiteral | Your firm name |
| frontend/src/pages/PanelDesignerPage.tsx | 906 | PanelDesignerPage | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 906 | PanelDesignerPage | StringLiteral | Firm address |
| frontend/src/pages/PanelDesignerPage.tsx | 907 | PanelDesignerPage | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 908 | PanelDesignerPage | StringLiteral | +91 … |
| frontend/src/pages/PanelDesignerPage.tsx | 908 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 908 | PanelDesignerPage | StringLiteral | text_copy4 |
| frontend/src/pages/PanelDesignerPage.tsx | 908 | PanelDesignerPage | StringLiteral |  ·  |
| frontend/src/pages/PanelDesignerPage.tsx | 908 | PanelDesignerPage | StringLiteral | you@yourfirm.in |
| frontend/src/pages/PanelDesignerPage.tsx | 911 | PanelDesignerPage | StringLiteral | ml-auto text-right |
| frontend/src/pages/PanelDesignerPage.tsx | 912 | PanelDesignerPage | StringLiteral | font-display text-lg tracking-[0.08em] text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 912 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 912 | PanelDesignerPage | StringLiteral | text_QUOTATION |
| frontend/src/pages/PanelDesignerPage.tsx | 912 | PanelDesignerPage | StringLiteral | QUOTATION |
| frontend/src/pages/PanelDesignerPage.tsx | 913 | PanelDesignerPage | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 914 | PanelDesignerPage | StringLiteral | block text-[11.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 917 | PanelDesignerPage | StringLiteral | m-0 |
| frontend/src/pages/PanelDesignerPage.tsx | 918 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 918 | PanelDesignerPage | StringLiteral | text_To |
| frontend/src/pages/PanelDesignerPage.tsx | 918 | PanelDesignerPage | StringLiteral | To:  |
| frontend/src/pages/PanelDesignerPage.tsx | 918 | PanelDesignerPage | StringLiteral | text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 920 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 920 | PanelDesignerPage | StringLiteral | text_Kind_attention |
| frontend/src/pages/PanelDesignerPage.tsx | 920 | PanelDesignerPage | StringLiteral | Kind attention:  |
| frontend/src/pages/PanelDesignerPage.tsx | 924 | PanelDesignerPage | StringLiteral | my-2.5 w-full border-collapse |
| frontend/src/pages/PanelDesignerPage.tsx | 927 | PanelDesignerPage | StringLiteral | bg-ink p-2 text-left font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 927 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 927 | PanelDesignerPage | StringLiteral | text_Description |
| frontend/src/pages/PanelDesignerPage.tsx | 927 | PanelDesignerPage | StringLiteral | Description |
| frontend/src/pages/PanelDesignerPage.tsx | 928 | PanelDesignerPage | StringLiteral | bg-ink p-2 text-right font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 928 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 928 | PanelDesignerPage | StringLiteral | text_Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 928 | PanelDesignerPage | StringLiteral | Qty |
| frontend/src/pages/PanelDesignerPage.tsx | 929 | PanelDesignerPage | StringLiteral | bg-ink p-2 text-right font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 929 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 929 | PanelDesignerPage | StringLiteral | text_Rate |
| frontend/src/pages/PanelDesignerPage.tsx | 929 | PanelDesignerPage | StringLiteral | Rate |
| frontend/src/pages/PanelDesignerPage.tsx | 930 | PanelDesignerPage | StringLiteral | bg-ink p-2 text-right font-display text-[11px] font-semibold text-white |
| frontend/src/pages/PanelDesignerPage.tsx | 930 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 930 | PanelDesignerPage | StringLiteral | text_Amount |
| frontend/src/pages/PanelDesignerPage.tsx | 930 | PanelDesignerPage | StringLiteral | Amount |
| frontend/src/pages/PanelDesignerPage.tsx | 935 | PanelDesignerPage | StringLiteral | border-b border-line p-2 align-top |
| frontend/src/pages/PanelDesignerPage.tsx | 936 | PanelDesignerPage | StringLiteral | text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 936 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 936 | PanelDesignerPage | StringLiteral | text_copy5 |
| frontend/src/pages/PanelDesignerPage.tsx | 936 | PanelDesignerPage | StringLiteral |  —  |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | text_copy6 |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral |  ×  |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | text_copy6 |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral |  ×  |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | text_mm2 |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral |  mm,  |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | text_door |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral |  door |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | FirstLiteralToken | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | s |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral |  |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | text_copy7 |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | ,  |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | floor |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | text_floor_mounted |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | floor mounted |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | text_wall_mounted |
| frontend/src/pages/PanelDesignerPage.tsx | 938 | PanelDesignerPage | StringLiteral | wall mounted |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | PanelDesignerPage | StringLiteral | text_A_incomer |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | PanelDesignerPage | StringLiteral | A incomer,  |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | PanelDesignerPage | StringLiteral | text_outgoing_ways |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | PanelDesignerPage | StringLiteral |  outgoing ways, |
| frontend/src/pages/PanelDesignerPage.tsx | 940 | PanelDesignerPage | StringLiteral |   |
| frontend/src/pages/PanelDesignerPage.tsx | 941 | PanelDesignerPage | StringLiteral | al |
| frontend/src/pages/PanelDesignerPage.tsx | 941 | PanelDesignerPage | StringLiteral | aluminium |
| frontend/src/pages/PanelDesignerPage.tsx | 941 | PanelDesignerPage | StringLiteral | copper |
| frontend/src/pages/PanelDesignerPage.tsx | 941 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 941 | PanelDesignerPage | StringLiteral | text_busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 941 | PanelDesignerPage | StringLiteral |  busbar |
| frontend/src/pages/PanelDesignerPage.tsx | 942 | PanelDesignerPage | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 943 | PanelDesignerPage | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 944 | PanelDesignerPage | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 948 | PanelDesignerPage | StringLiteral | border-b border-line p-2 align-top |
| frontend/src/pages/PanelDesignerPage.tsx | 948 | PanelDesignerPage | StringLiteral | Extra line |
| frontend/src/pages/PanelDesignerPage.tsx | 949 | PanelDesignerPage | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 949 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 949 | PanelDesignerPage | StringLiteral | text_1 |
| frontend/src/pages/PanelDesignerPage.tsx | 949 | PanelDesignerPage | StringLiteral | 1 |
| frontend/src/pages/PanelDesignerPage.tsx | 950 | PanelDesignerPage | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 951 | PanelDesignerPage | StringLiteral | border-b border-line p-2 text-right tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 955 | PanelDesignerPage | FirstLiteralToken | 3 |
| frontend/src/pages/PanelDesignerPage.tsx | 955 | PanelDesignerPage | StringLiteral | bg-[#EEF4FC] p-2 font-bold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 956 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 956 | PanelDesignerPage | StringLiteral | text_Total_incl |
| frontend/src/pages/PanelDesignerPage.tsx | 956 | PanelDesignerPage | StringLiteral | Total incl.  |
| frontend/src/pages/PanelDesignerPage.tsx | 956 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 956 | PanelDesignerPage | StringLiteral | text_GST |
| frontend/src/pages/PanelDesignerPage.tsx | 956 | PanelDesignerPage | StringLiteral | % GST |
| frontend/src/pages/PanelDesignerPage.tsx | 957 | PanelDesignerPage | StringLiteral | bg-[#EEF4FC] p-2 text-right font-bold text-ink tabular |
| frontend/src/pages/PanelDesignerPage.tsx | 963 | PanelDesignerPage | StringLiteral | mt-3 mb-1 font-display text-[12.5px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 963 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 963 | PanelDesignerPage | StringLiteral | text_Terms |
| frontend/src/pages/PanelDesignerPage.tsx | 963 | PanelDesignerPage | StringLiteral | Terms |
| frontend/src/pages/PanelDesignerPage.tsx | 964 | PanelDesignerPage | StringLiteral | m-0 list-disc pl-4.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 965 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 965 | PanelDesignerPage | StringLiteral | text_Delivery |
| frontend/src/pages/PanelDesignerPage.tsx | 965 | PanelDesignerPage | StringLiteral | Delivery:  |
| frontend/src/pages/PanelDesignerPage.tsx | 966 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 966 | PanelDesignerPage | StringLiteral | text_Payment |
| frontend/src/pages/PanelDesignerPage.tsx | 966 | PanelDesignerPage | StringLiteral | Payment:  |
| frontend/src/pages/PanelDesignerPage.tsx | 967 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 967 | PanelDesignerPage | StringLiteral | text_Offer_valid_for |
| frontend/src/pages/PanelDesignerPage.tsx | 967 | PanelDesignerPage | StringLiteral | Offer valid for  |
| frontend/src/pages/PanelDesignerPage.tsx | 967 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 967 | PanelDesignerPage | StringLiteral | text_days_from_the_date_above |
| frontend/src/pages/PanelDesignerPage.tsx | 967 | PanelDesignerPage | StringLiteral |  days from the date above. |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | text_Switchgear2 |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | Switchgear  |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | cust |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | text_in_customer_scope |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | in customer scope |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | text_included_in_our_scope |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | included in our scope |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | text_copy8 |
| frontend/src/pages/PanelDesignerPage.tsx | 969 | PanelDesignerPage | StringLiteral | . |
| frontend/src/pages/PanelDesignerPage.tsx | 971 | PanelDesignerPage | StringLiteral | mt-3 mb-1 font-display text-[12.5px] font-semibold text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 971 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 971 | PanelDesignerPage | StringLiteral | text_Annexures |
| frontend/src/pages/PanelDesignerPage.tsx | 971 | PanelDesignerPage | StringLiteral | Annexures |
| frontend/src/pages/PanelDesignerPage.tsx | 972 | PanelDesignerPage | StringLiteral | m-0 list-disc pl-4.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 973 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 973 | PanelDesignerPage | StringLiteral | text_GA_drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 973 | PanelDesignerPage | StringLiteral | GA drawing |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | PanelDesignerPage | StringLiteral | text_Single_line_diagram |
| frontend/src/pages/PanelDesignerPage.tsx | 974 | PanelDesignerPage | StringLiteral | Single line diagram |
| frontend/src/pages/PanelDesignerPage.tsx | 975 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 975 | PanelDesignerPage | StringLiteral | text_Technical_specification |
| frontend/src/pages/PanelDesignerPage.tsx | 975 | PanelDesignerPage | StringLiteral | Technical specification |
| frontend/src/pages/PanelDesignerPage.tsx | 976 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 976 | PanelDesignerPage | StringLiteral | text_None_selected |
| frontend/src/pages/PanelDesignerPage.tsx | 976 | PanelDesignerPage | StringLiteral | None selected |
| frontend/src/pages/PanelDesignerPage.tsx | 978 | PanelDesignerPage | StringLiteral | mt-5 text-right |
| frontend/src/pages/PanelDesignerPage.tsx | 979 | PanelDesignerPage | StringLiteral | text-ink |
| frontend/src/pages/PanelDesignerPage.tsx | 979 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 979 | PanelDesignerPage | StringLiteral | text_For |
| frontend/src/pages/PanelDesignerPage.tsx | 979 | PanelDesignerPage | StringLiteral | For  |
| frontend/src/pages/PanelDesignerPage.tsx | 979 | PanelDesignerPage | StringLiteral | your firm |
| frontend/src/pages/PanelDesignerPage.tsx | 981 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 981 | PanelDesignerPage | StringLiteral | text_Authorised_signatory |
| frontend/src/pages/PanelDesignerPage.tsx | 981 | PanelDesignerPage | StringLiteral | Authorised signatory |
| frontend/src/pages/PanelDesignerPage.tsx | 985 | PanelDesignerPage | StringLiteral | wa |
| frontend/src/pages/PanelDesignerPage.tsx | 989 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 989 | PanelDesignerPage | StringLiteral | aria_label_WhatsApp_summary |
| frontend/src/pages/PanelDesignerPage.tsx | 989 | PanelDesignerPage | StringLiteral | WhatsApp summary |
| frontend/src/pages/PanelDesignerPage.tsx | 991 | PanelDesignerPage | StringLiteral | min-h-[220px] w-full rounded-lg border-[1.5px] border-line bg-soft px-3 py-2.5 font-mono text-[13.5px] leading-[1.5] font-medium text-body |
| frontend/src/pages/PanelDesignerPage.tsx | 993 | PanelDesignerPage | StringLiteral | mt-2.5 flex flex-wrap gap-2.5 |
| frontend/src/pages/PanelDesignerPage.tsx | 994 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 994 | PanelDesignerPage | StringLiteral | text_Copy_message |
| frontend/src/pages/PanelDesignerPage.tsx | 994 | PanelDesignerPage | StringLiteral | Copy message |
| frontend/src/pages/PanelDesignerPage.tsx | 995 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 995 | PanelDesignerPage | StringLiteral | text_Open_WhatsApp |
| frontend/src/pages/PanelDesignerPage.tsx | 995 | PanelDesignerPage | StringLiteral | Open WhatsApp |
| frontend/src/pages/PanelDesignerPage.tsx | 1001 | PanelDesignerPage | StringLiteral | mt-1.5 text-center text-[12.5px] text-sub |
| frontend/src/pages/PanelDesignerPage.tsx | 1002 | PanelDesignerPage | StringLiteral | panelDesigner.page |
| frontend/src/pages/PanelDesignerPage.tsx | 1002 | PanelDesignerPage | StringLiteral | text_Example_SPDB_loaded_Sizes_and |
| frontend/src/pages/PanelDesignerPage.tsx | 1002 | PanelDesignerPage | StringLiteral | Example SPDB loaded. Sizes and ratings are estimates; check against your chosen make before cutting sheet. |

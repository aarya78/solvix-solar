# Solvix Group – SEO audit, keyword map and page content

Date: 2026-12-18 · Site: https://solvixgroup.in · Stack: React SPA (Vite) on Vercel, head tags injected by the Render API for 7 routes, content CMS-driven.

**Evidence used:** the live site fetched with `curl` (raw HTML) and rendered in headless Chromium (what Google sees after rendering), the repo code, and four web searches. No Search Console, analytics, keyword-tool or backlink data was available, so **every search volume, difficulty and ranking is `unknown`**. Nothing below promises a ranking.

Tier labels: **[G]** Google-documented, **[C]** common practice, **[O]** opinion.

---

## 1. Verdict

The site is crawlable but **tells Google almost nothing page by page**. Five real pages are marked `noindex` by mistake, every page shares one title and description, there is no sitemap, and `robots.txt` is not being served. Fixing these is cheap and is the biggest opportunity. Content, schema and image work come after.

---

## 2. Audit findings (ranked: blockers first, then impact × (4 − effort))

| # | Issue | Evidence | Tier | Fix | Impact | Effort |
|---|---|---|---|---|---|---|
| 1 | **Five real pages are `noindex`**: /services, /investors, /careers, /news, /privacy | Rendered DOM has `robots: noindex,follow` on each. `CmsContent.tsx` and `backend/src/cms/site.ts` map only 7 paths; everything else falls to the `notFound` block, which is `noIndex: true` | G | Add `seo.*` blocks and path mappings for these pages (index, except privacy which may stay noindex by choice) | 3 | 1 |
| 2 | **`/robots.txt` and `/sitemap.xml` return the app's HTML with status 200** | `curl` returns the 2,683-byte SPA shell for both. `robots.txt` exists at repo root, not in `frontend/public`, so it is never deployed | G | Move `robots.txt` to `frontend/public/`, add a real `sitemap.xml` | 3 | 1 |
| 3 | **Raw HTML canonical for every page except 7 is `https://solvixgroup.in/`** | `curl /services` (and /investors, /careers, /news, /privacy) returns the static shell with `canonical=/`. JavaScript later rewrites it to the right URL, so Google sees conflicting signals before and after rendering | G | Route these paths through the API head-injection (`vercel.json` rewrite) so the first response already has the right canonical | 3 | 1 |
| 4 | **Identical title and description on all pages** | Rendered title is "Solvix Group — Powering Tomorrow, Sustainably" on all 12 routes tested; `seo.contact`, `seo.login`, `seo.account` and the rest all repeat the home text in `defaults.ts` | G | Unique title and description per page (drafted in section 5) | 3 | 1 |
| 5 | **Unknown URLs return HTTP 200** (soft 404) | `/nonexistent-page` → 200 with a "page isn't here" body. The Vercel catch-all rewrite serves `index.html` | G | Return 404 for unknown paths. Needs a route allow-list in the rewrite or the API | 2 | 2 |
| 6 | **Home page has 5 `<h1>` elements** | One per hero slide ("Powering tomorrow, sustainably." plus four more) | C | Keep one H1; make the other slide headings `<p>`/`<h2>` with the same styling | 2 | 1 |
| 7 | **No `<h1>` on /careers and /panel-designer** | Rendered DOM, h1 count 0 | C | Add one H1 each (visually unchanged) | 2 | 1 |
| 8 | **Most content exists only after JavaScript runs** | Raw HTML body is an empty `<div id="root">`; home has about 1,460 rendered words | G | Google can render JS, but other crawlers and link previews cannot. Medium-term: prerender key pages | 2 | 3 |
| 9 | **Header logo is a 5304 × 1680 px, 2.4 MB PNG shown at ~120 px wide**; favicon is 897 KB | `assets/logo/logo.png`, `favicon.png` | C | Resize and compress (e.g. 480 px wide WebP/PNG, 48–192 px favicon). Visual result identical | 2 | 1 |
| 10 | **Structured data is one minimal `LocalBusiness` block, identical on every page** | Same JSON-LD on all 12 routes; `streetAddress` is empty; no `sameAs`, geo, opening hours, services or breadcrumbs | G | Organization + LocalBusiness with address (needs the real street address), `sameAs`, `Service`/`OfferCatalog`, `BreadcrumbList` | 2 | 2 |
| 11 | **No internal links from home to /services, /investors, /news as crawlable pages** (nav uses `#sections` and cards) | Nav data uses `#about`, `#businesses` etc. for most items | C | Add visible text links and footer links to indexable pages | 2 | 2 |
| 12 | **Brand name collides with other "Solvix" companies** | A search for `solvixgroup.in Solvix Group` returned Solvix Technologies (Gujarat), Solverix Technologies, Solvix Studio and others, and not this site. (One US-only search tool; not proof of indexing status.) | O | Consistent "Solvix Group, Bhilai" naming, `sameAs` links, Google Business Profile | 2 | 2 |
| 13 | **Six decorative images have `alt=""`; no image is missing the attribute** | 73 images on home: 0 without `alt`, 6 with empty `alt` (tile photos, background) | G | Empty alt is correct for decoration. Give the three business tile photos real alt text if they carry meaning | 1 | 1 |
| 14 | **Images far larger than displayed** | e.g. `scene_solar.webp` 2000 px shown at ~228 px; 13 images on home not lazy-loaded | C | Add smaller `srcset` sizes; lazy-load below the fold. AVIF/WebP is already used (good) | 2 | 2 |
| 15 | **Possible cold-start latency** | `/` and `/contact` are proxied to `solvix-solar.onrender.com`; TTFB measured 0.19 s and 1.1 s on one request each. A free Render plan can sleep (not verified) | G | Confirm the Render plan; avoid cold starts on crawled URLs | 2 | 1 |
| 16 | **/tools canonical points to /login** | Rendered canonical on /tools is `/login` (redirect for signed-out users) | G | Fine for a gated tool; keep `noindex` and add a public tool-landing page if you want it to rank | 1 | 1 |

**What looks good (keep):** one `index,follow` canonical on home, HTML `lang="en"`, viewport meta, OG tags and a 1200 × 630 OG image, AVIF/WebP images, `/admin/` disallowed in `robots.txt` (once it is served), `noindex` on login and account.

**Could not verify:** whether Google has indexed anything (no Search Console), Core Web Vitals field data (no CrUX/PSI run), backlinks, the Render plan, and the CMS database values (live pages showed the same defaults, so the DB appears unedited).

---

## 3. Keyword research (no volumes: `unknown`)

**Business as shown on the site:** Bhilai, Chhattisgarh group: solar EPC (residential, commercial, industrial, agrivoltaics/PM-KUSUM, O&M), battery storage, wind and hybrid, electrical capex (LT/HT, APFC, MCC, PCC, DB/PDB panels fabricated in-house), LED and solar street lighting, consultancy and software, tyre-recovered carbon (GreenCarb), industrial automation; service and maintenance; free Panel Designer tool; research papers.

**SERP observations (web search, not measured):**
- "solar EPC company Bhilai": results were mostly directories (IndiaMART, SaurEnergy listings), tender news for NTPC-SAIL floating solar, and Tata Power. Local installers appear as directory entries, so a well-optimised first-party site has room. Intent: commercial investigation, local.
- "rooftop solar Chhattisgarh PM Surya Ghar vendor": dominated by national installers (Tata Power, SolarSquare), government and news pages. Subsidy and vendor-selection questions are the recurring intent. Competitive; the local-plus-subsidy angle is the opening.
- "LT panel manufacturer Bhilai APFC MCC PCC": almost entirely IndiaMART listings; the few Bhilai results are small traders. Intent: transactional, local. The in-house fabrication claim plus a clear product page could stand out.

| Cluster | Primary query | Secondary queries | Intent | Volume | Target URL | Status |
|---|---|---|---|---|---|---|
| Brand | Solvix Group Bhilai | Solvix Group solar, solvixgroup | navigational | unknown | `/` | exists |
| Solar EPC (local) | solar EPC company Bhilai | solar installation Bhilai, solar company Chhattisgarh, solar EPC Chhattisgarh | commercial / local | unknown | `/solar` (new) | propose |
| Rooftop and subsidy | rooftop solar Chhattisgarh | PM Surya Ghar Chhattisgarh vendor, solar subsidy Chhattisgarh, net metering CSPDCL | mixed (info → transactional) | unknown | `/solar/rooftop` (new) | propose |
| Commercial / industrial solar | commercial solar installation Chhattisgarh | industrial solar plant Bhilai, ground-mounted solar | commercial | unknown | `/solar/commercial` (new) | propose |
| Agri solar | PM-KUSUM Chhattisgarh | solar water pump Chhattisgarh, agrivoltaics India | mixed | unknown | `/solar/agri` (new) | propose |
| Storage | battery storage for solar India | BESS for industry, home battery backup solar | commercial | unknown | `/battery-storage` (new) | propose |
| Wind and hybrid | solar wind hybrid system India | small wind turbine for business | commercial | unknown | `/wind-hybrid` (new) | propose |
| Electrical panels | LT panel manufacturer Bhilai | APFC panel, MCC PCC panel, DB panel manufacturer Chhattisgarh | transactional / local | unknown | `/electrical-panels` (new) | propose |
| Panel tool | LT panel design software | panel sheet weight calculator | informational / tool | unknown | `/panel-designer` | exists (noindex now) |
| Service and AMC | solar panel cleaning and maintenance Bhilai | inverter repair, APFC tuning, solar AMC | transactional / local | unknown | `/services` | exists (noindex now) |
| Lighting | solar street light Chhattisgarh | high mast light, LED street light supplier | transactional | unknown | `/lighting` (new) | propose |
| Research | lithium-ion battery cooling techniques | PV panel passive cooling | informational | unknown | `/news` or `/research` | exists as embedded HTML |

**Cannibalization risks:** none today (one URL, one title). Risk appears if `/solar` and `/solar/rooftop` both target "solar installation Chhattisgarh"; keep `/solar` for EPC overview and commercial queries, `/solar/rooftop` for homes and subsidy.

**Data to collect next:** Search Console queries (once the site is verified and indexed), Google Business Profile insights, a keyword tool export for the 12 primary queries, and competitor titles from a live India SERP.

---

## 4. Proposed information architecture

Keep the current single-page home; add indexable pages only where there is a distinct query:

`/` · `/services` (service and AMC) · `/contact` · `/investors` · `/careers` · `/news` · `/privacy` · **new, content drafted below:** `/solar`, `/electrical-panels`, `/battery-storage`. Further pages (`/wind-hybrid`, `/lighting`, `/solar/rooftop`, `/solar/agri`) follow the same template once the first three work.

---

## 5. Page-wise SEO content

Lengths: titles ≤ 60 characters, descriptions ≤ 160. **Claims marked ⚠ appear on the live site but need a documentary check before being used as search copy** (certifications, vendor status, in-house fabrication). Avoid superlatives and unmeasured numbers.

### 5.1 Home `/`
- **Title:** Solar EPC & Energy Solutions in Bhilai | Solvix Group
- **Meta:** Solvix Group designs and installs solar, battery storage, wind and LT/HT panels from Bhilai, Chhattisgarh. Request a free site survey.
- **Primary:** solar EPC company Bhilai · **Secondary:** solar installation Chhattisgarh, battery storage, electrical panels, Solvix Group
- **H1 (one only):** Powering tomorrow, sustainably.
- **H2:** What we build · Why one group for the whole energy chain · Where we work · Our research · Latest updates · Talk to our team
- **Copy (intro, ~60 words):** Solvix Group is a Bhilai-based energy company. We survey, design and install rooftop and commercial solar, battery storage, wind and hybrid systems, and build the LT and HT electrical panels every solar plant depends on. After installation, our service team keeps plants running. Ask for a free site survey and we will size a system around your load and roof. ⚠ keep "vendor partner for PM Surya Ghar, PM Suryoday and CSPDCL" only if current.
- **Image alt:** logo "Solvix Group logo"; hero slides "Rooftop solar array at sunrise" / "Battery energy storage containers at a solar site"; tiles carry the vertical name (e.g. "Solvix Solar rooftop installation").
- **Internal links:** → `/solar`, `/electrical-panels`, `/battery-storage`, `/services`, `/contact`, `/panel-designer`.

### 5.2 About (home section `#about`, no separate page)
- Keep on home for now; the founder's message is a strong trust element. If a page is wanted later: `/about`, title "About Solvix Group | Bhilai Solar & Electrical Company", H1 "About Solvix Group", H2s: Our story · Founder's message · What we do · Where we work.
- **Schema:** add `founder` and `foundingDate` to Organization once confirmed by you.

### 5.3 Services `/services`
- **Title:** Solar & Electrical Service and Maintenance | Solvix Group
- **Meta:** Book solar panel cleaning, inverter repair, electrical panel service and annual maintenance contracts with Solvix Group in Bhilai, Chhattisgarh.
- **Primary:** solar maintenance Bhilai · **Secondary:** solar panel cleaning, inverter repair, APFC panel service, annual maintenance contract
- **H1:** Request a service (existing) → keep, or "Solar and electrical service in Bhilai"
- **H2:** Solar service · Electrical service · Electronics and lighting service · Request a service
- **H3 (examples already on site):** Panel cleaning and washing · Inverter repair and replacement · Generation-drop diagnosis · Net-meter and DISCOM support · APFC tuning and capacitor replacement · Earthing and lightning protection
- **Copy (~50 words):** Solar plants and electrical panels lose output when they are not looked after. Our service team handles cleaning, inverter faults, generation-drop diagnosis, wiring and earthing checks, APFC tuning, and DG and UPS servicing. Choose a one-off visit or an annual maintenance contract, and send a request below. We reply with a visit slot.
- **Alt:** "Technician servicing an electrical panel" (existing service photo, describe what it actually shows)
- **Links:** → `/solar`, `/electrical-panels`, `/contact`.

### 5.4 Products / businesses (home `#businesses` plus new pages)
**`/solar` – Solar EPC**
- **Title:** Solar EPC in Chhattisgarh: Rooftop to Utility | Solvix Group
- **Meta:** Site survey, design, net-metering approvals, installation and maintenance for homes, businesses and industry across Chhattisgarh. Get a free survey.
- **Primary:** solar EPC Chhattisgarh · **Secondary:** rooftop solar Bhilai, commercial solar, on-grid off-grid hybrid solar, PM-KUSUM
- **H1:** Solar EPC from rooftop to megawatt · **H2:** Residential rooftop · Commercial and industrial · Ground-mounted · Agrivoltaics and PM-KUSUM · How a project runs (survey, design, approvals, install, O&M) · Subsidy and net metering · Free site survey. **H3:** On-grid, off-grid, hybrid; documents you need
- **Copy outline (~400 words):** who it is for → the five-step project process → subsidy and net metering explained with a link to the official PM Surya Ghar portal (do not quote subsidy amounts; they change) → local project examples with kW size and location (**needs your real projects**) → CTA.
- **Alt:** "Rooftop solar array installed by Solvix Group" (add site or kW when known)

**`/electrical-panels` – LT/HT panels**
- **Title:** LT & HT Electrical Panels, Bhilai | Solvix Group
- **Meta:** APFC, MCC, PCC and DB panels designed, wired and tested by Solvix Group in Bhilai. Size a panel free with our Panel Designer.
- **Primary:** LT panel manufacturer Bhilai · **Secondary:** APFC panel, MCC panel, PCC panel, solar LT HT panel, DB PDB panel
- **H1:** LT and HT panels, built in Bhilai ⚠ (confirm in-house fabrication) · **H2:** Panel types · Design and testing · Free Panel Designer · Request a quote. **H3:** APFC · MCC · PCC · DB and PDB · Solar LT/HT
- **Copy outline:** what each panel does in two lines (PCC takes supply from the transformer or DG and feeds MCCs; MCC controls motors and drives) → test steps you actually perform → standards you actually comply with ⚠ → Panel Designer link → CTA.
- **Alt:** "APFC panel fabricated by Solvix Group" (existing `cx_apfc`, `cx_panel` photos)

**`/battery-storage` – BESS**
- **Title:** Battery Storage (BESS) for Homes & Industry | Solvix Group
- **Meta:** Lithium battery storage for backup, peak shaving and diesel replacement, designed with thermal management from our own cooling research.
- **Primary:** BESS India · **Secondary:** home battery backup solar, commercial peak shaving, hybrid inverter and BMS
- **H1:** Battery storage that replaces the diesel set · **H2:** Home backup · Commercial peak shaving · Utility-scale · Thermal management and our research. Link to the published cooling paper (strong E-E-A-T asset).
- **Alt:** "Battery energy storage containers beside a solar plant"

### 5.5 Contact `/contact`
- **Title:** Contact Solvix Group | Solar EPC, Bhilai, Chhattisgarh
- **Meta:** Call or email Solvix Group, or request a free site survey. Based in Bhilai, Durg district, Chhattisgarh 491001.
- **Primary:** Solvix Group contact · **Secondary:** solar company Bhilai contact, site survey request
- **H1:** Contact Solvix (existing) · **H2:** Talk to our team · Visit or call · Request a site survey
- **Copy:** Name, phone numbers (+91 7024166025, +91 8349702904), email (info@solvixgroup.in), full postal address and working hours. **The street address is empty in the current schema; please supply it** so NAP (name, address, phone) matches your Google Business Profile exactly.
- **Alt:** map or office photo, "Solvix Group office in Bhilai" if one is added.

### 5.6 Other existing pages
| Page | Title | Meta | H1 |
|---|---|---|---|
| `/investors` | Investors & Partnerships | Solvix Group | Solvix Group welcomes investors and channel partners in solar, storage and electrical infrastructure. Request a meeting. | Investors & Partnerships (exists) |
| `/careers` | Careers in Solar & Electrical Engineering | Solvix Group | Join Solvix Group in Bhilai. Roles for engineers, technicians and sales, plus internships for engineering students. | add: "Careers at Solvix Group" |
| `/news` | Energy News: Solar, Wind & Storage | Solvix Group | Latest solar, wind, battery and policy news for India, refreshed from leading publications. | Recent Updates (exists) |
| `/privacy` | Privacy Policy | Solvix Group | How Solvix Group handles analytics and enquiry data. | Privacy policy (exists); may stay `noindex` |
| `/panel-designer` | Free LT Panel Designer & Costing Tool | Solvix Group | Size an LT panel, estimate sheet weight and fabrication cost, and get a suggested incomer and busbar. Free trial. | add H1 |
| `/login`, `/account`, `/subscription`, `/tools` | keep `noindex`, give each its own title | | |

---

## 6. Technical SEO plan

1. **robots.txt:** move to `frontend/public/robots.txt`; keep `Disallow: /admin/`, `Disallow: /account`, `Sitemap: https://solvixgroup.in/sitemap.xml`.
2. **sitemap.xml:** list only indexable URLs: `/`, `/services`, `/contact`, `/investors`, `/careers`, `/news`, `/panel-designer`, plus new pages as they ship. Static file is enough; add `lastmod` from the build date.
3. **Head injection for all public routes:** extend the path map in `backend/src/cms/site.ts` and `CmsContent.tsx`, add `seo.*` blocks to `backend/src/cms/defaults.ts` and the CMS catalog, and extend the `vercel.json` rewrite list so first-response HTML has the right title, description and canonical.
4. **Structured data:** Organization + LocalBusiness (with `sameAs`, `areaServed`, real address, `hasOfferCatalog`), `BreadcrumbList` on inner pages, `Service` on service pages, `Article`/`ScholarlyArticle` only for the two research papers if they are published as their own pages. Do not add FAQ/HowTo for rich results [G]. Validate with the Rich Results Test and Schema Markup Validator.
5. **Images:** compress the header logo and favicon (section 2, item 9), add responsive `srcset` widths, lazy-load below-the-fold images, keep AVIF/WebP, reserve dimensions to protect CLS.
6. **Core Web Vitals:** run PageSpeed Insights on `/` after the image fixes; the 6 hero videos and GSAP/Lenis scroll code are the likely INP and LCP costs (hypothesis, not measured).
7. **Mobile SEO:** viewport meta is present and the responsive work is merged; re-check after publishing.
8. **Soft 404s:** return a real 404 for unknown paths.
9. **Local SEO (off-site, you do this):** claim and verify Google Business Profile with the same name, address and phone as the site; verify the domain in Search Console and Bing Webmaster Tools; submit the sitemap.

---

## 7. Proposed implementation (needs your approval)

**Batch A – safe fixes (code only, no copy decisions), about 1 PR:**
1. `robots.txt` and `sitemap.xml` into `frontend/public/`.
2. Remove `noindex` from /services, /investors, /careers, /news, and add path mappings plus `seo.*` blocks with the unique titles and descriptions in section 5.
3. `vercel.json` rewrites so those routes get server-injected head tags.
4. One H1 on home (other hero slide headings become non-H1, same look), add H1 on /careers and /panel-designer.
5. Compress header logo and favicon (same look).
6. Upgrade JSON-LD to Organization/LocalBusiness with `sameAs` and `areaServed` (address added once you provide it).

**Batch B – new pages (needs your content review):** `/solar`, `/electrical-panels`, `/battery-storage` using the section 5 outlines, with real project facts from you.

**Batch C – later:** prerendering, `srcset` sizes, soft-404 handling, additional service pages.

## 8. Remaining tasks that only you can do
- Supply the street address, working hours, Google Business Profile and social profile URLs.
- Confirm or remove the ⚠ claims (vendor status, in-house fabrication, standards).
- Provide 3–5 real project examples (location, kW size, date, photo) for the solar page.
- Verify Search Console and share a query export after 4–8 weeks of data.
- Confirm the Render plan does not sleep.

*No ranking or traffic outcome can be promised; these changes remove technical barriers and make each page's purpose clear to Google and to visitors.*

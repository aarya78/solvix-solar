# Solvix Group – SEO keyword research, page mapping and on-page audit (Phase 2)

Date: 2026-12-19 · Site: https://solvixgroup.in · Status: **research only, no website code changed. Awaiting your approval.**

## 0. How to read this report

**Evidence used**
- All seven live pages, fetched and rendered in Chromium on 2026-12-19: titles, descriptions, headings, image alt text, canonicals, internal links, JSON-LD and body text.
- Ten web searches (SERP observations, no volumes) across the business areas. Search tool is US-based, so results approximate but do not replicate what a visitor in Bhilai sees.
- The site's own claims (e.g. "250+ households", "11+ corporate clients") are quoted **as the site states them**. I have not verified them and this report does not add any.

**Not available:** Search Console query data (the site was only just submitted), a keyword-tool export, Google Keyword Planner, backlink data, competitor traffic. Therefore:
- Every search volume and difficulty is **`unknown`**. Nothing here is a measured number.
- Every keyword is tagged: **[SERP]** seen in a live result, **[Site]** taken from the site's own content, **[Hyp]** hypothesis (reasoned, to be tested).
- "Competition" means a qualitative read of who occupies the results today, not a difficulty score.

Tiers for rules: **[G]** Google-documented, **[C]** common practice, **[O]** opinion.

---

## 1. Executive summary

**The business (from its own pages, not its name):** a Bhilai (District Durg, Chhattisgarh) energy group. It installs rooftop, commercial, industrial and agri solar (EPC, with PM Surya Ghar, PM Suryoday, CSPDCL and PM-KUSUM involvement stated), battery storage (BESS), solar–wind hybrid systems and LED/solar street and high-mast lighting. It fabricates LT/HT electrical panels (APFC, MCC, PCC, DB/PDB), services solar, electrical and lighting equipment (AMC), offers consultancy and software, and runs a paid-tier **Panel Designer** web tool for panel builders. Customers: homeowners, businesses and factories, public/PSU lighting and rural programmes, electrical contractors and panel builders, dealers and investors. Market: Bhilai–Durg first, Chhattisgarh second, India for the software tool.

**Five findings that matter most**

1. **Two pages have no crawlable links pointing at them.** `/investors` and `/careers` are linked from no other page; the menu uses legacy `/#investors`, `/#careers` anchors. Google can only find them through the sitemap. (The fix exists on an unmerged branch, `fix/header-page-links`.)
2. **The home page is asked to rank for six different things** (solar EPC, storage, wind, panels, lighting, service). One URL cannot win all of them; the products have no pages of their own. This is the largest ranking opportunity and needs new pages (Section 6).
3. **Three pages share the old generic title and description** (`/`, `/contact`, `/panel-designer`) because of stored CMS values (see PR #24). Duplicate titles are the cheapest fix on the list.
4. **Several pages are thin.** `/news` has 26 words of body text and an empty feed, `/careers` 69, `/contact` 90, `/services` 147 (a form), `/panel-designer` 304 (a tool UI with no explanatory copy). Thin pages should not be treated as ranking assets yet.
5. **Local intent is the winnable ground.** Local queries are answered mostly by marketplace listings (IndiaMART, Trade4Asia), directories, news and national brands; few local firms have a strong first-party page. A specific, honest, locally-grounded page can compete. National head terms ("3 kW solar price India") are dominated by large installers and are not worth chasing.

---

## 2. Business understanding by page (what each page actually contains)

| URL | Words (rendered) | What it is |
|---|---|---|
| `/` | 1,383 | Long marketing page: hero (5 slides), founder's message, six business verticals, impact claims, six industry "shifts", service lists, Premium pricing, project photos, research, news feed, clients, careers, footer |
| `/services` | 147 | A service-request **form** (solar / electrical / electronics & lighting / BESS / wind), no descriptive copy |
| `/investors` | 332 | Pitch to investors, strategic partners, dealers, PSU/government, suppliers, research bodies, plus a meeting-request form |
| `/careers` | 69 | Four open roles (Solar Design Engineer, BESS Field Technician, Electrical Panel Designer, Engineering Intern), CV by email |
| `/news` | 26 | Category tabs and a feed that currently shows "No updates in this category yet" |
| `/contact` | 90 | Phones, email, Bhilai address, enquiry form with 10 interest options |
| `/panel-designer` | 304 | The working Panel Designer tool (inputs, costing, PDF/WhatsApp quotation) |

**Claims the site makes that SEO copy may rely on only after you confirm them:** "250+ households and ~1 MW installed", "11+ corporate clients", "2 published research papers", "vendor partner for PM Surya Ghar, PM Suryoday and CSPDCL", "lifetime O&M", "panels fabricated, wired and tested by our own team". I recommend citing them only with a project list, document or link behind them.

**Premium plan (₹1,299/month, ₹14,999/year):** the page itself says "Premium features and checkout are coming soon. No payment or automatic subscription is activated today." Do not add `Offer`/price schema or "buy" copy until checkout is live.

---

## 3. Keyword research

### 3.1 What the search results showed (observed, not measured)

| Search | Who occupies the results | Intent | Read |
|---|---|---|---|
| rooftop solar installation Bhilai Durg | IndiaMART installer listings (BBN Energy, H S Solar), tenders (IIT Bhilai, SAIL), news, one PM Surya Ghar vendor page | local commercial | Local first-party pages are scarce; directories dominate. **Opening.** |
| PM Surya Ghar subsidy Chhattisgarh how to apply | india.gov.in, myscheme.gov.in, PIB, ThePrint, Business Today, SolarSquare, Tata Power, local installer guides | informational → transactional | Heavily served by government and national brands. A **local, accurate step-by-step guide** is feasible; the state top-up amount is reported inconsistently, so verify with CSPDCL before publishing numbers |
| solar street light high mast supplier Chhattisgarh | IndiaMART and Trade4Asia listings, a few Durg listings | transactional / B2B | Directory-led. Opening for a product page with specs and project photos |
| APFC panel manufacturer Chhattisgarh | IndiaMART/TradeIndia listings, one Bilaspur maker, D&B directories | transactional / B2B | Directory-led. Opening if Solvix can substantiate in-house fabrication |
| LT panel design software busbar sizing quotation free | Siemens SIMARIS, Wöhner tools, Rittal service, paid Etsy calculators | informational / tool | No clear India-focused free tool that combines sizing, costing and a quotation. **Niche opening for the Panel Designer** |
| industrial rooftop solar EPC Chhattisgarh captive | Tata Power Solaroof, Gensol, Oriano, news about large captive plants | commercial investigation | Big players and megawatt projects; small C&I rooftop EPC in Chhattisgarh is under-served |
| solar plant maintenance AMC cleaning inverter repair Raipur Bhilai | National IndiaMART listings, Tata Power AMC blogs; very few local providers | transactional / local | **Strong opening** for a local AMC page |
| solar panel cost for home 3 kW India with subsidy | SolarSquare, Freyr, Avaada, Bajaj Finserv | informational | National head term, saturated. Only a Chhattisgarh-specific angle is realistic |
| battery energy storage BESS factory India peak shaving | pv-magazine India, vendor blogs, NRDC | informational | Editorial and vendor content; a BESS explainer tied to Solvix's cooling research could earn links, but is a long game |
| solar engineer jobs Bhilai Raipur | Indeed, Jobsora, climate-job boards; no solar-specific Bhilai result | navigational / jobs | Job boards win; value of `/careers` is brand and direct applicants, not volume |

**Brand collision [SERP]:** a search for the brand returned Solvix Technologies (Gujarat), Solverix Technologies, Solvix Studio and others, not this site. The brand name alone will not identify Solvix Group; always pair it with "Bhilai" or "Chhattisgarh" in titles and schema.

### 3.2 Keyword inventory (volume: unknown for all)

Priority = relevance to what Solvix actually sells × intent strength × openness of the results. H high, M medium, L low. All competition notes are qualitative.

**Primary and commercial-intent**

| Keyword | Tag | Intent | Competition (qualitative) | Priority |
|---|---|---|---|---|
| solar EPC company Bhilai | SERP | commercial / local | low–medium (directories) | H |
| rooftop solar Bhilai / Durg | SERP | commercial / local | low–medium | H |
| solar installation Chhattisgarh | SERP | commercial | medium (national brands + locals) | H |
| commercial / industrial solar Chhattisgarh | SERP | commercial | medium–high (Tata Power etc.) | M |
| solar panel maintenance / AMC Bhilai | SERP | transactional / local | low | H |
| LT panel manufacturer Bhilai | SERP | transactional / local | low (directories) | H |
| APFC panel Chhattisgarh | SERP | transactional | low–medium | M |
| solar street light / high mast Chhattisgarh | SERP | transactional | low–medium | M |
| BESS for industry India | SERP | commercial | medium–high | M |
| solar–wind hybrid system India | Site | commercial | unknown | L |

**Local SEO**

| Keyword | Tag | Note |
|---|---|---|
| solar company Bhilai, solar company Durg | Hyp | Pair with a Google Business Profile |
| solar installer Raipur / Durg / Rajnandgaon | Hyp | Only if Solvix serves these; confirm service area before targeting |
| Solvix Group Bhilai | Site | Brand + place, to separate from other "Solvix" companies |
| free solar site survey Bhilai | Site | The site's own offer |

**Long-tail**

- PM Surya Ghar rooftop solar Chhattisgarh vendor [SERP]
- 3 kW solar system price Chhattisgarh with subsidy [Hyp: avoids the saturated national term]
- on-grid vs hybrid solar for home Chhattisgarh [Hyp]
- solar plant AMC cost per kW [SERP: national listings show price-per-visit and per-kW AMC]
- generation drop solar plant diagnosis [Site]
- solar street light battery replacement [Site]
- PM-KUSUM solar pump Chhattisgarh [Site]
- busbar size calculator for LT panel [SERP]
- panel sheet weight and cost calculator [Site]
- LT panel quotation software India [Hyp]

**Question-based (informational; good for guides)**

| Question | Tag | Where it could live |
|---|---|---|
| How to apply for PM Surya Ghar subsidy in Chhattisgarh? | SERP | New guide page (Section 6) |
| Is rooftop solar subsidy available for shops and factories? | SERP (results state residential rooftops only; confirm on the official portal) | Same guide + commercial solar page |
| How much does a 3 kW solar system cost? | SERP | Only with a transparent Chhattisgarh price range from Solvix's own quotes |
| What does a solar AMC include? | SERP | `/services` |
| How often should solar panels be cleaned in Chhattisgarh? | SERP (dust-dependent) | `/services` |
| What is the difference between PCC, MCC and APFC panels? | SERP | Panels page |
| How is busbar size calculated for an LT panel? | SERP | `/panel-designer` explainer |
| What is BESS peak shaving? | SERP | Storage page |

**Hindi / Hinglish [Hyp]:** the site already uses Hindi (the founder's quote) and Chhattisgarh households and businesses plausibly search in Hindi (for example "छत्तीसगढ़ सोलर सब्सिडी", "भिलाई सोलर पैनल"). I could not test this. Recommend a Search Console check after indexing before investing in Hindi pages.

### 3.3 Data to collect before committing to the long tail
1. Search Console "Performance → Queries" after 4–8 weeks (actual impressions for the above terms).
2. Google Keyword Planner (free with a Google Ads account) for volume ranges on the 15–20 priority keywords.
3. A real SERP check from a Bhilai/Chhattisgarh location, in English and Hindi.
4. Google Business Profile insights once verified.

---

## 4. Seven-page keyword map

Rule: **one primary keyword per URL; secondary terms must not be the primary of another page.**

| # | URL | Primary keyword | Secondary (3–5) | Intent | Audience |
|---|---|---|---|---|---|
| 1 | `/` | solar EPC company Bhilai | rooftop solar Bhilai; solar installation Chhattisgarh; solar company Durg; battery storage and solar Chhattisgarh; Solvix Group Bhilai | commercial / local, brand | Homeowners, MSMEs and factories in Bhilai–Durg–Chhattisgarh |
| 2 | `/services` | solar panel maintenance Bhilai | solar AMC Chhattisgarh; inverter repair Bhilai; solar panel cleaning service; APFC panel service; high mast light maintenance | transactional / local | Owners of existing solar, panels or lighting needing service |
| 3 | `/investors` | solar channel partner Chhattisgarh | solar dealership Chhattisgarh; invest in solar and BESS projects India; EPC subcontracting partner; solar PSU tender partner | B2B / commercial | Investors, dealers, PSU and government teams, suppliers |
| 4 | `/careers` | solar jobs in Bhilai | electrical panel designer job Bhilai; BESS technician job; solar design engineer Chhattisgarh; engineering internship Bhilai | navigational / jobs | Engineers, technicians, students in Chhattisgarh |
| 5 | `/news` | Chhattisgarh solar news | PM Surya Ghar updates; India solar policy news; BESS and storage news India | informational | Industry readers, customers |
| 6 | `/contact` | Solvix Group contact Bhilai | solar company Bhilai phone number; free solar site survey Bhilai; get a solar quote Chhattisgarh | navigational / transactional | Ready-to-enquire visitors |
| 7 | `/panel-designer` | LT panel design software | busbar size calculator; panel sheet weight calculator; electrical panel quotation software; SLD and GA drawing generator | tool / informational | Panel builders, electrical contractors, estimators (India) |

**Cannibalization controls**
- `/` owns "solar EPC" and the brand; do **not** also target "solar maintenance" or "panel manufacturer" there. Those belong to `/services` and the proposed panels page.
- `/services` owns service and AMC; the home page should link to it, not repeat the service lists in full.
- `/contact` owns brand and contact queries; `/` should not try to rank for "Solvix contact number".
- `/investors` and `/careers` target distinct B2B and job intents and share no secondary terms.
- `/news` must not target product terms; it supports `/` through internal links to guides.

### 4.1 Page-by-page: improvements and internal links

**1. `/` (home)**
- Improve: keep a single H1 (done); make one H2 plainly say what Solvix does and where (for example "Solar EPC, storage and electrical panels in Bhilai") before the brand-style headings; add a short "who we serve" and "where we work" block; replace the generic footer H2 "Good energy / Great things ahead" with a non-heading element; give the three tile photos with empty alt a short description if they carry meaning.
- Reduce reliance on long scroll sections for ranking; link out to dedicated pages as they are built.
- Internal links to add: crawlable links to `/services`, `/investors`, `/careers`, `/contact` (exist as buttons; some via legacy anchors), and to future `/solar`, `/electrical-panels`, `/battery-storage`.

**2. `/services`**
- Today: a form with 147 words. Add visible content above the form: the three service groups and their lists (already on the home page: Solar, Electrical, Electronics and lighting), what an AMC covers, response-time options that the form already offers (normal within 3 days, urgent within 24 hours, emergency), service area, and a phone/WhatsApp CTA.
- Answer: "What does a solar AMC include?" and "How often should panels be cleaned?" in two short sections. Do not quote prices unless Solvix publishes them.
- Internal links: to `/contact`, `/panel-designer` (for electrical panel work), and the future `/solar` page.

**3. `/investors`**
- Content is decent (332 words, five proof points as stated by the company). Improve: a short "who we partner with" section per audience (investor, dealer, PSU), what a dealer receives, a documented project list or the company-profile PDF link in the body copy.
- Keep the stated claims linked to evidence; do not add new numbers.
- Internal links: from the header menu and footer (currently missing); to `/contact` and `/careers`.

**4. `/careers`**
- 69 words. Add: a paragraph on working at Solvix (where, what teams do), role descriptions with responsibilities and qualifications, how to apply, and `JobPosting` schema per open role. Keep roles current; remove expired ones.
- Internal links: from the header and footer; to `/contact`.

**5. `/news`**
- 26 words and an empty feed today. **Decision needed (Section 8):** either add original content (see Section 5) or set the page to `noindex` and remove it from the sitemap until it has substance. An indexed empty page can dilute site quality signals.
- If kept: an intro paragraph, an original "PM Surya Ghar in Chhattisgarh" guide linked from here, and the two research papers as listed items.

**6. `/contact`**
- 90 words. Add: full address with landmark and map link, opening hours (**needed from you**), service area, what to prepare for a site survey (monthly bill, roof photos), WhatsApp link, and a short list of what Solvix can help with (matching the form's interest options).
- Correct metadata (still generic on production). Add `LocalBusiness` schema with a real street address once supplied.

**7. `/panel-designer`**
- Add 250–400 words of explanatory copy beside the tool: what it calculates (incomer, busbar, sheet weight, cost, SLD and GA drawings), who it is for, the free-trial and credits model exactly as the product works, and an FAQ (busbar current density, diversity, wastage). The page currently has no H2s.
- Schema: `SoftwareApplication` (applicationCategory, operatingSystem "Web", offers only when pricing is live).
- Internal links: from `/services`, the home page Premium section and a panels page; link back to `/contact` for custom panel orders.

---

## 5. Content recommendations (principles)

- **Match intent first.** Product pages answer "who, what, where, how to enquire"; guides answer a question and then point to the service.
- **Original, checkable content only.** Use real project facts (location, kW, date, photo) supplied by Solvix. **No testimonials, certifications, awards, statistics or achievements are to be written unless Solvix provides them with evidence.**
- **Clear business information:** name, address, phone, WhatsApp, email and service area in the same form on every page and in schema.
- **Enquiry CTAs:** one primary action per page ("Request a free site survey", "Book a service visit", "Open the Panel Designer"), reusing the existing forms.
- **Avoid stuffing:** one primary phrase in the title, H1 and first paragraph; use natural variants elsewhere.
- **Fact-check subsidy content:** the central PM Surya Ghar schedule is consistent across sources but the Chhattisgarh state top-up is reported with different figures. Link the official portal and CSPDCL and avoid hard numbers unless confirmed.

---

## 6. New pages recommended (not among the seven; for your approval)

| Proposed URL | Primary keyword | Why |
|---|---|---|
| `/solar` | solar installation Chhattisgarh | Moves the solar EPC topic off the home page; hubs rooftop, commercial, agri |
| `/solar/rooftop-subsidy-chhattisgarh` (guide) | PM Surya Ghar Chhattisgarh how to apply | Strong informational demand signal in SERPs; Solvix states vendor involvement |
| `/electrical-panels` | LT panel manufacturer Bhilai | Directory-led SERP, product with in-house fabrication (to be confirmed) |
| `/battery-storage` | BESS for industry India | Ties to Solvix's published cooling research |
| `/lighting` | solar street light Chhattisgarh | Public lighting and high mast are core, directory-led SERP |

These would also fix the cannibalization risk at the root: each product gets its own URL and keyword.

---

## 7. On-page SEO audit (production, 2026-12-19)

### 7.1 Titles and meta descriptions

| URL | Title live today | Description live today | Problem |
|---|---|---|---|
| `/` | Solvix Group — Powering Tomorrow, Sustainably | "Solvix Group – Solar EPC & technical consultancy from Bhilai, Chhattisgarh. Solar, wind, electrical capex, electronics, service & maintenance." | Generic; no keyword/location in the title; **duplicate** with `/contact`, `/panel-designer` |
| `/services` | Solar & Electrical Service and Maintenance \| Solvix Group | Unique (new) | OK; could add "Bhilai" |
| `/investors` | Investors & Partnerships \| Solvix Group | Unique (new) | OK |
| `/careers` | Careers in Solar & Electrical Engineering \| Solvix Group | Unique (new) | OK |
| `/news` | Solar, Wind & Storage News for India \| Solvix Group | Unique (new) | OK but page is thin |
| `/contact` | Solvix Group — Powering Tomorrow, Sustainably | same as home | **Duplicate title and description** |
| `/panel-designer` | Solvix Group — Powering Tomorrow, Sustainably | same as home | **Duplicate title and description** |

No page is missing a description. No keyword stuffing found. Cause of the three duplicates: stored CMS rows (see PR #24).

### 7.2 Headings
- Every page has one H1 now. Home H1 "Powering tomorrow, sustainably." is brand-led; the keyword lives in titles, not headings.
- Every page repeats an H2 **"Good energy / Great things ahead"** (footer) and the footer H3s "Explore" and "Company". These add noise to the outline [C].
- `/panel-designer` has no H2; `/news` has only the footer H2.
- `/services` H1 "Request a Service" is functional but says nothing about what is serviced.

### 7.3 Image alt text
- Home: 73 images, 0 missing the attribute, 6 with empty alt (logo, a background, three tile photos, one team photo). Empty alt is correct for decoration but the tile photos carry meaning next to their labels.
- 11 client logos all have the same alt "Solvix client logo". Name each client **only if they have agreed to be named**.
- Project photos are generically labelled ("PCC panel", "APFC panel"); adding location or scale where known improves usefulness (for example "16 kW on-grid rooftop plant, Balod" already exists).
- Sub-pages: the only image is the header logo with empty alt (acceptable because the link has an accessible name).

### 7.4 Canonicals
All seven pages have a single self-referencing canonical to the https, non-www URL. No conflicts found.

### 7.5 Internal links (crawlable `<a href>` to each page)

| Target | Linked from | Verdict |
|---|---|---|
| `/contact` | `/`, `/services`, `/investors`, `/careers`, `/news` | Good |
| `/services` | `/` only | Weak |
| `/news` | `/` only | Weak |
| `/panel-designer` | `/` only | Weak |
| **`/investors`** | **none** | **Not linked anywhere** |
| **`/careers`** | **none** | **Not linked anywhere** |

Cause: the saved header and footer links still use homepage anchors such as `/#careers`. The fix is ready on branch `fix/header-page-links` (not pushed). Also, on every sub-page the header links to home-page sections as `/#about`, `/#impact` etc., which Google sees as links to the home page.

### 7.6 Structured data
- One `LocalBusiness` block on every page, identical. `streetAddress` is empty; no `sameAs`, `geo`, `openingHours`, `areaServed`, `hasOfferCatalog`, `contactPoint`; `logo` missing from the live block; telephone formatted with spaces.
- No `BreadcrumbList`, `JobPosting` (careers), `SoftwareApplication` (panel designer), `ContactPage`/`Organization` distinctions, or `WebSite`.
- Recommendation: one site-wide `Organization` + `LocalBusiness` (real address, hours, `areaServed`, `sameAs` to the Google Business Profile and social profiles), page-specific types above. Validate with Google's Rich Results Test. Add only what is visible on the page.

### 7.7 Content quality and gaps

| URL | Gap |
|---|---|
| `/` | Too many topics for one page; claims need evidence; no "who we serve / where" block |
| `/services` | No descriptive copy, no AMC explanation, no service area |
| `/investors` | Good base; add partner-type detail and the company-profile link |
| `/careers` | No role descriptions, no schema |
| `/news` | Empty feed, 26 words |
| `/contact` | No hours, no map link in body, thin |
| `/panel-designer` | No explanatory text, no FAQ |

Other items: Premium prices are shown for a plan whose checkout is not live (avoid price schema); the brand-collision issue means titles and schema must always state "Bhilai, Chhattisgarh".

---

## 8. Recommended titles and meta descriptions

Lengths checked (titles ≤ 60, descriptions ≤ 160). These replace the metadata for the seven pages; the three that are generic today are marked **(fix)**.

| URL | Recommended title | Recommended meta description |
|---|---|---|
| `/` **(fix)** | Solar EPC Company in Bhilai, Chhattisgarh | Solvix Group | Rooftop, commercial and industrial solar, battery storage and LT/HT panels from Solvix Group in Bhilai. Free site survey and PM Surya Ghar subsidy support. |
| `/services` | Solar O&M Services in Bhilai | Solvix Group | Solar panel cleaning, inverter repair, generation-drop diagnosis and annual maintenance, plus electrical panel and lighting service. Request a visit in Bhilai. |
| `/investors` | Solar Investors & Channel Partners | Solvix Group | Partner with Solvix Group: investment in solar and battery storage projects, dealership and channel partnerships, EPC subcontracting and PSU work. Request a meeting. |
| `/careers` | Solar & Electrical Jobs in Bhilai | Solvix Group | See open roles at Solvix Group in Bhilai: solar design engineer, BESS field technician, electrical panel designer and engineering internships. Send your CV. |
| `/news` | Solar, Wind & Storage News for India | Solvix Group | Latest solar, wind, battery storage and policy news for India, with updates from Solvix Group. *(Or set `noindex` until it has original content.)* |
| `/contact` **(fix)** | Contact Solvix Group | Solar Company in Bhilai | Call, WhatsApp or email Solvix Group, or send an enquiry for rooftop solar, panels, lighting or service. Office in Bhilai, District Durg, Chhattisgarh 491001. |
| `/panel-designer` **(fix)** | LT Panel Design & Costing Tool (Free Trial) | Solvix | Size an LT panel, estimate sheet weight and fabrication cost, choose the incomer and busbar, and create a quotation. Start with 20 free credits. |

(Roles, the free-trial credit count and the address are taken from the live pages. Re-check them before publishing.)

---

## 9. Priority-based implementation roadmap

**P0: do first (hours to a day; fixes what Google already sees)**
1. **Merge the header-link fix** (`fix/header-page-links`) so `/investors` and `/careers` are linked, and add visible footer links to `/services`, `/careers`, `/investors`, `/news`. *Impact high, effort low.*
2. **Replace the stored CMS SEO values** for home, contact and Panel Designer (admin edit or a one-off update) and update the home title in `frontend/index.html` (Vercel serves `/` from that file). *Impact high, effort low.*
3. **Decide the `/news` policy:** noindex until populated, or add original content. *Impact medium, effort low.*

**P1: content that can start to rank (1–3 weeks)**
4. Rewrite `/services`, `/contact`, `/careers` and `/panel-designer` body copy as in Section 4.1 (needs your facts: hours, address, service area, role details).
5. Google Business Profile verified with the same name, address and phone as the site; add `sameAs` links.
6. Structured data upgrade (Section 7.6).
7. Remove the repeated footer H2 and the home-page heading noise.

**P2: new pages (needs your approval, content and facts)**
8. `/solar`, `/electrical-panels`, `/battery-storage`, `/lighting` (Section 6).
9. The PM Surya Ghar Chhattisgarh guide, fact-checked against the official portal and CSPDCL.

**P3: measure and expand**
10. Collect Search Console queries and Keyword Planner ranges; reprioritise the long tail with real numbers.
11. Test Hindi/Hinglish pages once data shows demand.
12. Original content for `/news` (project write-ups, research summaries).
13. Image work: smaller `srcset` sizes, compress the logo files; descriptive alt text.
14. Stabilise the Render API (intermittent 502s) or prerender head tags for `/contact` and `/panel-designer`.

---

## 10. What I need from you before implementation

1. Approval of the keyword map (Section 4) and recommended metadata (Section 8), or edits.
2. Decision on `/news`: noindex now, or populate.
3. Facts: street address, opening hours, service area (which towns beyond Bhilai/Durg), and permission to name any clients.
4. Evidence for the claims in Section 2 (project list, scheme/vendor documents, fabrication facility details).
5. Whether to proceed with the new pages in Section 6, and whether you want Hindi content evaluated later.

*No ranking, traffic or timing outcome can be promised. These steps remove technical barriers, match pages to real intent, and set up measurement so later decisions use data.*


---

# Addendum A: Google Trends integration and final keyword assignments (2026-12-19)

Source added: `searched_with_top-searches_queries_IN_20261218-1230_20261219-1230.csv` (50 India queries, 18 to 19 December 2026). Everything in Sections 1 to 10 above is kept.

**How to read the Trends numbers.** The CSV's "search interest" is a relative index inside that one 24-hour list (100 = the top query, "solar panel"). It is **not search volume**, and "increase percent" is day-on-day change. One day is a snapshot, not a trend. It is used here only to confirm what Indian searchers are using, never to claim volume or difficulty. Search volume and difficulty remain **unknown** until Search Console and Keyword Planner data exist.

## A1. Trends queries: what to do with each

| Group | Queries from the CSV (interest index) | Decision |
|---|---|---|
| Core solar demand | solar panel (100), solar system (74), solar energy (33), solar plant (22), solar panel price (18), solar panels (15) | Use as natural vocabulary in body copy of `/` and the future `/solar` page. Head terms are national and saturated; do not make them a page's primary keyword |
| Rooftop and schemes | solar rooftop / rooftop solar (26, +80%), solar subsidy (30, +20%), pm solar (16), pm solar yojana (8, +30%), pm surya ghar (6), mnre (5, +140%), national portal solar (5), national portal for rooftop solar (4) | Informational. Serve through the PM Surya Ghar / subsidy guide (Section 6), verified against official sources. Do **not** use on commercial pages as claims of vendor status |
| Products Solvix offers | solar street light (5), solar light / solar lights (26, 5) | Relevant: the site says Solvix installs LED and solar street lights and high masts. Belongs on the future `/lighting` page |
| Inverters | solar inverter (30) | Solvix's pages mention **inverter repair and service**, not inverter sales. Target only "solar inverter repair/service", never "buy solar inverter" |
| News | solar news (6, +30%) | Only for `/news` once original content exists |
| Not offered / no evidence on the site | solar pump (15), solar camera / solar cctv camera (13, 4), solar heater / water heater (10, 8) | **Do not target.** The site mentions farmland pumps only in an agrivoltaics sentence, and says nothing about CCTV or heaters. Revisit only if Solvix confirms it sells them |
| Competitor brands | tata solar, vikram solar, waaree, adani, utl solar, solar square, solar industries | Do not target (other companies' names) |
| Unrelated | solar eclipse, solar system planets, planets in solar system, solar stocks, share and share price queries, solar login, solar cell, solar plate, magel tyala solar (Maharashtra scheme) | Excluded: wrong intent or wrong audience |

## A2. Complete keyword list with intent

Intent classes: **C** commercial (comparing providers), **T** transactional (ready to hire or buy), **I** informational, **N** navigational. Volume for all: unknown.

| Keyword | Intent | Source | Assigned to |
|---|---|---|---|
| solar EPC company Bhilai | C | brief, SERP | `/` (primary) |
| solar energy | I | Trends | `/` (secondary, natural use) |
| solar solutions | C | brief | `/` (secondary) |
| solar plant installation | C/T | brief, Trends (solar plant) | `/` (secondary) |
| solar EPC support services | C | brief | `/investors` (supporting, subcontracting), not the home page |
| solar O&M services | C/T | brief | `/services` (primary) |
| solar O&M services India | C | brief | `/services` (national variant, same page, no new URL) |
| solar plant maintenance | T | brief | `/services` (secondary) |
| solar panel maintenance Bhilai | T (local) | brief, SERP | `/services` (secondary, local) |
| solar power plant maintenance company | C | brief | `/services` (secondary) |
| solar installation and commissioning | C | brief | `/services` (secondary; commissioning appears under industrial solutions on the site; confirm it is offered for solar) |
| solar plant inspection services | C | brief | `/services` (secondary; **confirm offered**, site mentions "third-party inspection" only) |
| solar plant performance monitoring | C | brief | `/services` (secondary; site mentions plant monitoring and dashboards) |
| solar asset management services | C | brief | **Hold.** Not described anywhere on the site; add only if Solvix offers it |
| solar channel partner Chhattisgarh | C/B2B | brief | `/investors` (primary) |
| solar dealership Chhattisgarh | C/B2B | report | `/investors` (secondary) |
| solar jobs in Bhilai | N | brief | `/careers` (primary) |
| solar engineering careers, renewable energy jobs | N | brief | `/careers` (secondary) |
| Solvix Group contact Bhilai | N | brief | `/contact` (primary) |
| LT panel design software | I/T | report, SERP | `/panel-designer` (primary) |
| LT panel design tool, electrical panel design | I/T | brief | `/panel-designer` (secondary) |
| solar street light | C/T | Trends | future `/lighting` |
| rooftop solar, solar subsidy, MNRE, PM Solar Yojana, PM Surya Ghar | I | Trends | future guide, linked from `/news` and `/` |
| solar panel and inverter selection | I | brief | future article (Topic 5) |

## A3. Final page-wise mapping (no duplicate primaries)

| URL | Primary | Secondary | Intent |
|---|---|---|---|
| `/` | solar EPC company Bhilai | solar energy; solar solutions; solar plant installation | Commercial |
| `/services` | solar O&M services | solar plant maintenance; solar panel maintenance Bhilai; solar power plant maintenance company; solar installation and commissioning *; solar plant performance monitoring | Commercial / transactional |
| `/investors` | solar channel partner Chhattisgarh | solar dealership Chhattisgarh; solar EPC support services; invest in solar projects | Commercial (B2B) |
| `/careers` | solar jobs in Bhilai | solar engineering careers; renewable energy jobs | Navigational |
| `/news` | none while noindex | future: rooftop solar, solar subsidy, MNRE, solar plant maintenance | Informational |
| `/contact` | Solvix Group contact Bhilai | solar company Bhilai phone number | Navigational |
| `/panel-designer` | LT panel design software | LT panel design tool; electrical panel design | Informational / transactional |

\* Use only after Solvix confirms the service is offered. "Solar plant inspection services" stays unassigned until confirmed.

Cannibalisation rules: "solar plant maintenance" and "O&M" belong only to `/services`; "solar EPC" only to `/`; scheme and subsidy terms only to the future guide, never to commercial pages.

## A4. Content opportunities (articles; none are published yet)

| # | Topic | Intent | Target terms | Needs before writing |
|---|---|---|---|---|
| 1 | Rooftop solar: installation and maintenance guide | I | rooftop solar, solar plant, solar panel maintenance | Solvix's own installation process and photos |
| 2 | Solar plant O&M best practices | I | solar plant maintenance, solar O&M | Solvix's actual O&M checklist |
| 3 | Solar plant inspection, testing and thermography | I | solar plant inspection | Confirm Solvix performs these; otherwise skip |
| 4 | Solar subsidies and MNRE guidelines in India | I | solar subsidy, MNRE, PM Solar Yojana | Every figure verified on the official portals; state top-up checked with CSPDCL |
| 5 | Solar panel and inverter selection guide | I | solar panel price, solar inverter | Neutral, factual, no brand ranking |

Each would be a substantial original article (and not a landing page), reviewed by you before it is published. `/news` stays noindex until at least two of these exist.

## A5. Implementation status

| Item | Status |
|---|---|
| Titles and descriptions for the seven pages | **Done in code** (branch `seo/phase2-metadata`, not deployed). `/services` title is "Solar O&M Services in Bhilai | Solvix Group" (primary keyword plus the local qualifier; the description carries "solar plant maintenance", panel cleaning and inverter repair; no India-wide coverage is claimed because the service area is unverified, while the keyword strategy stays India-first) |
| `/news` noindex,follow and removed from sitemap | Done in code |
| Stored CMS titles no longer override the defaults | Done in code |
| Header links to real `/careers` and `/investors` pages | Done in code (commit also pushed as `fix/header-page-links`) |
| Keywords in H1/H2 and body copy, image alt text, internal-link anchor text | **Not done.** These change visible page content. Proposed in Section 4.1; needs your approval of the copy, and facts for `/services` (what is actually included in O&M, inspection, commissioning) |
| Home page "solar energy / solar solutions" wording | Not done; present naturally in body copy already, no forced insertion |
| Solar pump, CCTV, heater, brand and stock keywords | Deliberately excluded |
| New pages (`/solar`, `/electrical-panels`, then others) | Not started; waiting on your facts |
| Unverified claims (250+ households, 11+ clients, PM Surya Ghar vendor status, in-house fabrication, "lifetime O&M" in the home description block) | Left unchanged and flagged for your decision |
| Search volume and difficulty | Unknown until Search Console / Keyword Planner data |


## A6. Phase 3 on-page status (branch `seo/phase3-onpage`)

| Page | Done | Deferred and why |
|---|---|---|
| `/services` | Visible H1 "Solar O&M services and plant maintenance in Bhilai"; intro; scope list limited to services the site already lists; how-a-request-works steps; enquiry buttons; link to `/contact` and `/` | Inspection, commissioning, monitoring and asset management are **not** mentioned until Solvix confirms them |
| `/careers`, `/contact`, `/investors`, `/panel-designer` | H1 (screen-reader text, no visual change) aligned to the assigned primary keyword | Visible body copy needs verified facts (hours, address, role details, tool credits) |
| `/` | Title and description done in Phase 2 | Hero and section copy are design-sensitive and CMS-managed; exact wording for approval, see below |
| Image alt text | None changed | The six empty-alt images are decorative; the 11 client logos cannot be named without client permission |
| Dedicated pages | Plan in `docs/seo/SERVICE-PAGES-PLAN.md` | Waiting on facts |

Proposed home wording for approval (not applied): a one-paragraph introduction, for example "Solvix Group is a solar EPC company in Bhilai, Chhattisgarh. We install rooftop and commercial solar plants, battery storage and electrical panels, and we maintain solar plants and panels under O&M and annual maintenance contracts."

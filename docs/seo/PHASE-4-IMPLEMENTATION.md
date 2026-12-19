# Phase 4: news articles, article pages and dynamic sitemap

Branch `feat/news-articles` (stacked on `seo/phase3-onpage`, PR #26, which is stacked on #25). Date: 2026-12-19.
**Nothing here is deployed, migrated or seeded in production. All eight articles are drafts.**

## 1. Database migration (`backend/drizzle/0013_news_article_seo.sql`)
Additive changes to the existing `news_articles` table. No new table.

| Column | Type | Notes |
|---|---|---|
| `slug` | varchar(100), unique index | nullable; rows without one stay card-style items |
| `body` | text | Markdown |
| `seo_title` / `seo_description` | varchar(70) / varchar(170) | guidance is 60 / 160 |
| `primary_keyword` | varchar(100) | |
| `secondary_keywords`, `tags`, `faqs`, `sources` | jsonb, default `[]` | |
| `image_alt` | varchar(200) | |
| `cta` | jsonb, nullable | `{label, href}` |
| `content_kind` | varchar(24), default `education` | `education` or `company-news` |

The modified date reuses `updated_at`. Rollback (manual, as with earlier migrations): `backend/drizzle/rollback/0013_news_article_seo.down.sql` drops the index and the 12 columns and leaves legacy rows intact; a test applies the migration to a table that already holds a legacy row, rolls back, and re-applies.

## 2. API changes
- `GET /api/articles/:slug` (public): published full articles only, with related articles. Drafts, unknown and malformed slugs give 404. The payload has no internal fields.
- `GET /api/articles` and `/recent` now include `slug` so cards can link internally. Legacy cards (no slug) still open their source link.
- Admin `POST/PATCH /api/admin/articles` accept the new fields. A duplicate slug gives **409** with a clear message. A slugged article cannot be published without body, image alt text, SEO title and meta description (400). Existing authorization and CSRF rules are unchanged.
- `GET /api/sitemap.xml` (see section 6).
- `GET /api/site?path=/news/:slug` returns the page HTML: real 404 for unknown/draft, otherwise 200 with unique title, description, canonical, Open Graph (`og:type=article`), `BlogPosting` and `BreadcrumbList` JSON-LD, and the article text inside `#root` so crawlers see it without running JavaScript. `/news` itself is `noindex` until at least one full article is published, then switches to `index,follow` by itself (decided per request from the database; if the check fails it stays noindex).

## 3. Admin editor (`frontend/src/admin/pages/ArticlesAdminPage.tsx`, `ArticleFormParts.tsx`)
Title, auto-generated editable slug (follows the title until edited; server enforces uniqueness), excerpt with counter, category, content type, tags, featured image, alt text, Markdown editor with Write/Preview, SEO title and meta description with counters (amber over 60/160, red over the hard limit), a search-result preview, primary and secondary keywords, FAQ rows, source rows (with date checked), CTA, draft/published. Uses the existing dialog, inputs and auth; no new dependencies.

## 4. Article pages (`/news/:slug`)
`ArticlePage.tsx`: breadcrumb, category, published and updated dates, one H1, excerpt, image with alt text, Markdown body, FAQ (details/summary), sources with check dates, CTA, related articles. Loading, 404 and error states. `useDocumentHead` sets title, description, canonical and robots on client-side navigation, and `CmsContent` no longer overrides the head for `/news/*` (it would have marked articles noindex). Markdown is parsed to an AST and rendered as React elements (browser) or escaped HTML (server); raw HTML is never passed through and only `https:` links and site paths survive.

## 5. Seed data and script
`backend/src/db/seed-articles-data.ts` holds the eight articles; `seed-articles.ts` is the script. Images are existing company assets, with alt text that does not present them as Solvix projects (illustrations are labelled).

| # | Slug | Category | Image |
|---|---|---|---|
| 1 | rooftop-solar-india-installation-benefits-maintenance | solar | solar1.jpg |
| 2 | solar-plant-maintenance-guide | solar | solar2.jpg |
| 3 | solar-panel-installation-cost-india | solar | scene_solar.jpg (illustration) |
| 4 | pm-surya-ghar-yojana-eligibility-application-guide | schemes | solar1.jpg |
| 5 | solar-inverter-problems-maintenance-tips | solar | scene_solar.jpg (illustration) |
| 6 | rooftop-vs-ground-mounted-solar-systems | solar | solar2.jpg |
| 7 | solar-energy-solutions-commercial-industrial | solar | scene_hybrid.jpg (illustration) |
| 8 | solar-street-lights-commercial-applications | lighting | el_solarmast.jpg |

Behaviour: validates every article (zod plus stricter rules: SEO title at most 60, description at most 160, body at least 600 words, no HTML or H1, sources dated, 3 or more FAQs, unique slugs); inserts valid ones in one transaction as **drafts** with `ON CONFLICT DO NOTHING` on slug, so existing articles, including edited ones, are skipped and never updated; reports inserted, skipped and failed; exit code 1 if any failed. Credentials come only from `DATABASE_URL`; nothing is printed except slugs.

```
cd backend
npm run db:seed:articles -- --dry-run     # validate and report only; writes nothing
npm run db:seed:articles                  # inserts drafts (run only after approval)
```
Run `npm run db:migrate` first (migration 0013) in the target environment. Publishing is done in the admin (News, "Publish") after editorial review.

### Official-figure verification (read this before publishing)
Facts about PM Surya Ghar come from the **MNRE scheme guidelines PDF** (https://mnre.gov.in/static/uploads/2025/08/f20f6d61628866e66b612810b49abd78.pdf), read by the writing agent on 2026-12-19: approval date 29 Feb 2024, outlay Rs 75,021 crore, implementation to FY 2026-27, the 1 crore active-application limit on the national portal, subsidy structure (60% of benchmark cost for the first 2 kW, 40% for additional capacity up to 3 kW, none beyond 3 kW; on module DC capacity), residential grid-connected eligibility (not commercial, industrial, government or off-grid), domestic-content module requirement, and the application steps. `pmsuryaghar.gov.in` and PIB returned HTTP 403 to the agent, so **those were not read directly**. Deliberately omitted because they could not be confirmed on a page that was read: rupee subsidy amounts, free-units claims, loan interest rates, beneficiary counts, the Chhattisgarh state top-up, CSPDCL net-metering limits. Article 4 tells readers to confirm on the portal and with CSPDCL. **Please have someone re-check these against the live portal before publishing.** Four source links were seen in search results but not fetched (a PIB release, the CSPDCL solar portal, the ALMM page, an MNRE street-lighting page); no stated fact depends on them, but check they still load. Article 1 has one general sentence that panels are sold with long manufacturer performance warranties (no figure); remove it if you want zero warranty wording.

Company claims in the articles are limited to what the site already states (Bhilai base; solar EPC; solar service and maintenance incl. panel cleaning, inverter repair and replacement, generation-drop diagnosis, wiring/MC4/earthing checks, net-meter and DISCOM support, AMCs; LED and solar street lights and high masts with AMC). No prices, case studies, client names, certifications or vendor status.

## 6. Sitemap architecture and failure behaviour
Static pages live in one list (`STATIC_SITEMAP` in `backend/src/cms/sitemap.ts`); `frontend/public/sitemap-static.xml` is generated from it and a test keeps them identical (the old guard tests now read this file; `/privacy` and `/news` stay out of it).

Request path for `https://solvixgroup.in/sitemap.xml`:
1. Vercel rewrites to a **Vercel function** (`frontend/api/sitemap.js`).
2. It fetches `/api/sitemap.xml` from the Render API (8 s timeout) and validates the XML (XML declaration, `urlset` namespace, no `<script`, closes properly, at least 6 URLs).
3. The API builds the sitemap from the database: static pages plus, when at least one full article is published, `/news` and every published `/news/:slug` (lastmod from `updated_at`, de-duplicated; drafts excluded).

| Failure | Result |
|---|---|
| API returns 502/HTML/empty/garbage or times out | function serves its **last good copy from memory** (warm instance) |
| ...and the function instance is cold | function serves `sitemap-static.xml` (static pages only, from the CDN, always available) with a 60 s cache |
| ...and that also fails | **503, plain text, `Retry-After: 300`**. Never HTML, never an empty urlset |
| database error inside the API | API serves its own last good copy (`X-Sitemap-Source: stale`), or 503 plain text if it has none |

Successful responses carry `s-maxage=900, stale-while-revalidate=86400`, so crawlers are normally served from the edge cache even during API outages. Fallback copies are cached for only 60 s so recovery is quick. Honest limits: in the static-fallback case article URLs are temporarily missing (the sitemap is still valid and complete for static pages); a long API outage on a cold function would drop article URLs for that window. `X-Sitemap-Source` shows which layer answered.
**Must be verified on a Vercel preview deployment before production:** that `/sitemap.xml` reaches the function (filesystem/function matching takes precedence over the `/api/:path*` proxy rewrite), the response headers, and a simulated API failure.

## 7. Routing changes (`frontend/vercel.json`, `vite.config.ts`)
`/sitemap.xml` to the function; `/news` and `/news/:slug` now go through the API head renderer (like `/contact`), so `/news` is no longer a static head page (that static file would have overridden the dynamic indexing decision). Consequence: `/news` and article pages depend on the API being up (the Render 502 issue).

## 8. Indexing policy
`/news` stays noindex with no published full articles (verified by test). Publishing the first article turns on `index,follow` for `/news`, makes the article indexable, and adds both to the sitemap; unpublishing reverses all three. No flag to flip manually. Legacy card-style articles alone do not make `/news` indexable.

## 9. Tests and results
- Backend `tsc --noEmit`: clean.
- Backend `npm run test:no-db`: **39/39** (new `tests/news-articles.test.ts`, now included in the script): migration compatibility and rollback on a legacy row; Markdown XSS; seed validation; legacy cards; admin authorization (401); draft invisibility on API, head and sitemap; unknown and malformed slugs (404); duplicate slugs (409, create and edit); publish requirements; dynamic head, canonical, Open Graph, `BlogPosting` and `BreadcrumbList`; `/news` noindex/index switching; sitemap content, de-duplication and exclusion of drafts; sitemap stale/503 behaviour; Vercel function fallback layers; seed dry run, idempotency, no overwrite of edited articles, all drafts.
- Also run: `tests/articles.test.ts`, `admin.test.ts` pass. **`tests/seed.test.ts` fails on one assertion (`hero.slides`: "Watch our film" vs "Explore our energy journey")**. It fails the same way on the branch before this work, is not part of `test:no-db`, and is unrelated; left untouched.
- Frontend `tsc -b` clean; vitest **37/37** (Markdown safety, card links, admin helpers); `vite build` OK (no `dist/news`, `sitemap-static.xml` present).
- Browser check against a disposable in-memory database with the 8 articles published: `/news` shows 8 cards; article page has one H1, correct title/robots/canonical, no horizontal overflow at 1440 and 390 px; unknown slug shows "Article not found" with `noindex`; admin editor generates the slug, shows counters and renders the Markdown preview with raw HTML shown as text. I fixed the `/news` heading being hidden behind the fixed header on phones.

## 10. Deployment procedure (after your approval)
1. Merge #25, #26, then this PR (in order).
2. Run migration 0013 on production (`npm run db:migrate` in `backend`). It is additive and safe to run while the old code is live.
3. Deploy backend (Render) then frontend (Vercel). Check a Vercel preview first (section 6).
4. Dry run: `npm run db:seed:articles -- --dry-run`, then `npm run db:seed:articles`.
5. Editors review each draft in the admin and re-check the official figures; publish when ready.
6. After the first publish: confirm `/news/:slug` returns 200 with the right head, `/news` is `index,follow`, `/sitemap.xml` lists them; submit the sitemap in Search Console; request indexing for the new URLs.

## 11. Rollback
Unpublish articles in the admin (removes them from the site and sitemap at once). To revert code, redeploy the previous builds. To remove the columns, run the rollback SQL (this deletes article bodies and SEO fields; legacy rows are untouched). Reverting `vercel.json` restores the static `/sitemap.xml`... only if `public/sitemap.xml` is also restored (it was renamed to `sitemap-static.xml`).

## 12. Remaining issues
- Render intermittent 502s now also affect `/news` and article pages (no static fallback).
- Production CMS rows for home/contact/panel-designer still hold old descriptions (see PR #25).
- `seed.test.ts` hero-slide mismatch (pre-existing).
- Article 4 relies on the MNRE guidelines PDF; portal and PIB pages were unreachable to the agent.
- Admin "Sections"/CMS and home "Recent Updates" tabs are unchanged; articles with slugs appear there and link to their pages.
- (Resolved in this update) Header and footer now link to News & Insights.
- Articles are general education; no company-news items exist yet.

---

# Staging verification (2026-12-19)

## 13. What could and could not be done
| Requested | Status |
|---|---|
| Confirm the DB is isolated staging | **No staging database exists or was provided.** `backend/.env` points at a hosted Supabase pooler whose environment I cannot confirm, so it was **never used**: no migration, seed or query touched it. |
| Local PostgreSQL in Docker | Docker Desktop's engine did not start on this machine. |
| Used instead | A disposable **in-process PostgreSQL (PGlite)** running the real SQL migrations (0000 to 0013), the real seed code and the real API (`createApp`). It matches production's SQL dialect but is not the managed database, so connection pooling, permissions and the `drizzle-kit migrate` journal path are untested. |
| Vercel preview connected to staging | **Not done.** No Vercel CLI/credentials here, and `vercel.json` proxies `/api` to the production Render service, so a preview would call production, which does not have this code or migration 0013. Needs a staging Render service plus a preview-specific API origin (see section 16). |
| Preview not indexable | Not applicable until a preview exists; recommended: Vercel preview deployments send `X-Robots-Tag: noindex` by default, but confirm on the real preview. |

## 14. Seed results (PGlite staging, after applying 0013 to a database that already held a legacy card)
- Dry run: **8 would be inserted as drafts, 0 skipped, 0 failed validation.** Nothing written.
- Seed: **8 inserted as drafts**, 0 skipped, 0 failed.
- Second run after editing one article by hand: **0 inserted, 8 skipped**. The edited title survived, 9 rows total (8 + legacy card), 1 published (the legacy card, untouched), 0 seeded articles published.
- The real CLI (`npm run db:seed:articles -- --dry-run`) was not run because it needs a network Postgres; the same functions it calls were run, and the CLI argument handling is trivial (`--dry-run` or nothing; anything else prints usage).

## 15. Publication lifecycle (real API over the staging database)
| State | Article API | Article page | /news robots | Sitemap |
|---|---|---|---|---|
| All drafts | 404 | 404, `noindex,follow` | `noindex,follow` | 6 static URLs, no `/news` |
| One article published | 200 | 200, `index,follow` | `index,follow` | 8 URLs: static pages, `/news`, the article |
| Unpublished again | 404 | 404, `noindex,follow` | `noindex,follow` | back to 6 URLs |

Published page checked: unique title, self-canonical (`https://solvixgroup.in/news/<slug>`), `og:type=article` with title, url and image, JSON-LD `BlogPosting` and `BreadcrumbList`, one `<h1>`, about 1,250 words of article text in the server HTML (no JavaScript needed), the article listed on `/news` with a `/news/<slug>` link. Unknown slug and draft slug: genuine 404. **Bug found and fixed:** published articles linked to sibling articles that were still drafts (404 links). The server now renders links to unpublished articles as plain text (`unlinkMissingArticles`, with a test); they become links automatically as siblings are published.

## 16. Vercel preview: what is needed
1. A staging API (Render service with its own database; run `db:migrate` and `db:seed:articles` there).
2. A preview-only API origin: `vercel.json` has the Render URL hard-coded in rewrites, so the preview needs an environment-specific copy of those rewrites (or Vercel's preview-scoped rewrite via a separate project/`vercel.staging.json`).
3. Then re-run the checks in sections 15 and 17 against the preview URL, including the mobile checks and the admin editor over HTTPS.
Offer: give me the staging API URL (and a Vercel token or the preview URL) and I will run them.

## 17. Sitemap failure tests (Vercel function logic, automated in `tests/news-articles.test.ts`)
| Scenario | Result |
|---|---|
| Healthy API | 200, `application/xml`, `s-maxage=900, stale-while-revalidate=86400`, `X-Sitemap-Source: api` |
| API 502 / network error, warm instance | last good copy from memory (`function-memory`) |
| API timeout (hanging request) | aborted at the timeout, falls back (static file on a cold instance); no hang |
| API returns HTML, truncated XML, wrong root, empty `urlset` or an injected `<script>` | rejected by validation; fallback served |
| Cold start + API down | `sitemap-static.xml` (static pages only), `s-maxage=60` |
| Everything unavailable | **503, `text/plain`, `Retry-After: 300`**, no HTML, no empty sitemap |
| Database failure inside the API | API serves its own last good copy (`stale`) or 503 plain text |

Limits of the in-memory copy: Vercel function instances are created and recycled at any time, so memory is only a best-effort layer and a cold instance during an API outage serves the static, article-less sitemap (valid, but temporarily missing article URLs). The edge cache (`s-maxage` with `stale-while-revalidate`) is what normally protects crawlers. These automated tests run the function code with simulated `fetch`; they are **not** a test of the deployed Vercel behaviour (cache headers, routing precedence), which needs the preview.

## 18. Navigation
"News & Insights" (`/news`) was added to the header's More menu (so it appears in the mobile hamburger too) and to the footer's Company column, as real `<a href>` links. Saved CMS navigation/footer content that predates this is handled in code (`withNewsLink`), so the link appears even where the stored content does not list it, and is never duplicated. Checked at 1440, 768 and 390 px: link present in the menu and footer, no horizontal overflow, hamburger still opens and lists all items. The desktop layout and mobile menu are otherwise unchanged.

## 19. Government-scheme claims: independent re-check
A second, independent pass checked every scheme statement in the articles against the MNRE guidelines PDF (57 pages): approval date, outlay, implementation period, 1 crore application limit, residential-only eligibility, subsidy structure (60% of benchmark for the first 2 kW, 40% for the additional capacity up to 3 kW, none beyond), DC-capacity basis, domestic-content requirement, application steps, deemed feasibility up to 10 kW, 15-day processing, loan credit order. **Result: no contradictions found.** `pmsuryaghar.gov.in` and PIB returned 403 and the CSPDCL portal rendered no content, so those could not be consulted; anything depending on them (state top-up, CSPDCL rules) stays unstated. Wording changed after the check: the "checked" note now says it is based on the 2025 MNRE PDF and to confirm the current position on the portal; article 4 now warns that the scheme period (to FY 2026-27) ends in a few months and may be extended or closed; "states may add their own subsidy, integrated with the national portal" became "states may supplement the central assistance, subject to the scheme guidelines" (the portal-integration part was not in the source).
Official rupee figures exist in the PDF (benchmark cost, central assistance per kW, caps, effective 13 Feb 2024) but are **deliberately not in the articles** because the benchmark can be revised; adding them is an owner decision.

## 20. The unrelated `seed.test.ts` failure: root cause (not fixed here)
`tests/seed.test.ts` first asserts that every `CONTENT_BLOCKS` entry in `backend/src/db/seed-data.ts` equals `contentDefaults` in `backend/src/cms/defaults.ts`. The hero's secondary button reads **"Watch our film"** in `seed-data.ts` but **"Explore our energy journey"** in `defaults.ts`. The default was changed in the UI commits of 5 and 8 December ("Update ui" `9ba970b`, "Improve design ui" `94e0fce`) and the seed snapshot was never updated. The test is not part of `npm run test:no-db`, so CI-style runs did not notice. Fix (separate PR): update the label in `seed-data.ts` to match `defaults.ts`, or confirm which wording is intended. Production is unaffected because the seed only inserts missing rows.

## 21. Production deployment and rollback (unchanged, with additions)
See sections 10 and 11. Additions: seed only after the migration; publish all eight together, or accept that sibling links appear gradually; verify on a real preview/staging before production.

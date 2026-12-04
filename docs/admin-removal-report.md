# Code-only admin removal report

Date: 2026-12-03. Scope: remove the operations application, not its database.

## Outcome and recovery

- Recovery tag: `backup/pre-admin-removal` at `5ca8705`.
- Working branch: `chore/remove-admin`.
- `5589e3d`: original audit, written before deleting code.
- `3233344`: checkpoint of all 16 pre-existing calculator/CMS/panel files.
- `40925ee`: frontend and legacy editor removal.
- `47894fc`: backend separation/removal and public regression coverage.
- Subsequent cleanup/verification changes are committed separately on the same branch.

The audit's original migration/data-removal suggestions were cancelled by the
user's later code-only instruction. **No migration/SQL cleanup file was created,
no database commands were executed, and no real or disposable database was
started or queried.** All schema declarations, seed files, migration SQL and
metadata were left unchanged. The configured `.env` files were not edited and no
secret values were inspected or printed.

## What was removed

### Frontend

- `/admin/*`, its lazy page, inline login/session/logout, role redirects,
  Overview, Request inbox, Content library, News cache, Calculator activity,
  Panel designs and Team & access.
- All nine `frontend/src/components/admin/` modules, operations sidebar and
  navigation data, API client/types/CSRF state and formatting helpers.
- The sidebar/mobile hook and table primitive used only by operations screens,
  sidebar theme variables and obsolete loading-workspace copy.
- Operations-specific public-content guard branches; public content refresh and
  SEO now simply handle every remaining route.
- Legacy `admin/index.html` and `admin/defaults.js`, including their Firebase
  editing/auth/rules-generation/demo-storage code.

The public header/footer had no active operations links to remove. All public
images/logos/videos were shared and were retained.

### Backend

- Entire `backend/src/admin/` implementation: routes/controllers, authentication,
  role and CSRF middleware, inbox reads/status writes, content/history/publishing
  writes, media editing, resource/team management, audit writes, validators,
  environment synchronization and account provisioning CLI.
- Admin registration and special large-body bypass in the application, startup
  synchronization and its environment-validation requirements.
- CMS image upload/conversion/delete/reference-library code and generated media
  inventory. Existing public image delivery remains read-only.
- Panel management input schema; public template-data validation remains.

There were no independent scheduled admin jobs. Public news seeding is an
existing manually invoked script and was not changed or run.

### Tests/scripts/config

- Admin-only backend and browser tests; mixed CMS/panel tests were replaced with
  public-only validation/API/template tests, not discarded wholesale.
- Admin fixtures/imports in disposable test helpers; public database-backed
  account/seed tests and their helper remain available but were not executed.
- Editor inventory/generator scripts `audit-cms.mjs`, `cms-field-map.mjs` and
  `media-manifest.mjs`.
- `admin:create` package script and admin-only `.env.example` entries. Real
  environment files and dependency versions/lockfiles remain unchanged.

General dependency pruning and unrelated UI refactors were not performed under
the user's reduced code-only scope. Historical docs remain explicitly marked
superseded; the README now documents the current public application.

## What was preserved and why

| Public feature | Preserved implementation/data |
| --- | --- |
| Public page copy/SEO/bootstrap | `/api/cms`, `/api/site`, `/api/site-assets/*`, catalog/defaults, published `cms_blocks`; original fallback behavior unchanged |
| Existing uploaded images | `/api/media/:id/{image,thumbnail}.webp`, read-only `cms_media` bytes, digest/cache headers |
| Recent Updates | `/api/news`, same active/topic/sort/limit/URL validation against `news_items`, existing browser/feed fallback |
| Public panel templates | `/api/panel-jobs`, same published-only/compatible-data filter, ordering, 100-row limit and public fields from `panel_jobs` |
| Contact/service/investor forms | Existing public POST routes, validation, persistence, receipts, rate limiting, errors and WhatsApp follow-up |
| Customer registration/login/profile | Existing account routes, JWT/session/CSRF/origin protection and customer tables |
| Customer credentials | Identical password helper moved from `admin/password.ts` to `account/password.ts`, preserving existing hashes |
| Trial credits/calculations | Existing account submission and transaction logic, `credit_submissions`, shared formulas and the checkpointed internal/configuration work |
| Saved visitor designs | `usePanelJobs` and existing browser localStorage; no clearing or format conversion |
| Public standalone advanced designer | Existing `/panel-designer` page, its calculations/drawing/quotation flow and separate legacy customer designer |

The public projections formerly mixed into AdminStore now live in
`backend/src/cms/store.ts` as `PublicContentStore`. Its only methods are public
published reads and media reads—no management/auth/write methods. Public content
was **not** replaced with defaults, so previously published edits keep working.

The existing published-template contract includes fabrication/cost/profit/GST
inputs. This task did not silently change that contract or private/public panel
rules; proposed changes in the historical calculator audit remain future work.

Two checkpoint-related TypeScript errors were fixed without changing formulas:
the public unit selector is typed to its actual bundled choices, and an unused
tool-store import was removed. Browser verification also exposed a pre-existing
320px tools-header overflow; adding flex wrapping fixes it. The subscription
test's obsolete `/login` pricing-link expectation was updated to the existing
`/panel-designer` destination; production pricing/navigation logic was unchanged.

## Retired data and unchanged declarations

**Nothing below was deleted, migrated, invalidated or revoked.** These are
orphaned from the running application's operations features, not empty tables:

| Table | Retained, now-unused runtime data/declaration |
| --- | --- |
| `admin_users` | Staff credentials/roles; `adminUsers` declaration |
| `admin_sessions` | Staff sessions/CSRF/expiry; `adminSessions` declaration; cookies no longer authorize any route |
| `admin_audit_events` | Operations change history; `adminAuditEvents` declaration |
| `cms_revisions` | Content rollback history; `cmsRevisions` declaration |
| `calculator_runs` | Manually maintained/seeded snapshots; `calculatorRuns` and `calculatorKind` declarations |

All declarations remain verbatim in `backend/src/db/schema.ts`, rather than
introducing an incompatible schema or deleting their tables. No executable admin
repository was kept as a stub; none is required for startup. Retained seed
scripts/tests may still reference revisions and example snapshots—those files
were explicitly out of database-change scope and are not automatically run.

Unpublished/draft content, inactive news, unpublished panel templates and stored
editor metadata are also retained. Public readers continue to ignore unpublished
or inactive records according to existing rules. `cms_blocks`, `cms_media`,
`news_items`, `panel_jobs`, all three request tables, customer accounts/sessions
and `credit_submissions` are **not orphaned tables**: public functionality uses
them. No production row counts or contents were inspected.

## Verification

- Frontend `npm run build`: passes TypeScript and Vite production build.
- Backend `npm run build` and `npm run typecheck`: pass.
- Frontend `npm run lint`: exits successfully with **no unused-import warnings**.
  There are 15 pre-existing public React/compiler/Fast Refresh advisories and
  Vite's existing large-chunk warning; unrelated public-code cleanup was not done.
- Backend `npm run test:no-db`: **18 tests passed**, including all three public
  form endpoints with injected stores, failure/rate-limit/validation cases,
  content/SEO/media validation, read-only publication filters, panel calculation,
  password hashing, busy-port startup, **70 captured legacy tool outputs** and
  retired-route checks across GET/POST/PUT/PATCH/DELETE. Query/connect spies verify
  zero pool access during public-read/retired-route API tests. Query predicates
  are compiled/captured in memory only; no SQL is sent anywhere.
- Existing pure JWT signature/fixed-expiry test: **1 passed**, run by name filter
  without the database-backed profile case.
- Mocked Playwright: public routes, contact page, all form submissions/retries,
  customer login/registration/tool tabs/credits, panel-template loading/local
  saving/unsaved-change protection, desktop/mobile and header/footer local links.
  The advanced panel page's inputs/quotation text are exercised as well.
- HTTP 404s verified locally for `/admin`, nested/encoded retired frontend URLs,
  and old backend API route families; no login redirect and no crash. Vite
  dev/preview includes a pre-SPA-fallback 404 handler. Vercel rewrites retired
  URLs to `/api/site`'s existing 404 path before its catch-all.
- `git diff 3233344 -- backend/src/db backend/drizzle backend/drizzle.config.ts compose.yaml`
  is empty; database source artifacts are unchanged after the checkpoint.
- No `npm test` full-suite run: customer/seed integration tests execute disposable
  database migrations/writes, which the user prohibited. No live submissions,
  health/database probes or production deployment tests were performed.

Browser checks used a separately started production preview on loopback port
5186, with API mocks and its fallback proxy forced to unused loopback port 1.
No developer-owned server was stopped or used to reach a real API/database.

## Remaining keyword hits, explained

The case-insensitive sweep covers project text (including SQL/history), excludes
Git internals, generated builds, installed dependencies and secret `.env` files.
There are no active editor screens, admin imports or admin API registrations.
Every remaining matching file belongs to the following explicit categories:

| Files | Reason for remaining matches |
| --- | --- |
| `backend/src/db/schema.ts` | Explicitly protected unchanged table names, exported declarations and historical comments |
| `backend/src/db/seed.ts` | Explicitly protected unchanged seed output saying Content library; not run automatically |
| `backend/drizzle/0000_quick_wonder_man.sql`, `0001_foamy_mister_sinister.sql`, `0005_content_publishing_media.sql` | Protected immutable table/index/FK names and historical publication comment |
| `backend/drizzle/meta/0000_snapshot.json` through `0005_snapshot.json` | Protected schema-history names, not executable routes |
| `frontend/vite.config.ts`, `frontend/vercel.json`, `robots.txt` | Retired-path 404 handling and existing crawler disallow, not an admin interface |
| `backend/tests/public-api.test.ts`, `frontend/scripts/test-public-routes.py` | Negative regressions asserting removed screens/API paths return 404 and no admin links remain |
| `frontend/src/pages/ToolsPage.tsx`, `PanelDesignerPage.tsx` | Public engineering workspace labels/comments, unrelated to the retired staff workspace |
| `frontend/src/data/pricing.ts`, `frontend/package-lock.json` | Planned public Team workspaces feature copy; dependency package `workspaces` metadata |
| `frontend/src/components/sections/PanelDesignerSection.tsx`, `backend/src/panels/router.ts`, `backend/src/tools/config-text.ts` | Public published panel-template region, loading/error copy and matching original labels |
| `backend/src/cms/defaults.ts` | Same public tool/pricing/template words; no retired loading-workspace key remains |
| `frontend/scripts/test-subscription.py`, `test-panel-jobs.py` | Tests of public engineering workspace and published panel templates |
| `panel-designer/index.html` | Separate legacy customer designer's Firebase auth/storage branches; not the removed Firebase content editor; left unchanged |
| `docs/cms-audit.md`, `cms-report.md`, `cms-usage.md`, `cms-field-map.json` | Historical/editor/source inventories. Markdown files prominently marked superseded; JSON is the corresponding historical field map |
| `docs/calculator-panel-audit.md`, `scripts/audit-calculators.mjs` | Preserved pre-removal engineering audit/generator discussing historical snapshots and future internal work; no production editor code |
| `README.md`, `docs/admin-removal-audit.md`, this report | Current removal/recovery explanation, original inventory, orphan-data and verification record |

## Manual cleanup / deployment cautions

- No pending migration, SQL approval, schema change or database cleanup action.
- Optional manual removal from private environment/host secret settings:
  `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `ADMIN_ROLE`. Code no longer reads
  them. No real environment or secret was changed.
- Do not remove `CUSTOMER_JWT_SECRET`, database/API/CORS/proxy configuration,
  customer trial settings or public media assets.
- Local editor deletion does not remove already-hosted Firebase editor copies or
  revoke external Firebase access/rules. Review those separately; no remote
  Firebase or database action was taken here. Do not delete the separate public
  legacy designer's configuration by mistake.
- Redeploy both applications and the Vercel rewrite configuration. HTTP behavior
  on the actual host was not tested; other SPA hosts need equivalent retired-path
  404 handling. Old deployed assets remain a deployment/operator concern.
- No product decision blocks the code removal. Retired data disposition and
  future template/privacy/internal-tool changes remain separate future decisions.

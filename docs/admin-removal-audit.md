# Admin removal audit

Date: 2026-12-03. Status: **code-only removal approved; implementation in progress**.

## Superseding scope (user update)

The user resolved the existing-work decision and explicitly prohibited all database changes. Checkpoint commit `3233344` preserves all 16 pre-existing files. The original classifications below are historical audit findings, **not authorization to alter database artifacts**.

- Do not create a migration or SQL cleanup file; do not edit schema, seed files, existing migrations or migration metadata; do not run database commands.
- Keep public published content/media, news and templates reading the same tables through read-only public repositories, separate from removed operations code. Keep shared calculator/panel/internal work.
- Leave all tables/data intact, including retired accounts, sessions, audit events, revisions and snapshots. Report orphaned data instead of deleting it.
- Run only no-database tests and mocked browser checks during this task. Retain public database-backed regression tests for later execution, but do not execute them under this restriction.
- The earlier pending-migration proposal and public-content fallback transition are cancelled. Existing schema declarations remain unchanged, including unused declarations for retired tables.

This is a source audit of tracked and visible untracked project files, not an inspection of production data. Classifications describe the proposed removal, not changes already made. No application files have been deleted or modified by this task. No database commands, migrations, seeders, or application startup have been run.

## Recovery and existing work

- Original branch: `fix/backend-issue`.
- Recovery tag: `backup/pre-admin-removal`, at `5ca8705b709ff35e4b8eedef9ee6cf3010c81896`.
- Working branch: `chore/remove-admin`, created before writing this audit.
- The tag covers the committed baseline, **not the existing dirty working tree**.
- Existing modified/untracked source files were additionally copied, with a binary tracked diff, to `C:\Users\viplav\AppData\Local\Temp\opencode\solvix-pre-admin-removal-20261203-224656`. This local backup is outside Git and contains no `.env` files. Keep it until the work is accepted.
- `backend/.env` and `frontend/.env` exist. Their contents were not read and they must remain untouched.

## Summary and decision gate

The React operations interface and legacy editor are removable. Public functionality is currently mixed into `AdminStore`: published content, images, news, and panel templates must be separated before that store can disappear. The public customer account system is separate, but imports the password helper from the admin directory.

### UNSURE — pre-existing calculator/CMS refactor

The following files were already modified or untracked when this task started:

| Existing state | Files | Public dependency / conflict |
| --- | --- | --- |
| Modified | `backend/src/cms/catalog.ts`, `backend/src/cms/defaults.ts` | Public copy, validation and shared tool defaults; incoming work registers tool settings in the content registry. |
| Modified | `backend/src/cms/router.ts`, `backend/src/cms/site.ts` | Public JSON/bootstrap and SEO; incoming work excludes private panel settings from public responses. |
| Modified | `backend/src/tools/calculators.ts`, `backend/src/tools/panelDesigner.ts` | Public solar/wind/battery/basic-panel mathematics; these now import new configuration modules. |
| Modified | `backend/tests/fixtures/calculator-baseline.json`, `scripts/capture-calculator-baseline.mjs` | Public tool output regression baseline, including advanced panels. |
| Untracked | `backend/src/tools/config-text.ts`, `backend/src/tools/config.ts`, `backend/src/tools/engine.ts`, `backend/src/tools/panelAdvanced.ts` | New shared tool copy/configuration/engineering logic. Cannot delete as editor-only without breaking the current work. |
| Untracked | `backend/src/tools/store.ts` | New reads of published calculator configuration and private panel settings from `cms_blocks`; intersects the proposed removal of content storage. |
| Untracked | `backend/tests/tool-config.test.ts` | New public formula/configuration regression coverage. |
| Untracked | `scripts/extract-tool-templates.mjs`, `scripts/wire-tool-maths.mjs` | One-time source transformation scripts for the same refactor. |

**Decision requested:** may the removal be layered on top of this in-progress work, preserving its public calculation logic and regression tests while removing its editing/database-configuration coupling? Recommended: yes. These changes will not be reset, discarded, or silently included in a removal commit. If they belong to another active task, finish/checkpoint that task first and then resume removal.

No other source-level ambiguity currently requires a product decision. Database contents and deployment state are unverified; see operational cautions below.

## Frontend inventory

| Class | Item | Disposition / public dependency |
| --- | --- | --- |
| REMOVE | `frontend/src/App.tsx`: lazy `AdminPage`, `/admin/*`, loading-workspace copy | Remove only operations routing, not `/login` (customer login). |
| REMOVE | `frontend/src/pages/AdminPage.tsx` | Includes LoginPanel, email/password form, session guard, expiration event listener, query-cache management, logout, title, workspace layout, role redirects and footer. |
| REMOVE | `/admin`, `/admin/requests`, `/admin/content`, `/admin/news`, `/admin/calculator`, `/admin/panels`, `/admin/team`, nested unknown-route redirect | Overview, Request inbox, Content library, News cache, Calculator activity, Panel designs, Team & access; login is inline, logout is an action rather than a separate page. |
| REMOVE | `frontend/src/components/admin/AddAdminDialog.tsx` | Team creation modal/form. |
| REMOVE | `frontend/src/components/admin/ContentFields.tsx`, `ContentPanel.tsx`, `MediaLibrary.tsx` | Schema editor, draft/publish, comparison/history/restore/trash, image upload/replacement/selection dialogs. |
| REMOVE | `frontend/src/components/admin/OverviewPanel.tsx`, `RequestInbox.tsx` | Dashboard, filters, request detail/status forms, CSV export and inbox tables. |
| REMOVE | `frontend/src/components/admin/ResourceEditor.tsx`, `ResourcePanel.tsx`, `shared.tsx` | News/calculator/panel editor forms, inventories, team listing and operations-only presentation helpers. |
| REMOVE | `frontend/src/components/app-sidebar.tsx`, `frontend/src/data/adminNavigation.ts` | Operations navigation and user/sign-out controls. |
| REMOVE | `frontend/src/lib/admin-api.ts`, `admin-format.ts` | Operations HTTP client, in-memory CSRF/session state, request/resource/user/media types, status/date/activity formatting. No separate admin store/context/hook files were found; relevant state is in this client and the components. |
| REMOVE | `frontend/src/components/ui/sidebar.tsx`, `frontend/src/hooks/use-mobile.ts` | Sidebar and its mobile hook are only connected to the operations layout. |
| REMOVE | `frontend/src/components/ui/table.tsx` | Current imports are in operations inbox/resource tables. Recheck imports at deletion time. |
| REMOVE | Sidebar-only theme mappings and light/dark variables in `frontend/src/index.css` | No remaining public sidebar consumer identified. Preserve all public design tokens. |
| REMOVE | Icons imported exclusively inside deleted operations components | Inline lucide imports, not separate image assets. Do not remove the shared icon package. |
| KEEP | All `frontend/public/assets/**` | Public images, logos, videos, company profile and optimized media; operations logos reuse these, so they are not admin-only assets. |
| KEEP | `/`, `/contact`, `/login`, `/account`, `/subscription`, `/tools`, `/panel-designer`, `*`; corresponding non-admin pages | Public homepage/contact, customer auth/profile/plans, engineering tools and not-found page. |
| KEEP | `components/account/**`, `hooks/useAccount.ts`, `useToolSubmission.ts`, `lib/access.ts`, `lib/api.ts` | Public authentication, credit submission and tool access. |
| KEEP | Calculator/panel components, `hooks/usePanelJobs.ts`, `lib/calculators.ts`, `lib/panelDesigner.ts`, `lib/panelJobs.ts` | Public math, default panel inputs, template types and browser-local saved jobs. Template listing must not be confused with the removed management screen. |
| KEEP | Shared button/dialog/input/label/select/sheet/spinner/badge/etc. primitives, form controls and date picker | Public forms, account dialogs, tool controls and navigation use them. Check reachability after deleting the operations roots; remove only newly orphaned files. |
| KEEP | `components/common/CmsContent.tsx`, `CmsImage.tsx`, `lib/cms.ts`, `lib/media.ts` public behavior | Public text/image bindings throughout the site. Remove remote editing/bootstrap/refresh coupling using bundled defaults rather than deleting their visible output. Editor-only exports/descriptors can then be pruned. |
| KEEP | `components/layout/**`, `components/sections/**`, public `data/**` and other public hooks | Website navigation/footer, forms, news, copy, animations and engineering pages. No direct operations link was identified in the public header/footer. Recheck all hrefs/redirects before completion. |

## Backend inventory

| Class | Item | Disposition / public dependency |
| --- | --- | --- |
| REMOVE | `backend/src/admin/router.ts` | All operations controllers, auth/session middleware, role checks, CSRF/origin checks for this interface and login rate limiter. Preserve equivalent customer protections in account router. |
| REMOVE | `/api/admin/login`, `/session`, `/logout`, `/users`, `/overview`, `/requests`, `/requests/:kind/:id` | Paths after the first are relative to `/api/admin`. Includes status changes, filtered inbox reads and user creation. |
| REMOVE | `/api/admin/content`, `/content/:key`, `/content/:key/revisions`, `/content/:key/:action` | Content read/write, draft, publish/unpublish/restore/delete controllers. |
| REMOVE | `/api/admin/resources/:kind`, `/resources/:kind/:id` | Team/news/calculator/panel management; GET/POST/PATCH as registered. |
| REMOVE | `/api/admin/media`, `/media/:id`, `/media/:id/usage` | Media inventory, upload/replace/delete and reference checks. |
| REMOVE | `backend/src/admin/bootstrap.ts`, `config.ts`, `create-user.ts`, `resource-validation.ts`, `types.ts` | Startup synchronization, credential validation/provisioning CLI, operations resource validators and types. Public contracts must first leave `AdminStore`. |
| REMOVE | Operations methods in `backend/src/admin/store.ts`, then the file/directory | Auth, overview SQL, inbox filtering/status writes, content revision/publication writes, resource/team inventories, mutation/version checks and audit writes. |
| KEEP | `backend/src/admin/password.ts` functionality, moved outside admin | `backend/src/account/store.ts` imports hash/verify for real customer registration/login/profile changes. Update production and test imports before removing the old path. |
| KEEP | `publishedContent`, `publishedNews`, `publishedPanels` behavior currently in the admin store | Public content, Recent Updates and template loading. Separate public repositories or use original bundled content where authorized; do not delete public endpoints along with the router. |
| REMOVE | Admin router/store imports, app factory admin parameter and body-parser bypass in `backend/src/app.ts`; bootstrap in `server.ts`; admin config intersection in `env.ts` | Preserve public router registration and injectable public test stores; normal 32KB request limit remains. |
| REMOVE | CMS media upload processing, revisions/reference inventory and `createAdminMediaRouter` in `backend/src/cms/media.ts` | Keep public delivery separately if any served image still relies on stored bytes. |
| REMOVE | Editor media inventory `backend/src/cms/bundled-media.ts` and its generator `scripts/media-manifest.mjs` | Files list public assets for editor selection; actual public assets remain. |
| KEEP | `backend/src/cms/router.ts`, `site.ts`, public media read route as needed | `/api/cms`, `/api/site`, `/api/site-assets/*`, `/api/media/:id/...` currently serve public bootstrap, SEO/HTML and images. Preserve contracts while removing editing storage dependencies. |
| KEEP | Public parts of `backend/src/cms/catalog.ts`, `defaults.ts` | Shared original copy, fallback resolution, URL/content validation and SEO. Remove editor-only field/group descriptors when unreachable; dirty changes are subject to the decision gate. |
| KEEP | `backend/src/forms/{router,store,validation}.ts` | Public `POST /api/service-requests`, `/api/investor-requests`, `/api/enquiries`; persistence, receipts, validation and rate limiting. Remove no public submission endpoint. |
| KEEP | `backend/src/account/{router,session,store,validation}.ts` | Customer register/login/session/profile/logout and charged calculator submission. |
| KEEP | `backend/src/panels/{router,validation}.ts` public portions | Public template endpoint, validation and compatible input projection. Admin mutation-only fields/schema can be pruned separately. |
| KEEP | `backend/src/tools/**` shared public mathematics and bundled assumptions | Public frontend re-exports and backend customer calculations depend on them; new work is subject to the decision gate. |
| KEEP | `backend/src/db/index.ts`, general middleware and health endpoint | Public forms/accounts require PostgreSQL; helmet, CORS, logging, validation and rate limiting are not admin-only. |

No independent cron/scheduled-job, controller, repository, model, middleware, Firebase Functions or security-rules directories were found. These concerns are embedded in the files above. The news seeder is a manual import, despite historical comments referring to a schedule.

## Database and seeds

| Class | Tables / files | Disposition / public dependency |
| --- | --- | --- |
| REMOVE | `admin_sessions`, `admin_audit_events`, `admin_users` | Operations-only sessions, change log and roles/accounts; drop sessions before users. No customer account dependency. |
| REMOVE | `cms_revisions` | Editor rollback history only after removing media editor reference checks. |
| REMOVE | `calculator_runs`, `calculator_kind` enum | Manually maintained/seeded operations snapshots. Real customer submissions are in `credit_submissions`, not this table. |
| KEEP | `service_requests`, `investor_requests`, `contact_enquiries`, `service_kind`, `request_status` | Public form inserts/defaults and receipts; removal of the inbox does not authorize removal of customer leads or their status columns. |
| KEEP | `customer_accounts`, `customer_sessions`, `credit_submissions` | Public authentication/profile, credit balance, expiry, idempotency and private calculation records. |
| KEEP | `news_items` | Public `/api/news` and Recent Updates use active curated rows; remove management writes, not public read behavior/data. |
| KEEP | `panel_jobs` | Public template choices read explicitly published rows. Browser-local visitor jobs are separate. Remove management writes, not public templates/data. |
| KEEP | `cms_blocks`, `cms_media` until public dependencies are detached | Public content/bootstrap/SEO, uploaded images and new configuration readers use them. Copy should switch to original bundled fallback as requested. Do not include shared tables in a drop script until all consumers are detached and uploaded-image fallback is safe. No assertion is made that production has no unique content/images. |
| REMOVE | `seedContent` revision/editor seeding and `seedCalculators` in `backend/src/db/seed.ts`; `CALCULATOR_EXAMPLES` in `seed-data.ts` if no remaining tests need it | Editor/history and demo activity are not public calculations. Preserve original content data used for public defaults. |
| KEEP | `seedNews`, `NEWS_TOPICS`, feed validation in `backend/src/db/seed.ts` if public news storage remains | Populates public Recent Updates; no schedule is registered. Split the CLI/tests from removed seed targets. |
| KEEP | Public fallback snapshots in `backend/src/db/seed-data.ts` while referenced by defaults/tests | Public original hero/business/contact and other bundled data; do not delete the entire file just because it is named seed-data. |
| KEEP | `backend/drizzle/0000_quick_wonder_man.sql` | Historical mixed initial migration creates public form/news/panel tables as well as removable tables. Do not rewrite already-applied migration history. |
| KEEP | `0001_foamy_mister_sinister.sql`, `0002_publish_panel_jobs.sql` | Historical operations-session/audit migration and public panel publication migration. Keep ordered history; remove retired tables with a separate approval-gated SQL file. |
| KEEP | `0003_acoustic_chronomancer.sql`, `0004_customer_password_login.sql` | Public customer/credit tables and password login migration. |
| KEEP | `0005_content_publishing_media.sql`, `backend/drizzle/meta/{0000..0005}_snapshot.json`, `meta/_journal.json` | Existing migration chain/checkpoints, including public content/media schema. Historical admin names are expected residual hits, not executable routes. |

**Pending migration:** not written yet because implementation is paused at the audit decision gate. Proposed file: `backend/pending-migrations/remove-retired-workspace-tables.sql`, intentionally outside Drizzle's auto-applied directory and journal. It will list explicit drops without CASCADE, be marked approval-required, and will not be executed. Keeping it outside `backend/drizzle/` also prevents `tests/database.ts` (which executes every SQL file in that directory) from applying it accidentally. Exact table set depends on the final public data detachment. Existing migration history will remain as a documented exception to keyword removal.

## Legacy Firebase

| Class | Item | Disposition / public dependency |
| --- | --- | --- |
| REMOVE | `admin/index.html`, `admin/defaults.js` | Separate legacy Firebase Auth/Firestore editor, browser demo storage, email allowlist, CDN imports, reset/login/logout, editing UI and generated Firestore rules text. No React public import. |
| REMOVE | References to `SVX_FIREBASE`, `SVX_ADMINS`, `SVX_ADMIN_DEFAULTS`, `svx_demo_admin` in the editor | No separate tracked `svx-config.js`, Firebase rules/config/functions files or Firebase npm dependency was found. Do not delete external projects/data. |
| KEEP | `panel-designer/index.html` Firebase branches | This is a different legacy **customer-facing** standalone designer, with its own customer auth and plan/storage flows, not the content editor. Removing its Firebase auth would change public functionality. Not imported by the React deployment; retained under the user's public-code exception. |

Any deployed legacy editor hosting, Firestore write permissions, Firebase Auth users or external credentials require operator review later. Local source removal will not revoke remote access. No Firebase project was accessed.

## Configuration, dependencies, scripts and documentation

| Class | Item | Disposition / public dependency |
| --- | --- | --- |
| REMOVE | `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` in `backend/.env.example` and setup docs; `ADMIN_ROLE` CLI/docs | Remove validation/consumption too. List these names for manual removal from real environment/host secrets; do not inspect/delete their values. |
| KEEP | Every real `.env` file and secret | Explicit safety constraint; no values included in this audit. |
| KEEP | `DATABASE_URL`, `NODE_ENV`, `PORT`, `TRUST_PROXY_HOPS`, `CORS_ORIGINS`, `WHATSAPP_NUMBER`, `TRIAL_DAYS`, `CUSTOMER_JWT_SECRET`, `VITE_API_BASE_URL` | Public database/API, trusted proxy/security, form handoff, customer trial/JWT and same-origin development API proxy. |
| REMOVE | `backend/package.json` script `admin:create` | Admin account provisioning CLI. No separate frontend admin build/start script exists. |
| REMOVE | Backend runtime dependency `sharp` once editor upload/conversion code is gone | Public delivery reads already-stored bytes, not image processing. Frontend's separate `sharp` dev dependency remains for `scripts/optimize-photos.mjs`. Update lockfiles. |
| KEEP | `@tanstack/react-query`, lucide, sonner, radix, Zod, date-fns, react-day-picker and shared React/animation packages | Customer account/tool/news queries, public icons/toasts/dialogs and public request date pickers use them. No Firebase npm package to uninstall. |
| REMOVE | Newly orphaned UI/form helpers and dependencies, only after reachability checks | `react-hook-form` currently appears in the generic `ui/form.tsx`; do not label every existing unused package admin-only. Post-removal lint/typecheck/dead-code analysis must establish candidates (`@hookform/resolvers`, `cn`, etc.) before pruning. |
| KEEP | Backend Express/CORS/helmet/rate-limit/Drizzle/pg/jose/Zod, TypeScript/build/test tools | Public API/customer security, PostgreSQL and regression tests use them. `typescript-ast` is used by source audit/extraction scripts; reconsider only if all consumers are removed. |
| KEEP | `frontend/vite.config.ts` `/api` proxy, general CORS, `compose.yaml`, Drizzle config | Public requests/auth/deployment depend on these; no dedicated operations CORS/proxy rule found. |
| KEEP | Public page and API rewrites in `frontend/vercel.json` | Public HTML is rendered by `/api/site`; preserve this deployment contract. Add a genuine 404 strategy for retired `/admin` URLs before the catch-all SPA rewrite, not a redirect to login. |
| REMOVE | `robots.txt` retired `/admin/` directive | No longer a live operations area; not a route guard. |
| REMOVE | `scripts/audit-cms.mjs`, `cms-field-map.mjs`, `media-manifest.mjs`; `docs/cms-audit.md`, `cms-field-map.json`, `cms-report.md`, `cms-usage.md` | Historical editor inventory/rollout/generation and usage instructions. Retain necessary public deployment information in README/audit rather than stale editor instructions. |
| KEEP | `scripts/audit-calculators.mjs`, `capture-calculator-baseline.mjs`, `docs/calculator-panel-audit.md` public mathematics/baseline information | Public engineering regression context; remove obsolete editor configuration guidance without losing public formula findings. Incoming edits remain subject to decision gate. |
| REMOVE | README operations workspace/provisioning/management/editor sections and obsolete schema/seed instructions | Rewrite mixed public deployment/news/template/password guidance accurately rather than deleting public setup instructions. |
| KEEP | This audit and later removal verification report | Required recovery, database approval and residual-hit documentation; admin keywords will intentionally remain here. |

No `.github` CI/CD workflow files or additional checked-in CI pipelines were found. Deployment build scripts build both applications and are public-site requirements, not operations-only steps.

## Tests and fixtures

| Class | Item | Disposition / public dependency |
| --- | --- | --- |
| REMOVE | `backend/tests/admin.test.ts`, `admin-bootstrap.test.ts`, `frontend/scripts/test-admin.py` | Exclusively operations auth/permissions/dashboard/inbox/editor tests. |
| REMOVE | Operations portions of `backend/tests/cms.test.ts`, `panels.test.ts`, `seed.test.ts`, `frontend/scripts/test-cms.py`, `test-panel-jobs.py` | These mix editor management with public bootstrap/image/template/news behavior; preserve/rewrite public assertions and fixtures instead of deleting all coverage. |
| KEEP | `backend/tests/database.ts`, `browser-server.ts` | Disposable PostgreSQL and public browser API tests depend on them; remove admin fixtures/store injection, update password imports and preserve public fixtures as needed. |
| KEEP | `backend/tests/account.test.ts`, `account-profile.test.ts`, `forms.test.ts`, `server-startup.test.ts` | Customer auth/profile, form persistence and startup safety. Remove admin env setup/import remnants and adapt app signatures/startup expectations. |
| KEEP | `backend/tests/tool-config.test.ts`, `fixtures/calculator-baseline.json` | Public mathematics regression coverage in existing work; decision gate applies. |
| KEEP | Public browser scripts `test-account.py`, `test-contact-page.py`, `test-footer-motion.py`, `test-forms.py`, `test-founder-motion.py`, `test-hero-layout.py`, `test-pricing-motion.py`, `test-production-api.py`, `test-subscription.py` | Customer/profile/forms, responsive layouts, navigation, motion and public tool/plan flows. Do not run production-writing checks against a real service. |

## Exact public data coupling and fallback plan

1. **All public copy and SEO:** `main.tsx` reads `svx-cms` HTML bootstrap; `CmsContent` refreshes published blocks; `lib/cms.ts` resolves values. `cms/site.ts` injects title/meta/canonical/structured data for all seven known public routes. Switch to bundled original defaults and preserve the same markup/SEO rendering and `/api/site` deployment endpoint. Public forms, menus, footer, account labels, pricing and tool explanatory text must not go blank.
2. **Uploaded images:** `CmsImage`/media helpers can resolve `/api/media` URLs from published blocks; storage is `cms_media`. Public originals exist in assets, but actual production substitutions were not inspected. Bundled-copy mode should use original bundled image paths. Keep compatibility read delivery if old public URLs still need support; never blindly drop image storage.
3. **Recent Updates:** `UpdatesSection` -> `lib/news.ts` -> `/api/news` -> `AdminStore.publishedNews` -> `news_items`. Keep this public endpoint/read model outside the operations store. Existing external rss2json/allorigins/browser-cache fallback exists, but returning successful `[]` would suppress it; do not introduce an empty-success regression.
4. **Published panel templates:** `PanelDesignerSection` -> `/api/panel-jobs` -> `AdminStore.publishedPanels` -> `panel_jobs`. Preserve public template loading, validation and public projection separately. Default inputs are bundled; user saves use `svx_pd_jobs` localStorage and must not be cleared.
5. **Calculator activity:** `calculator_runs` contains manually added examples/snapshots, not live frontend formula configuration. Public authenticated results are calculated through `account/validation.ts` and shared tools and recorded privately in `credit_submissions`. Preserve those paths. The untracked config/store work adds a different CMS dependency; do not conflate it with historical activity.

Published production edits may differ from bundled originals. The user explicitly allows original bundled/fallback content; exact production copy parity cannot be claimed without a separate reviewed export. No external data export or mutation was attempted.

## Verification still required after the decision

- Small, scoped commits for frontend removal, backend separation, approval-only data cleanup and final config/docs/dead-code cleanup; do not stage unrelated in-progress changes.
- Frontend build/typecheck and lint, backend build/typecheck and retained tests; dead-code/import reachability review.
- Local app/browser tests with mocked or disposable stores only: all seven public routes, contact/service/investor submissions, customer login/profile, calculators/credits, both panel flows, template loading/local saves, navigation/footer and mobile behavior.
- Confirm HTTP 404 for `/admin`, nested retired routes and every old `/api/admin` route, including deployment rewrite handling. A React not-found screen with HTTP 200 is not sufficient.
- Full keyword sweep for `admin`, `workspace`, `content library`, `panel designs`, `calculator activity`, `team & access`, `firebase`; explain each remaining hit. Expected legitimate categories: this audit/approval SQL, immutable migration history, public engineering workspace and plan text, public panel-template copy and the separate legacy customer designer's Firebase branches. Lockfile `workspaces` metadata is package metadata, not the operations UI.

Builds, tests, browser checks and the final post-removal keyword sweep have **not** been run: no removal has happened yet. No SQL file has been executed or queued for automatic application.

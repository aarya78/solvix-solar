# Admin analysis

Read-only survey. No source code changed. Node modules, build output, lock files and images skipped.

**Key finding:** the admin panel is not in this codebase. The code-only removal (`docs/admin-removal-report.md`) deleted `/admin`, `backend/src/admin/` and the admin frontend. `/admin` and `/api/admin/*` now return 404. The `admin/` folder is empty. Current branch: `update/business-section-ui`. Recovery tag: `backup/pre-admin-removal`. Removal branch: `chore/remove-admin`.

## 1. Stack, folders, commands

- Stack: React 19, Vite 8, TypeScript, Tailwind v4, react-router 7, TanStack Query, react-hook-form + zod 4 (`frontend/package.json`). Express 5, Drizzle ORM, PostgreSQL `pg`, `jose` JWT, `express-rate-limit`, `helmet` (`backend/package.json`).
- Folders: `frontend/src/{pages,components,hooks,lib,data}`; `backend/src/{account,forms,cms,panels,tools,db}`, `app.ts`, `server.ts`, `env.ts`; `backend/drizzle/` (migrations `0000`–`0005`); `backend/tests/`; `docs/`; `panel-designer/`; `frontend/scripts/` (Python Playwright checks); `admin/` (empty).
- Frontend: `npm run dev`, `npm run build` (`tsc -b && vite build`), `npm run lint` (oxlint), `npm run preview`. No separate typecheck or unit-test script.
- Backend: `npm run dev` (tsx watch), `npm run build`, `npm run typecheck`, `npm start`, `npm run test:no-db` (no DB), `npm test` (full, needs disposable PostgreSQL). `db:*` scripts exist; do not run them without approval.

## 2. Backend, database, migrations

- Backend is present: `backend/src/`.
- Migrations: `backend/drizzle/0000` to `0005` (`_journal.json`). Schema: `backend/src/db/schema.ts`.
- Tables (`schema.ts`):
  - Public forms: `service_requests` (L39), `investor_requests` (L67), `contact_enquiries` (L91).
  - CMS: `cms_blocks` (L112), `cms_revisions` (L131), `cms_media` (L145).
  - Retained admin tables, now unused at runtime: `admin_users` (L163, has `password_hash`, `role` default `editor`), `admin_sessions` (L174), `admin_audit_events` (L181).
  - Calculator/panels/news: `calculator_runs` (L197), `panel_jobs` (L213), `news_items` (L236).
  - Customer: `customer_accounts` (L269), `customer_sessions` (L281), `credit_submissions` (L288).

## 3. Customer auth, roles, CSRF

- Customer login: `backend/src/account/router.ts`. Register/login at L36; cookie `svx_customer` (`__Host-` prefix in prod), HttpOnly, SameSite=Lax (L11–12).
- Session token: JWT via `backend/src/account/session.ts` (`jose`). Only a SHA-256 hash is stored in `customer_sessions` (L49–51). Sessions last 12 h (README).
- Passwords: scrypt in `backend/src/account/password.ts`. Login/register rate limit: 20 per 15 min per IP (router L34).
- CSRF: per-session token returned on login and `/session`; non-GET requests need `X-CSRF-Token` checked with `timingSafeEqual` (router L72–77). Origin is checked against `CORS_ORIGINS`. JSON content type is required.
- Roles: none for customers. No admin auth exists. `admin_users.role` is unused.
- Public POST forms (`backend/src/forms/router.ts`) have no CSRF or origin check. They are rate-limited at 10 per 15 min per IP (L15–23).

## 4. API endpoints and tables

- `POST /api/service-requests` → `service_requests` (`forms/router.ts` L55, `forms/store.ts`).
- `POST /api/investor-requests` → `investor_requests` (L56).
- `POST /api/enquiries` → `contact_enquiries` (L57). **The /contact form saves here.** Frontend: `frontend/src/components/sections/ContactSection.tsx` L59.
- `/api/account/*` → `customer_accounts`, `customer_sessions`, `credit_submissions` (`account/router.ts`, `account/store.ts`).
- `GET /api/cms` → published `cms_blocks.publishedValue` (`backend/src/cms/store.ts` L19–22).
- `/api/media/:id/image.webp` and `thumbnail.webp` → `cms_media` (`backend/src/cms/media.ts`).
- `/api/site` → HTML shell with SEO from `backend/src/cms/site.ts`.
- `/api/news` → `news_items` (`backend/src/app.ts` L51–54).
- `/api/panel-jobs` → published `panel_jobs` (max 100) (`backend/src/panels/router.ts`, `cms/store.ts` L29–31).
- `GET /api/health` → DB ping (`app.ts` L33).

## 5. Existing admin pages

- **Missing.** All admin pages were removed, per `docs/admin-removal-report.md`. Working: none. Partial: none.
- `frontend/src/App.tsx` has no `/admin` route. Only `*` → `NotFoundPage`.
- Historical audits (`docs/cms-audit.md`, `docs/calculator-panel-audit.md`) describe the old editor and are marked superseded.

## 6. shadcn setup and UI

- Config: `frontend/components.json`. Style `new-york`, `tsx`, CSS `src/index.css`, base color `slate`, icons `lucide`. Aliases `@/components/ui`, `@/lib/utils`, `@/hooks`.
- Registries listed: `@aceternity` and `@react-bits` (third-party, see Q8).
- Installed in `frontend/src/components/ui/`: accordion, badge, button, calendar, card, checkbox, dialog, dropdown-menu, form, input, label, navigation-menu, popover, progress, select, separator, sheet, skeleton, slider, sonner, spinner, tabs, textarea, toggle, toggle-group, tooltip.
- Not installed: `table`, `pagination`, `alert`, `alert-dialog`, `scroll-area`, `command`, `sidebar`. Admin lists need `table` and `pagination`.
- `moving-border.tsx` is a non-shadcn component.
- Custom admin UI: none.

## 7. Hard-coded content vs admin content blocks

- Hard-coded: `frontend/src/data/*.ts` (e.g. `pricing.ts`, `businesses.ts`, `heroSlides.ts`, `navigation.ts`, `visionStory.ts`, `searchIndex.ts`, `askSolvix.ts`). Fallback text is inline in components via `cmsValue(...)`.
- Fallback defaults: `backend/src/cms/catalog.ts` and `backend/src/cms/defaults.ts`.
- **Yes, the public site reads admin-style content blocks.** `frontend/src/components/common/CmsContent.tsx` fetches `/api/cms`. `frontend/src/lib/cms.ts` `cmsValue()` returns the published block value, or the hard-coded fallback if missing.
- Limitation: only keys in `catalog.ts` (`isBlockKey`) are used. No write path exists; edits require direct DB changes.

## 8. Calculator rates and constants

- Constants: `backend/src/tools/config.ts`
  - Solar state rates (`perKw`, `cap`, `tariff`) around L79–118 (e.g. Chhattisgarh `perKw` 15000, `cap` 30000, `tariff` 6.5).
  - `solarConfig` L48, `windConfig` L137, `batteryConfig` L197, `panelConfig` L307, `advancedConfig` L452.
  - `privatePanelSettings` L566 (`rateDefaults` L574, `costs` L588). Private, not public.
  - `toolDefaults` L602.
- Formulas: `backend/src/tools/calculators.ts`, `backend/src/tools/engine.ts`.
- Frontend re-exports backend: `frontend/src/lib/calculators.ts`.
- Panel defaults: `frontend/src/lib/panelJobs.ts` L14 (`profitPct` 15, `gstPct` 18).
- Credits: trial credits 20 (`customer_accounts` default), cost 5 (`credit_submissions` default), `TRIAL_DAYS` env (`backend/src/env.ts`).

## 9. Visitor tracking, cookie notice, privacy policy

- Visitor tracking: none found. No analytics, pixel or tag scripts in `frontend/src` or `backend/src`.
- Cookies: only the functional `svx_customer` cookie.
- Browser storage (localStorage): `frontend/src/hooks/useTextSize.ts`, `frontend/src/hooks/usePanelJobs.ts`, `frontend/src/lib/news.ts` (cache), and the legacy `panel-designer/index.html`.
- Cookie notice: none.
- Privacy policy: no route in `App.tsx` and no page file found. Footer link not verified.
- Personal data stored: names, phones, emails, addresses, plus `user_agent` and `source_url` (`schema.ts` L56–57).

## 10. Security risks

- Retained admin tables still hold staff password hashes and sessions (`admin_users`, `admin_sessions`). Nothing revokes them.
- `GET /api/panel-jobs` returns the `data` field, which the README says includes fabrication, cost, profit and GST inputs. This could expose margins publicly.
- Public POST forms have no Origin or CSRF check. They accept form-encoded bodies (`backend/src/app.ts` L30). Rate limits are in-memory, so they are per instance.
- `trust proxy` is set from env (`app.ts` L21). A wrong value lets clients spoof IPs and bypass rate limits.
- `GET /api/health` is public and reports DB status and environment name (`app.ts` L33–42).
- Third-party RSS proxy `api.allorigins.win` (`frontend/src/lib/news.ts` L104) receives feed URLs and visitor IPs.
- `dangerouslySetInnerHTML` at `frontend/src/components/sections/FilmSection.tsx` L153 (source: `frontend/src/data/visionStory.ts`, static SVG). Low risk, but review.
- Customer PII in plain text with no retention or erasure process. No password reset or email verification (README L159).
- Shadcn registries `@aceternity` and `@react-bits` are external code sources.
- No frontend unit test runner; frontend verification is build and lint only.

## Questions

1. The admin panel was removed (code-only, `chore/remove-admin`, tag `backup/pre-admin-removal`). Should I restore it from that tag, or build a new admin from scratch?
2. The current branch is `update/business-section-ui`. Does that include the removal, and should the admin work branch off `main` or this branch?
3. Roles: keep `admin` and `editor` on the existing `admin_users` table, or redesign? Are the retained admin tables and password hashes to be reused, or purged (needs your approval)?
4. Which lists do you need: `service_requests`, `investor_requests`, `contact_enquiries`, `customer_accounts`, `credit_submissions`, `panel_jobs`, `cms_blocks`?
5. Editors: should they see contact/customer personal data (phone, email, address), or only status and reference? Admins see all?
6. Should CMS blocks be editable in the admin (draft and publish)? Which keys?
7. Public `/api/panel-jobs` exposes cost/profit/GST fields. Should these be removed from the public response?
8. Are `@aceternity` and `@react-bits` registries approved, or only the default shadcn registry?
9. Privacy and cookie: do you have a privacy policy text, and do you plan analytics? I found no privacy page or cookie notice.
10. Uncommitted changes on this branch (`AskSolvix.tsx` modified; `ThoughtLine.tsx` and `test-chat-thought-line.py` untracked) are not mine. Leave them alone, or commit them separately?
11. Which PostgreSQL should run the full backend tests (disposable local instance)? I will not touch any production database.
12. Should I add a frontend unit test runner (e.g. Vitest) for admin code, or rely on the Python Playwright checks?

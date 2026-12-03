# Solvix Group — website

Rebuild of the original single-file `index.html` site as a modern two-tier app.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Vite 8, React 19, TypeScript 7, Tailwind CSS v4, shadcn/ui |
| Animation | GSAP 3 (+ `@gsap/react`), Lenis for smooth scroll |
| Backend | Node.js, Express 5, TypeScript |
| Database | Docker PostgreSQL via Drizzle ORM and node-postgres |

## Layout

```
solvix-website/
├── frontend/            # Vite + React + Tailwind + shadcn/ui
│   ├── public/assets/   # images, videos, company profile PDF
│   └── src/
│       ├── components/ui/   # 25 shadcn/ui primitives
│       ├── lib/             # api client, cn() helper
│       └── pages/
├── backend/             # Express + Drizzle
│   ├── drizzle/         # generated SQL migrations
│   └── src/
│       ├── db/          # schema.ts, connection
│       ├── app.ts       # express app + middleware
│       └── server.ts    # http listener
└── (legacy)             # original index.html, admin/, svx-*.js — kept for reference
```

## Getting started

### 1. Database

Start the dedicated PostgreSQL container from the project root. It publishes
port `5433` on localhost and stores data in a persistent Docker volume:

```bash
docker compose up -d --wait
```

Copy the environment template and install the backend dependencies:

```bash
cd backend
cp .env.example .env
npm install
# Set DATABASE_URL to match your container (default below).
npm run db:migrate   # create the tables
```

The default URL is `postgresql://postgres:postgres@localhost:5433/solvix`.
Match the username, password, database, and published port to your container.
If the backend also runs in Docker, use the database service name instead of
`localhost`. These local credentials are for development only; use strong
credentials in production. Existing Neon data is not copied automatically.

### 2. Run both servers

```bash
# terminal 1
cd backend && npm run dev     # http://localhost:4000

# terminal 2
cd frontend && npm run dev    # http://localhost:5173
```

Vite proxies `/api/*` to the backend, so there is no CORS setup in development.
Check `http://localhost:4000/api/health` — it reports the database state, not
just that the process is alive.

Keep the backend terminal open and wait for **Solvix API listening** before using
the tools. The dev watcher can remain open after its server process fails; an
open terminal alone does not mean the API is running. Startup errors are retained
in the terminal, and `.env` changes restart the API. If port 4000 is already in
use, stop the other backend instance and restart `npm run dev`. Start PostgreSQL
with `docker compose up -d --wait` if database initialization fails.

## Database schema

Four groups of tables, matching what the old site could not persist:

- **Form submissions** — `service_requests`, `investor_requests`,
  `contact_enquiries`. Every submission is stored before a success receipt is
  shown. WhatsApp follow-up is optional, with a human-readable reference.
- **CMS content** — `cms_blocks` (keyed JSON, replacing `svx-cms.js`),
  `cms_revisions` for rollback, `admin_users` for the admin panel.
- **Tools** — `calculator_runs` and `panel_jobs`, so the calculator and Panel
  Designer survive a change of device instead of living in `localStorage`.
- **News** — `news_items`, so Recent Updates is fetched server-side on a
  schedule rather than from each visitor's browser.

## Scripts

### frontend
| Script | Does |
|---|---|
| `npm run dev` | Vite dev server on 5173 |
| `npm run build` | Typecheck, then production build to `dist/` |
| `npm run preview` | Serve the built output |
| `npm run lint` | oxlint |

### backend
| Script | Does |
|---|---|
| `npm run dev` | `tsx watch` on 4000 |
| `npm run build` | Compile to `dist/` |
| `npm run build:deploy` | Install locked dependencies, including build-time types, then compile |
| `npm start` | Run the compiled server |
| `npm run typecheck` | Types only, no emit |
| `npm test` | Form API tests with an injected store (no database needed) |
| `npm run admin:create` | Provision an admin/editor account from environment variables |
| `npm run db:generate` | Generate a SQL migration from `schema.ts` |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:push` | Push the schema straight to the DB (dev only) |
| `npm run db:studio` | Drizzle Studio |
| `npm run db:seed` | Seed Content library, Calculator examples, and live Recent Updates |

### Seed admin content, calculator examples, and news

After creating the tables and configuring `backend/.env`, run from `backend/`:

```bash
npm run db:seed
```

Or select one area (content and calculator seeds do not need news/network access):

```bash
npm run db:seed -- content
npm run db:seed -- calculator
npm run db:seed -- news
```

- **Content library:** 63 typed blocks covering public pages, navigation, footer,
  tools/account copy, contact details, images and SEO. Defaults live in
  `backend/src/cms/defaults.ts`. Absent keys get published default snapshots;
  existing rows/drafts/deleted rows are not overwritten. One original
  `seed:baseline` revision is retained per registered key, including existing keys.
  Legacy Firebase content is not silently imported.
- **Calculator activity:** one default-input example each for solar, wind, and
  battery, with results matching the current frontend formulas. Fixed IDs prevent
  duplicates and preserve edits on reruns. Session IDs start with `seed:example:`
  to distinguish them from real visitors. These examples count toward the admin
  totals; use `content` and `news` separately if you do not want demo activity.
- **Recent Updates:** fetches the same last-30-days Google News feeds used by the frontend via
rss2json for Solar, Wind, BESS & Storage, Schemes, Electrical, and Lighting.
It stores headline titles, links, publishers, publication dates, and topic order.
All feeds must succeed and pass validation before any rows are inserted.
Re-running skips existing URLs without overwriting editor changes or reactivating
retired headlines. The schema allows each URL in only one topic; if feeds overlap,
the first topic wins. This is a one-time import per run, not a scheduled refresh.
It requires network access to rss2json and your configured database.

The default `all` run seeds content and calculators before fetching news. If news
fails, those local seeds remain saved; rerun safely or retry only `news`.
Tests check the snapshots against their frontend sources; update `seed-data.ts`
when intentionally changing calculator formulas or legacy source snapshots.
New CMS fallback sections belong in `backend/src/cms/defaults.ts`; routine
editorial changes are made in the workspace, not in seed source files.

The public `/api/news` route serves active cache rows; `/api/cms` serves only
validated published snapshots. Saving a CMS draft does not change the live site;
Publish does. See the [editor guide](docs/cms-usage.md), [audit](docs/cms-audit.md)
and [rollout/report](docs/cms-report.md). Calculator seeding does not itself
implement automatic recording of visitor calculations.

### Publish panel designs

Apply `backend/drizzle/0002_publish_panel_jobs.sql` through your existing migration
workflow (`npm run db:migrate` from `backend/` for a migration-managed database).
This adds `panel_jobs.published`, defaulting to **false** for all existing jobs.

In **Admin → Panel designs**, choose **Add panel design**, enter a name, and edit
the supplied panel-input JSON. Dimensions are in mm and costs in INR. Select
**Publish on website** to make it available in the public Panel Designer, then
save. Admins can edit designs or uncheck publication to remove them from future
public listings; changes are version-checked and audited. Editors cannot create
or update designs.

`GET /api/panel-jobs` returns at most 100 published, compatible templates with
only `publicId`, `name`, and validated `data`. IDs, session IDs, and private jobs
are not exposed. **Every input in a published template is public, including cost,
profit, and GST values; do not publish client details or confidential pricing.**
Unpublishing cannot revoke copies visitors already downloaded or saved.

Visitors choose **Load design** under **Start from a Solvix panel design** to
populate the existing calculator and customise the template. Results are computed
by the existing formulas; these remain estimates requiring engineering review.
Saving a visitor's customised copy still uses browser-only storage and does not
alter the admin template or upload the visitor's job.

Browser regression check: with the frontend running on port 5177 and
`backend/tests/browser-server.ts 4014` running on port 4014, run
`python frontend/scripts/test-panel-jobs.py`. It forwards requests only to the
disposable test API, never the production database. Set `PANEL_TEST_URL` to use a
different frontend origin.

## Form submission API

The React forms in `frontend/src/components/sections/` use these public,
write-only JSON endpoints:

| Endpoint | Table | Required fields |
|---|---|---|
| `POST /api/service-requests` | `service_requests` | `name`, `phone`, `service` |
| `POST /api/investor-requests` | `investor_requests` | `name`, `phone`, `partyType`, `areaOfInterest`, `meetingMode`, `preferredTime` |
| `POST /api/enquiries` | `contact_enquiries` | `name`, `phone`, `interest` |

Service kinds are `solar`, `electrical`, `electronics`, `bess`, and `wind`.
Service-specific answers are sent in `details`; only fields for that service
are accepted. The displayed default dropdown values are included even when
the visitor does not change them. Optional dates use `YYYY-MM-DD`; blank dates
and blank optional investor email addresses are accepted. Phone numbers must
contain 7–15 digits and may include a leading `+`, spaces, parentheses, dots,
or hyphens. Text length limits and dropdown options are validated server-side
in `backend/src/forms/validation.ts`.

Example contact request:

```http
POST /api/enquiries
Content-Type: application/json

{"name":"Example Customer","phone":"+91 98765 43210","interest":"Electrical panels","message":"Please call me about an installation."}
```

After a successful database insert, the API returns **201**:

```json
{"ok":true,"ref":"ENQ-261129-1A2B3C4D5E","createdAt":"2026-11-29T12:00:00.000Z"}
```

References and initial `new` status are server-controlled. The response does
not expose submitted contact details. Validation failures return **400** with
`error` and a `fields` array; oversized bodies return **413**; a failed database
write returns **503** without a success reference. The forms retain their data
and show the error instead of silently continuing to WhatsApp. Buttons and
fields are disabled while saving. A saved meeting request is not an appointment
confirmation. No automatic email, SMS, or WhatsApp notification is sent.

### Database and deployment

For a persistent Node.js host such as Render, use these backend service settings:

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Node.js version | `24.x` |
| Build command | `npm run build:deploy` |
| Start command | `npm start` |

The deployment build installs backend dependencies, installs/builds `../frontend`,
then compiles the backend. CMS-rendered public HTML requires `frontend/dist`
beside `backend`; deploy the API before enabling the new frontend page rewrites.
Its hashed JS/CSS is served via `/api/site-assets`. The build runs
`npm ci --include=dev` before compiling. This installs
both runtime dependencies (Express, Zod, Drizzle, etc.) and build dependencies
(TypeScript and `@types/node`), even when `NODE_ENV=production` or npm is configured
to omit dev dependencies. The backend TypeScript configuration explicitly loads
Node types; do not add browser DOM types or turn off strict checking to mask
missing dependencies. Separate install/build steps must still install both
projects and build the frontend before the backend; do not deploy only
`backend/dist` without its sibling `frontend/dist`.
If the service root must remain the repository root, use
`npm --prefix backend run build:deploy` and `npm --prefix backend start`.
After correcting old settings, redeploy with the host's build cache cleared.
These are Node server settings, not a Vercel Functions deployment configuration.

- Configure `backend/.env` using `backend/.env.example`. A valid Neon
  `DATABASE_URL` is required; there is no in-memory fallback in production.
- For a **new database**, run `npm run db:migrate` from `backend/` to apply the
  checked-in migrations. The initial migration creates nine tables; the next
  adds admin sessions and the audit log (eleven tables total).
  If you already used `db:push`, do not blindly apply the initial migration to
  those same tables; use your existing schema workflow or baseline migrations.
- Set `CORS_ORIGINS` to your exact deployed frontend origin(s). For the current
  Render/Vercel setup, set it to `https://solvix-solar-nine.vercel.app` on Render.
  Use `frontend` as the Vercel project root. `frontend/vercel.json` forwards
  `/api/*` to `https://solvix-solar.onrender.com/api/*`. Known public pages such
  as `/login` and `/contact` use the API's CMS-rendered HTML; `/admin/*` keeps
  the SPA fallback. Leave `VITE_API_BASE_URL`
  unset or empty on Vercel so authentication stays same-origin and its HttpOnly
  `SameSite=Lax` cookies work. Browser API requests always use same-origin `/api`
  URLs, even when `VITE_API_BASE_URL` is set in a production build. Other frontend
  hosts must also proxy `/api` to the backend rather than calling Render directly.
  `CLIENT` is not a valid browser-exposed Vite variable; use the `VITE_` prefix.
  Vite embeds variables at build time: changing them requires a frontend redeploy.
  The legacy root `index.html` is unchanged; deploy `frontend/dist`.
- To test the Render API from the local frontend, set
  `VITE_API_BASE_URL=https://solvix-solar.onrender.com` in `frontend/.env` and
  restart Vite. Development browser requests always use local `/api` URLs;
  Vite forwards them to that configured origin (or localhost:4000 when empty).
  Include `http://localhost:5173` in Render's `CORS_ORIGINS` alongside the Vercel
  origin: same-origin POST requests still carry the original browser Origin,
  which the backend checks before allowing login or registration.
- Set `TRUST_PROXY_HOPS` only to your known reverse-proxy hop count (default 0).
  Restrict direct access to the API when trusting a proxy.
- All three routes share a limit of **10 submissions per IP per 15 minutes**.
  A **429** response includes `Retry-After`. This uses a per-process memory
  store: multi-instance deployments need a shared limiter store or equivalent
  edge protection. CORS and rate limiting are not a substitute for CAPTCHA
  if targeted spam becomes an issue.
- Submission retries are not idempotent: a retry after a lost response can
  create a second row. There are deliberately no public list/read endpoints
  exposing personal information. Use the authenticated `/admin` inbox to
  review requests, or restricted database access/Drizzle Studio.

Run `npm test` and `npm run build` in `backend/`, then `npm run build` in
`frontend/`. Form tests use an injected store; admin integration tests run the
real SQL and migrations against disposable PostgreSQL (PGlite), never your live
database. After configuring the database,
check `/api/health`, submit each form, and verify the saved rows in your database.

For browser regression checks, install Python Playwright and its Chromium
browser, start the frontend, and run `python scripts/test-forms.py` from
`frontend/`. Set `FORM_TEST_URL` if the frontend is not on port 5173. The script
mocks the API (it does not submit real leads) and checks all three forms,
pending states, failure messages, retained inputs, default service answers,
server references, and a mobile retry.

## Admin workspace

Open **`/admin` on the React frontend**. The legacy root `admin/index.html`
(Firebase/browser-storage editor) is preserved but is not the new workspace.
Configure your production web server to serve `frontend/dist/index.html` for
React routes, including `/admin/*`, and proxy `/api/*` to Express. Do not let
the old physical `admin/` directory shadow the new React route.

### Database-backed capabilities

| Screen | Tables | Actions |
|---|---|---|
| Overview | Three request tables, `admin_audit_events` | Actual counts, urgent queue, 14-day UTC volume, recent requests and changes |
| Request inbox | `service_requests`, `investor_requests`, `contact_enquiries` | Search, type/status/quick-view filters, pagination, full details, update status, call/email/WhatsApp, export current page |
| Content library | `cms_blocks`, `cms_revisions`, `cms_media` | Schema forms, drafts/publishing, comparison, history restore, soft delete/Trash and image library; admin-only writes |
| News cache | `news_items` | Latest 100 records; admin-only add/edit of headlines, links, topics, source, summary, date, active flag and sort order |
| Calculator activity | `calculator_runs` | Latest 100 records; admin-only add/edit of saved input/result JSON snapshots |
| Panel designs | `panel_jobs` | Read-only latest 100 saved designs |
| Team & access | `admin_users` | Admin-only account inventory and Add admin user dialog; never exposes password hashes |

The dashboard does not claim to measure revenue, conversion, visitor traffic,
or appointment availability: those are not present in the schema. Assignment,
internal notes, email delivery, and automatic meeting booking are not included.
Read-only inventories do not import visitor `localStorage` or trigger a news
fetch. CMS content now drives the public React site. Only explicit publication
changes live content; legacy CMS rows require review/publication after migration
so their former flags cannot silently change the public website.

News cache and Calculator activity have **Add** buttons and a per-row **Edit**
action. Successful saves refresh the list and show a toast. Admin-only POST
and PATCH endpoints live at `/api/admin/resources/news` and
`/api/admin/resources/calculator` (PATCH appends `/:id`). Updates require the
record's `expectedVersion` returned by the list API; stale/missing records
return `409` rather than silently overwriting changes. Writes and audit events
are transactional. Duplicate article URLs return `409`; links must use HTTP(S).
Publication dates are selected in UTC and existing timestamps are preserved
when the selected day is unchanged. Inputs/results must each be JSON objects;
these are manually maintained **snapshots**, not recalculated results or
formula configuration. The existing 32 KB API request limit still applies.
Editors can view these records but cannot add/update them. Active News cache
items are now served publicly and refresh in open pages approximately once a
minute. The CMS/media upgrade requires migration `0005_content_publishing_media`.

### Create the first account

Apply migrations with `npm run db:migrate` from `backend/`, then add your
chosen admin credentials to **`backend/.env`**:

```dotenv
ADMIN_EMAIL=you@solvixgroup.in
ADMIN_PASSWORD="replace-with-your-own-strong-password"
ADMIN_NAME="Your name"
```

Use a password of at least **12 characters**. Quotes are important for passwords
containing `#` or spaces. Start/restart the backend with `npm run dev` (or build
and `npm start` in production), then sign in at `/admin`. No provisioning command
is required: startup creates the configured account or updates that email's
password/name and ensures its role is `admin`. Password or role changes revoke
that account's existing sessions; restarting with unchanged credentials does
not change the password hash or sign users out. Changing `ADMIN_EMAIL` manages
a different account; it does not delete previously created accounts.

Leave both credential values blank to disable environment synchronization and
continue using existing database accounts. Setting only one value, an invalid
email, or a short password prevents startup. If the database setup fails, the
server does not start with partially configured credentials. Keep `.env` private
and out of source control; never put these values in the frontend or `VITE_*`
variables. Production hosts may set the same variables in their secret settings.

The optional `npm run admin:create` command remains available for additional
accounts. It defaults to role `admin`; use `ADMIN_ROLE=editor` to provision a
request-handling account. It refuses to overwrite an existing email.

To add more administrators in the UI, open **Team & access → Add admin user**.
Enter their full name, email, and a password of at least 12 characters. Only
authenticated administrators can use `POST /api/admin/users`; CSRF and normal
admin origin checks apply. The account and audit entry are saved together,
duplicate emails are rejected without overwriting an account, and the team
list refreshes automatically. These accounts live in Postgres and do not need
additional `.env` entries. No invitation email is sent: share credentials
privately. Editing/deleting accounts and self-service password changes are not
part of this option.
`admin_users.role` is checked on every request. Both roles can review requests
and update their status; only `admin` can save content or view the team list.
Account deletion/password recovery is currently an operator/database task,
not a public endpoint. After changing a password administratively, delete that
user's rows from `admin_sessions` to revoke existing sessions as well.

### Authentication and deployment

- `/api/admin/login`, `/session`, `/logout` implement 8-hour, server-side
  sessions. Cookies are `HttpOnly`, `SameSite=Lax`, and `Secure` with a
  `__Host-` name in production. Only a SHA-256 session-token hash is stored in
  Postgres. Passwords use Node's scrypt with a random salt.
- All admin reads require an authenticated account. Mutations additionally
  require JSON, an allowed Origin when present, and `X-CSRF-Token` from the
  authenticated session (login is origin/JSON checked). The CSRF token is kept
  in memory, not local storage. Responses use `Cache-Control: no-store`.
- Use HTTPS and same-site frontend/API deployment (prefer a same-origin `/api`
  reverse proxy). Unrelated frontend/API domains will not work reliably with
  `SameSite=Lax` cookies; do not weaken cookie/CSRF protections as a workaround.
  Set `CORS_ORIGINS` to the actual frontend origins, including its dev port.
- Sign-in is limited to 10 attempts/IP/15 minutes using a per-process store.
  Use edge/shared protection for multiple instances. MFA/SSO is not included.
- Status/content changes and their audit events are committed together.
  Stale edits return `409` instead of overwriting another person's changes.
  Existing content is retained as revisions before replacement; loading a
  version only changes the editor until you explicitly save it.
- CSV export is the **current filtered page**, not the entire database. Cells
  are escaped and formula-prefixed values are neutralized.

### Admin browser tests

Start the frontend, then run the disposable test API from `backend/`:

```powershell
node --import tsx tests/browser-server.ts
```

In another terminal, from `frontend/`:

```powershell
$env:ADMIN_TEST_URL = 'http://localhost:5173'
python scripts/test-admin.py
```

Requires Python Playwright/Chromium. The test forwards browser API calls to
the disposable Express + PostgreSQL server on loopback port 4012. It checks
login, search, pagination, status persistence, CSV export, content revisions,
public-form-to-admin flow, mobile layout, roles, and expired sessions. It uses
test-only fixtures and stops the disposable API when finished. It never adds
test users or requests to the configured Neon database.

## Customer registration, login and trial credits

The client routes `/login`, `/account`, `/tools`, and `/subscription` use shadcn/ui. The header's
**Register / Login** button opens email/password login, with a registration option
at `/login?mode=register`. Successful registration or login opens `/tools`. Already signed-in
visitors to `/login` are redirected there too. The workspace has two shadcn Tabs:
**Solar, Wind & Storage** and **Panel Designer Basic**, each in a shadcn Card.
The tools no longer appear on the homepage. `/tools?tab=panel-designer` directly
selects the panel tab; legacy homepage tool hash links redirect to the workspace.
Inputs/results survive switching workspace tabs without spending more credits.
Unauthenticated workspace visitors are sent to login. The calculators and Panel Designer Basic
require a customer session. Each registered email receives **20 credits once**,
shared across all four calculators. Every successful **Submit · 5 credits**
request deducts five credits; editing inputs, loading templates, saving local
panel inputs, and contact forms do not. Results appear after submission, not live.

Setup before using customer login:

1. Run `npm run db:migrate` in `backend/`. Migration `0004_customer_password_login`
   adds mobile numbers and password hashes and removes the old identity-provider ID.
   Existing accounts, credits and submissions are preserved. Legacy Google-only
   accounts have no password: they require a separately verified, secure password
   provisioning process before password login; duplicate registration cannot claim them.
2. Set the allowed frontend origin in `CORS_ORIGINS` in `backend/.env` and restart
   the API. Use HTTPS in production and a same-site deployment.
3. `TRIAL_DAYS=0` means
   credit-limited only; set a positive number before launch for a timed trial.
    Its expiry is fixed when an account is first created, not reset on login.
4. Set `CUSTOMER_JWT_SECRET` to a cryptographically random secret of at least 32
   characters in production. Keep it stable across restarts and identical across
   API instances. Development/test falls back to a per-process random key, so
   sessions end on API restart unless a secret is configured.

`POST /api/account/register` accepts name, email, mobile and password (12–256
characters). `POST /api/account/login` accepts email and password. Passwords are
salted and hashed with the existing scrypt helper; hashes are never returned by the
API. Emails are case-normalized; mobile numbers accept 8–15 digits and an optional
leading `+`. Email/mobile verification and password reset are not implemented.
Registration/login require JSON, enforce allowed origins and are rate limited.
Sessions use signed HS256 JWTs in HttpOnly, SameSite=Lax cookies (Secure and
`__Host-` in production), with a fixed **12-hour expiry from login** and no sliding
refresh. Issuer, audience, signature and expiry are verified on every request;
hashed JWTs are also checked against server sessions so logout revokes access
immediately. Existing opaque sessions require a fresh login after this update.
`GET /api/account/session` returns only the current customer's
account, CSRF token and expiry. `POST /api/account/submit`, `/profile` and `/logout` require that
session, JSON, and CSRF/origin checks. Customer and administrator accounts are
separate. Use a same-origin `/api` reverse proxy where possible.

The header displays an initial avatar and customer name. Its dropdown opens
**My account** (`/account`) or **Logout**, also available in the tools workspace.
The account page edits name, email, mobile and an optional new password; the
current password is required for every update. Passwords/hashes are never shown.
Email or password changes revoke all devices and require login again; name/mobile
changes preserve the current session's original deadline. Profile changes never
reset trial credits or trial expiry. The account page displays the actual trial
expiry/remaining days, or **No time limit** for credit-only trials. Paid checkout
is not implemented, so payment status is **No payments yet**, not fabricated history.

Calculations are validated and computed server-side using the shared pure maths
in `backend/src/tools/`; frontend builds also need those source modules present.
Row locks, transactional balance updates and a unique submission UUID prevent
overspending and duplicate retry charges. Retrying unchanged inputs after a
network failure reuses the UUID while that tool remains mounted; after reloading
the page, a new submission is a new charge. Inputs/results are stored privately
in `credit_submissions`, not published as panel templates. Existing local saved
panel jobs remain browser/device-local. A final successful submission remains
visible at zero credits; further submissions return 402 with the upgrade message.

The homepage **Pricing & upgrade** section (`/#pricing`) and `/subscription`
display **Monthly ₹1,299/month** and **Yearly ₹14,999/year**, using shared shadcn
pricing cards. The yearly plan saves ₹589 compared with 12 monthly payments.
Homepage pricing **Upgrade Now** buttons open login. Subscription-page plan
buttons preview the selected billing period in a dialog, not a payment form.
**Checkout, payment collection, Premium entitlements and Premium features are
not enabled**; feature lists are explicitly labelled as planned. Payment provider,
Premium credit allowances and paid feature rules still need to be configured.
Login/registration/submit rate limits use in-process storage, like the existing admin API;
multi-instance deployment needs shared/edge rate limiting. Expired customer
sessions are cleaned during sign-in; submission history has no retention purge yet.

Tests: `npm test` in `backend/` covers JWT signature/12-hour expiry/revocation,
profile editing and credential changes, registration/login, password hashing, CSRF,
all four tools, retries, expiry, no repeat grants and concurrent credit exhaustion
against disposable PostgreSQL. `frontend/scripts/test-subscription.py` checks
the client flow with a mocked account API; it never contacts the live DB.
`frontend/scripts/test-account.py` checks the avatar menu, profile edits, credential
changes, logout and client expiry against `backend/tests/browser-server.ts` on
port 4014 (disposable PostgreSQL), with the frontend running on localhost:5173.

## Design tokens

The brand palette and type scale are ported verbatim from the original
stylesheet into `frontend/src/index.css`, exposed both as shadcn/ui tokens and
as Tailwind utilities:

| Token | Value | Utility |
|---|---|---|
| ink | `#0A1B33` | `text-ink` `bg-ink` |
| blue | `#1F6FD1` | `text-blue` `bg-blue` |
| sun | `#F2A007` | `text-sun` `bg-sun` |
| soft | `#F5F7FA` | `bg-soft` |
| line | `#E3E8EF` | `border-line` |
| sub | `#5B6B82` | `text-sub` |

Plus `.wrap` (1280px column), `.section-y` (section rhythm) and
`.bg-brand-gradient` / `.text-brand-gradient`.

Fonts are Red Hat Display (headings) and Red Hat Text (body), loaded from
Google Fonts in `index.html`.

# Solvix Group — website

Public website, customer accounts and engineering tools. React 19 / Vite 8 /
TypeScript / Tailwind CSS v4 on the frontend; Express 5 / Drizzle / PostgreSQL on
the backend. GSAP and Lenis provide animation and smooth scrolling.

## Project layout

- `frontend/`: public React pages, customer UI, forms and engineering tools.
- `frontend/public/assets/`: shared logos, photos, videos and company profile.
- `backend/src/account/`: customer authentication, profiles and credit submissions.
- `backend/src/forms/`: public service, investor and contact submissions.
- `backend/src/cms/`: read-only published content/media/news/template delivery,
  original fallback copy, validation and public HTML/SEO rendering.
- `backend/src/tools/`: shared calculator and panel mathematics/configuration.
- `backend/src/db/` and `backend/drizzle/`: unchanged schema, seeds and migration history.
- `panel-designer/index.html`: separate legacy customer-facing designer, retained.

## Code-only workspace removal

The operations interface, its backend editing/provisioning APIs and the legacy
content editor have been removed. `/admin` and `/api/admin/*` return 404; customer
`/login`, `/account` and `/tools` remain available. No account provisioning runs at
server startup.

**No schema, seed or migration files were changed, no migration was added, and no
database commands were run for this removal.** All existing records remain in
place. Public published content, uploaded images, news and panel templates still
use the same data and publication filters, through read-only public repositories.
Bundled original content remains the missing/invalid-content fallback.

See [the original audit and superseding scope](docs/admin-removal-audit.md) and
[the verification report](docs/admin-removal-report.md) for recovery checkpoints,
retired data, retained declarations, residual keyword explanations and limitations.
Historical CMS/calculator audits describe the previous implementation, not a live
editing interface.

## Local development

Copy `backend/.env.example` to your private `backend/.env` if setting up a new
checkout; do not overwrite an existing environment file. Set `DATABASE_URL` to an
existing compatible PostgreSQL database. The checked-in Compose configuration
describes the local development database on port 5433, but database lifecycle and
schema operations are separate operator tasks, not part of code-only removal.

Install dependencies with `npm ci` in each of `backend/` and `frontend/`, then:

```bash
# terminal 1, backend/
npm run dev
# terminal 2, frontend/
npm run dev
```

The API listens on port 4000 and Vite on 5173 by default. Wait for **Solvix API
listening**: a watcher process alone does not prove the server started. Port
conflicts are reported explicitly. `.env` changes restart the backend watcher.

`/api/health` checks the database connection; do not request it when database
access is prohibited. Public content/pages can use their bundled fallback during
an outage, but successful form persistence and customer accounts need PostgreSQL.

## Scripts and safe verification

| Location | Command | Purpose |
| --- | --- | --- |
| frontend | `npm run dev` | Vite development server |
| frontend | `npm run build` | Typecheck and build `dist/` |
| frontend | `npm run lint` | oxlint and unused-import checking |
| frontend | `npm run preview` | Local production-build preview |
| frontend | `npm run optimize:photos` | Existing public-photo optimization |
| backend | `npm run dev` | Express development watcher |
| backend | `npm run build` | Compile TypeScript |
| backend | `npm run typecheck` | Check types without emitting |
| backend | `npm run build:deploy` | Install/build both applications |
| backend | `npm start` | Start compiled server; no provisioning |
| backend | `npm run test:no-db` | Mocked-store/pure tests; no database operations |
| backend | `npm test` | Full tests, including disposable PostgreSQL migrations/writes |

Existing database scripts and seeds are intentionally unchanged. Do not run them,
or the full database-backed test suite, during a no-database task.

Python Playwright/Chromium browser checks with mocked API traffic:

- `frontend/scripts/test-public-routes.py`: public routes signed in/out,
  navigation/footer anchors, mobile widths and retired-route HTTP 404s.
- `frontend/scripts/test-forms.py`: all three submission forms, pending/retry/error
  behavior and default conditional answers.
- `frontend/scripts/test-contact-page.py`: contact page and public navigation.
- `frontend/scripts/test-subscription.py`: customer registration/login, credit
  submission, retries, tool tabs, plans and mobile behavior.
- `frontend/scripts/test-panel-jobs.py`: published-template load, calculation
  submission, unsaved-change protection and responsive empty state.

Use the URL environment variables documented at the top of each script. On a
no-database run, point `VITE_API_BASE_URL` at an unused loopback port before
starting Vite/preview, in addition to mocking browser API requests. This prevents
an unhandled mock from reaching a configured real API. Do not reuse a developer's
existing browser/test server without checking its configuration.

`backend/tests/browser-server.ts` and `frontend/scripts/test-account.py` remain
available for public database-backed regression testing, but are **not** part of
the no-database verification path.

## Public routes and API

Public routes are `/`, `/contact`, `/login`, `/account`, `/subscription`, `/tools`
and `/panel-designer`. Protected routes keep their existing customer-login and
upgrade behavior. Homepage sections use anchors, not independent pages.

### Forms

| Endpoint | Existing table | Required input |
| --- | --- | --- |
| `POST /api/service-requests` | `service_requests` | name, phone, service |
| `POST /api/investor-requests` | `investor_requests` | name, phone, partyType, areaOfInterest, meetingMode, preferredTime |
| `POST /api/enquiries` | `contact_enquiries` | name, phone, interest |

Submissions are stored before success receipts, with server-generated references.
WhatsApp follow-up is optional; no automatic email/SMS/appointment confirmation is
sent. Server validation controls service-specific details, dates, phone numbers,
text lengths and dropdown values. Failure retains entered data and returns no
false receipt. The shared limit is 10 submissions/IP/15 minutes; oversized bodies
return 413, validation returns 400 and failed persistence returns 503. There is no
public lead listing or request-management endpoint.

### Published data

- `/api/cms`: validated published snapshots only; private panel settings excluded.
- `/api/media/:id/image.webp` and `/thumbnail.webp`: existing uploaded image bytes.
- `/api/news?topic=solar`: active topic headlines. Existing browser cache and
  public feed fallbacks remain unchanged.
- `/api/panel-jobs`: at most 100 compatible published templates, with `publicId`,
  `name` and validated `data`; no row/session identifiers or private jobs.
- `/api/site?path=/contact`: public HTML/SEO/bootstrap; unknown paths return 404.
- `/api/site-assets/*`: matching hashed JS/CSS for the backend-served HTML shell.

Published template inputs still include the existing fabrication/cost/profit/GST
fields. This removal deliberately does not change that public contract; only use
previously reviewed public templates. Loading a template does not upload or alter
a visitor's local saved design. Local panel jobs remain in browser storage.

## Customer accounts and tools

Customer registration uses name, email, mobile and a 12–256-character password.
Passwords retain the same salted scrypt format; hashing now lives in
`backend/src/account/password.ts`. Registration grants 20 trial credits once;
successful tool submissions cost 5 credits. Editing inputs/loading templates does
not charge credits. Idempotent submission UUIDs, transactional balance updates and
private `credit_submissions` records remain unchanged.

`TRIAL_DAYS=0` means credit-only access; a positive value fixes trial expiry when
the account is created. In production, configure a stable random
`CUSTOMER_JWT_SECRET` of at least 32 characters. Customer JWT sessions expire after
12 hours, use HttpOnly/SameSite=Lax cookies (Secure with a `__Host-` name in
production) and are checked against stored sessions for revocation. Writes retain
JSON, origin and CSRF checks. Email/password profile changes revoke sessions;
name/mobile edits preserve the existing session deadline. Verification and
password-reset flows are not implemented.

Solar/wind/battery and Basic Panel calculations use shared backend source modules
also imported by the frontend. The advanced panel page retains its existing
customer access flow. The checkpointed calculator/configuration/internal panel
work and captured legacy-output fixtures remain available.

Monthly ₹1,299 and yearly ₹14,999 pricing remains preview-only: no payment
collection or Premium entitlement implementation is enabled. Lists of Premium
capabilities are labelled planned. In-process rate limits require shared/edge
protection for multi-instance deployment.

## Deployment

- Node host root: `backend`; Node 24.x; build: `npm run build:deploy`; start:
  `npm start`. Build installs dev dependencies for types/build tools, builds the
  frontend, then compiles the backend. Keep sibling `frontend/dist` deployed with
  `backend/dist`; public HTML cannot be served without its shell/assets.
- Vercel root: `frontend`. `frontend/vercel.json` proxies `/api/*` to the existing
  Render API and known public pages to `/api/site`. Retired operations URLs are
  rewritten to the public HTML endpoint's 404 response before the SPA catch-all.
- `VITE_API_BASE_URL` only configures the development proxy. Leave it unset/empty
  for same-origin production API access; cookies must not be sent cross-origin.
- Keep `CORS_ORIGINS` set to exact frontend origins. For the current deployment,
  this includes `https://solvix-solar-nine.vercel.app`. Local testing of Render
  also requires the local frontend origin to be allowed by the API.
- Set `TRUST_PROXY_HOPS` only for your known proxy topology; restrict direct API
  access when trusting forwarded addresses. Use HTTPS in production.
- Other SPA hosts must implement HTTP 404 handling for retired URLs as well as
  their ordinary SPA fallback. The Vite dev/preview servers include this handling.

## Design tokens

`frontend/src/index.css` retains the public brand, spacing and animation styles:
ink `#0A1B33`, blue `#1F6FD1`, sun `#F2A007`, soft `#F5F7FA`, line `#E3E8EF`,
sub `#5B6B82`; `.wrap` and `.section-y` retain the existing layout rhythm.
Headings use Red Hat Display and body text uses Red Hat Text.

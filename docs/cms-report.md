# CMS implementation and rollout report

> Historical rollout report: editing/provisioning workflows below no longer exist. Do not apply these rollout/database instructions for the code-only removal. See [the removal report](admin-removal-report.md).

## Outcome and editable content

The React site reads validated published Postgres content, with typed original-content fallbacks. The workspace now has schema-driven forms, separate draft/publish actions, comparison, history restore, block Trash, page links, grouped search and an image library. Existing public markup, layout classes, colours, spacing and animation definitions were retained rather than redesigned.

The registry has **63 blocks and 1,055 source bindings**. [cms-audit.md](cms-audit.md) contains the baseline route/content/media inventory and final registry; [cms-field-map.json](cms-field-map.json) maps fields to exact source consumers. The baseline inventory includes **96 media files** and **4,781 literal occurrences**, distinguishing technical strings from editorial content.

Editable areas include:

- Hero slides, eight business verticals, contact details, desktop/mobile navigation and mega menus; existing keys/shapes are retained.
- Homepage section wording, buttons/destinations, footer, project/publication/impact/service/careers cards, future/milestone lists and client imagery.
- Search entries, assistant answers/greeting/chips, account/login/subscription/tools copy, calculator/Panel Designer interface/help copy, form labels and public response wording.
- Logos, favicon, site identity, contact information, copyright wording, image references and alternative text.
- Video/poster URLs, PDF destinations and eight per-page SEO blocks. Known public routes receive CMS title/description/OG/canonical/JSON-LD in server-returned HTML, not only JavaScript head updates.
- Active News cache rows now supply the public feed. Topic labels/queries are editable in `home.updates`.

## Intentional boundaries / remaining hardcoded content

| Boundary | Reason |
| --- | --- |
| React layouts, CSS, animation geometry, SVG engineering diagrams and interface icon glyphs | Content edits must not redesign the site or execute code. |
| Formulae, engineering constants/units/device codes, generated engineering explanations/results and example engineering/customer fixtures | These belong to the tools' calculation/output contract, not marketing content. |
| Authentication, permissions, billing/credit/trial rules, validation and submitted form enum values | Security/business rules remain code; form option **display labels** are editable separately. |
| User-entered profiles, requests/designs, references, dates and computed results | Private/computed data stays in existing systems, never public content blocks. |
| Assistant regex routing and reusable third-party/native UI controls/locales | Application/library behaviour; answer wording is editable, executable matching rules are not. |
| Static `index.html` metadata on development/static-only hosts | Production page rewrites use CMS-rendered HTML; other hosts need equivalent routing for non-JavaScript crawlers. |
| Bundled files and contents of existing PDF/video documents | References are editable without deployment; the new uploader handles images, not arbitrary files. |

The exhaustive inventory is not a promise to expose implementation literals, browser-generated messages, engineering fixtures or computed results as CMS fields. Existing presentation uses plain text, styled segments and structured lists: no arbitrary HTML/rich-text execution surface was introduced. Adding a new layout/behaviour requires one code release; later content edits do not.

## Data, publishing and media

- `0005_content_publishing_media.sql` is additive: it preserves values/history/legacy flags, widens actor fields to match account email limits and adds independent live snapshots, soft deletion and durable media storage.
- Legacy flags never controlled the website, so the new live snapshots start empty. Existing CMS edits do **not** unexpectedly replace bundled public content. Review and explicitly publish them; the UI treats a legacy flag without a snapshot as a draft.
- `npm run db:seed -- content` inserts absent blocks only. Existing drafts/deleted rows remain untouched. A `seed:baseline` revision retains original content for every registered key, including existing keys, without duplicating baselines on sequential reruns.
- Saving a draft leaves its live snapshot intact. Publish/unpublish/delete/restore operations use optimistic concurrency and transactional audit events. Restoring a version changes the draft, not an existing live snapshot.
- Incompatible legacy values/history open as raw JSON instead of crashing schema forms. Original defaults can be loaded into the form explicitly, retaining the prior value in history when saved.
- Public reads expose only known, valid, published, non-deleted snapshots—never revisions, actors or drafts. Missing/invalid/deleted blocks use original defaults.
- API/browser caches use ETag revalidation, with no stale per-process content cache. Open public tabs also refresh on focus/visibility and every minute.
- Server validation checks shapes, bounds, URLs and placeholders. React escapes plain text. Large content/upload bodies are parsed after authentication/CSRF checks; image bytes are decoded/validated rather than trusted by filename/MIME.
- Images use durable Postgres `bytea` storage, not ephemeral disk. Sharp creates WebP display/thumbnail variants without original metadata. Original bytes are not public. Deleted media remains addressable for safe historical restores; usage checks include drafts, live snapshots and revisions. Plan database backup capacity and move blobs to object storage when volume warrants it.
- Photo/hero image fields support optional per-use crop focus, stored as bounded URL parameters and applied as `object-position`, without altering original files or default layouts.

## One-time rollout — operator action required

No configured production database or Firebase project was migrated/seeded during this task.

1. Back up Postgres. If the database was managed using `db:push`, baseline migration history correctly rather than blindly reapplying initial CREATE TABLE migrations.
2. Apply pending migrations and seed content from `backend/`:
   ```bash
   npm run db:migrate
   npm run db:seed -- content
   ```
3. Deploy the API **first**, using the updated `npm run build:deploy`. It installs/builds `../frontend` before compiling the backend. Include `frontend/dist/index.html` and `frontend/dist/assets/` beside the backend deployment. For root builds, build frontend then backend and ship both outputs.
4. Deploy the frontend with the checked-in `frontend/vercel.json`. `/api/*` still proxies to Render; `/` and known public routes use `/api/site?path=…`. The shell's hashed JS/CSS uses `/api/site-assets/*`, avoiding independent-build asset-hash mismatches. `/admin/*` keeps its SPA route. Adapt the Render destination if the API hostname changes.
5. Set the correct canonical origin in Site settings (HTTP(S) origin, no trailing slash). Review/publish legacy drafts deliberately. Check copy, desktop/mobile navigation, forms, images and SEO page source before announcing the switch.
6. Optionally run `npm run db:seed -- news` to import headlines. No active stored headlines means an empty authoritative cache. This change does not introduce scheduled news refresh.
7. Export/review any unique Firestore edits into Postgres drafts, if present, then disable old Firebase hosting/editor writes and Firestore write rules operationally. Legacy source remains reference-only and is not connected to the React deployment.

Static-only hosting still gets client-side CMS content/head updates; crawler-visible OG tags require equivalent server HTML routing. Public HTML now depends on API-host availability: database read failure can fall back to defaults, but an unavailable API host cannot serve its shell. Provision monitoring accordingly.

## Verification

- Full backend suite: **53 passing**, including the legacy migration and preservation regression.
- Backend/frontend production builds passed; Vite retains its large-chunk warning. No unrelated bundle/design restructuring was attempted.
- Drizzle generation reports **no schema changes**, matching the checked-in snapshot.
- Disposable-Postgres Chromium test passed: schema forms, drafts, publish-to-React/focus refresh, comparison, restore/reorder, delete/fallback/Trash, image upload/picker/crop focus, incompatible legacy recovery, mobile overflow and runtime errors. It also verifies SEO in server HTML before JavaScript, loads the production shell/assets, and smoke-loads public routes. No production data is used.
- The existing admin browser suite also passed (inbox, CSV, content/history, news/calculators, account creation, roles, sessions and mobile navigation). Frontend lint exits successfully with React/compiler advisory warnings; unrelated hook/UI refactors were not included.
- No formal before/after pixel-diff suite or production-host smoke test was performed. Existing layout styles were preserved; responsive behaviour was checked.

## Add a new editable section — developer

1. Add `page.section` to `backend/src/cms/defaults.ts`, with original copy and safe URLs. `ContentBlocks`/`BlockKey` infer its concrete TypeScript type. Shared descriptors generate validation and form fields; add explicit bounds/choices/formats in `catalog.ts` for special invariants.
2. Bind the component with `cmsBlock(key, fallback)` or `cmsValue(key, field, fallback)`. Use `cmsTemplate` for live-value wording and retain numbered placeholders. Read inside render/runtime functions, **not** module-level snapshots.
3. Keep IDs/enums/calculation parameters stable. Use `Picture` for basename-or-URL images, or a direct upload URL for ordinary `<img>` fields, with alt text.
4. Extend `blockPage`/`blockGroup` if needed. Admin forms, search and Create draft derive automatically from the registry.
5. For a new route, add the React route, SEO default/key, server/client SEO path mapping and deployment rewrite. A new layout needs a deployment once; content edits afterwards do not.
6. Add validation/fallback and browser coverage; run builds/tests. Refresh the source map with:
   ```bash
   node --import ./backend/node_modules/tsx/dist/loader.mjs scripts/cms-field-map.mjs
   ```
7. Run the idempotent content seed to insert the new block without replacing editor content. A new registered content key alone does not require a SQL migration; database/shape changes may.

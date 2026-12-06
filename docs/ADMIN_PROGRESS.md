# Admin progress

- Branch `feature/admin-panel` from `update/business-section-ui`. Nothing deployed; no production database touched.
- Backend: `/api/admin` (sign-in, role-scoped lists with search and pagination, status changes, customer credit edits, staff accounts, CMS block drafts and publish, audit log, CSV exports) in `backend/src/admin/`.
- Migration `0006_admin_users_active` adds `admin_users.active` (additive); reverse script `backend/drizzle/rollback/0006_admin_users_active.down.sql`, verified up/down/up on a scratch database.
- Frontend: `/admin` (lazy chunk `AdminApp`) built with shadcn table, pagination, alert and alert-dialog; Vitest suite (11 tests) added via `npm run test`.
- Sidebar: shadcn Sidebar (collapsible to icons, mobile sheet, active links) and Breadcrumb added via the CLI; groups and links follow the requested structure. Team (staff accounts) moved from `/admin/users` to `/admin/team`; `/admin/users` redirects to Registered. Reports, Visitors, News, Calculator values/activity and Panel designs show "Coming soon". Audit log stays reachable at `/admin/audit` but is no longer in the sidebar.
- Checks: backend typecheck and admin tests pass; frontend build, lint and Vitest pass; live smoke test against local Postgres `solvix` passed. Known pre-existing failure: `backend/tests/seed.test.ts` (hero.slides label), untouched by this work.

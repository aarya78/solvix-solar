# Admin Rules

- Project: Solvix Group website (solar EPC). An admin panel already exists at /admin: extend it, never duplicate or break it.
- Admin UI: shadcn/ui only, added via the shadcn CLI. Don't alter public site styles.
- Every list: server-side pagination, search, loading/empty/error states, mobile friendly.
- Enforce roles on the server. Admins see personal data; editors don't. Validate input, keep CSRF, never return password hashes or tokens.
- Log exports, status and account changes. CSV export: admin only, block formula injection.
- Work on a git branch. Migrations additive and reversible. No production database or deploy without my approval.
- Read only the files needed for the task. Don't print whole files. Reply briefly.
- After each task: run type check, lint, build, tests; add 5 lines to docs/ADMIN_PROGRESS.md.

-- Reverses drizzle/0006_admin_users_active.sql. Run manually only; drizzle has no automatic down step.
ALTER TABLE "admin_users" DROP COLUMN IF EXISTS "active";

-- Reverses drizzle/0007_customer_account_status.sql. Run manually only; drizzle has no automatic down step.
ALTER TABLE "customer_accounts" DROP COLUMN IF EXISTS "disabled_at";
ALTER TABLE "customer_accounts" DROP COLUMN IF EXISTS "last_login_at";

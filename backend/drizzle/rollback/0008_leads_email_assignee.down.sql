-- Reverses drizzle/0008_leads_email_assignee.sql. Run manually only; drizzle has no automatic down step.
DROP INDEX IF EXISTS "service_requests_email_idx";
DROP INDEX IF EXISTS "investor_requests_email_idx";
DROP INDEX IF EXISTS "contact_enquiries_email_idx";
ALTER TABLE "service_requests" DROP CONSTRAINT IF EXISTS "service_requests_assignee_id_admin_users_id_fk";
ALTER TABLE "investor_requests" DROP CONSTRAINT IF EXISTS "investor_requests_assignee_id_admin_users_id_fk";
ALTER TABLE "contact_enquiries" DROP CONSTRAINT IF EXISTS "contact_enquiries_assignee_id_admin_users_id_fk";
ALTER TABLE "service_requests" DROP COLUMN IF EXISTS "internal_notes";
ALTER TABLE "service_requests" DROP COLUMN IF EXISTS "assignee_id";
ALTER TABLE "service_requests" DROP COLUMN IF EXISTS "email_normalized";
ALTER TABLE "service_requests" DROP COLUMN IF EXISTS "email";
ALTER TABLE "investor_requests" DROP COLUMN IF EXISTS "internal_notes";
ALTER TABLE "investor_requests" DROP COLUMN IF EXISTS "assignee_id";
ALTER TABLE "investor_requests" DROP COLUMN IF EXISTS "email_normalized";
ALTER TABLE "contact_enquiries" DROP COLUMN IF EXISTS "internal_notes";
ALTER TABLE "contact_enquiries" DROP COLUMN IF EXISTS "assignee_id";
ALTER TABLE "contact_enquiries" DROP COLUMN IF EXISTS "email_normalized";
ALTER TABLE "contact_enquiries" DROP COLUMN IF EXISTS "email";

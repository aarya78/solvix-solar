-- Reverses drizzle/0010_lead_schedule_closed_skipped.sql. Run manually only.
-- PostgreSQL cannot remove a value from an enum. The 'skipped' value stays in request_status.
-- Before dropping columns, move any rows still marked 'skipped' to another status if the value must not be used.
ALTER TABLE "service_requests" DROP COLUMN IF EXISTS "closed_at";
ALTER TABLE "service_requests" DROP COLUMN IF EXISTS "reminder_sent_at";
ALTER TABLE "service_requests" DROP COLUMN IF EXISTS "scheduled_at";
ALTER TABLE "investor_requests" DROP COLUMN IF EXISTS "closed_at";
ALTER TABLE "investor_requests" DROP COLUMN IF EXISTS "reminder_sent_at";
ALTER TABLE "investor_requests" DROP COLUMN IF EXISTS "scheduled_at";
ALTER TABLE "contact_enquiries" DROP COLUMN IF EXISTS "closed_at";
ALTER TABLE "contact_enquiries" DROP COLUMN IF EXISTS "reminder_sent_at";
ALTER TABLE "contact_enquiries" DROP COLUMN IF EXISTS "scheduled_at";

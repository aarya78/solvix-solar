-- Preserve existing accounts and credits; legacy users need secure password provisioning.
ALTER TABLE "customer_accounts" ADD COLUMN "mobile" varchar(16);
--> statement-breakpoint
ALTER TABLE "customer_accounts" ADD COLUMN "password_hash" text;
--> statement-breakpoint
ALTER TABLE "customer_accounts" DROP COLUMN "google_id";

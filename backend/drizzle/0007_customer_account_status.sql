ALTER TABLE "customer_accounts" ADD COLUMN "last_login_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "customer_accounts" ADD COLUMN "disabled_at" timestamp with time zone;
ALTER TABLE "contact_enquiries" ADD COLUMN "email" varchar(200);--> statement-breakpoint
ALTER TABLE "contact_enquiries" ADD COLUMN "email_normalized" varchar(200);--> statement-breakpoint
ALTER TABLE "contact_enquiries" ADD COLUMN "assignee_id" uuid;--> statement-breakpoint
ALTER TABLE "contact_enquiries" ADD COLUMN "internal_notes" text;--> statement-breakpoint
ALTER TABLE "investor_requests" ADD COLUMN "email_normalized" varchar(200);--> statement-breakpoint
ALTER TABLE "investor_requests" ADD COLUMN "assignee_id" uuid;--> statement-breakpoint
ALTER TABLE "investor_requests" ADD COLUMN "internal_notes" text;--> statement-breakpoint
ALTER TABLE "service_requests" ADD COLUMN "email" varchar(200);--> statement-breakpoint
ALTER TABLE "service_requests" ADD COLUMN "email_normalized" varchar(200);--> statement-breakpoint
ALTER TABLE "service_requests" ADD COLUMN "assignee_id" uuid;--> statement-breakpoint
ALTER TABLE "service_requests" ADD COLUMN "internal_notes" text;--> statement-breakpoint
ALTER TABLE "contact_enquiries" ADD CONSTRAINT "contact_enquiries_assignee_id_admin_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "investor_requests" ADD CONSTRAINT "investor_requests_assignee_id_admin_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_assignee_id_admin_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contact_enquiries_email_idx" ON "contact_enquiries" USING btree ("email_normalized");--> statement-breakpoint
CREATE INDEX "investor_requests_email_idx" ON "investor_requests" USING btree ("email_normalized");--> statement-breakpoint
CREATE INDEX "service_requests_email_idx" ON "service_requests" USING btree ("email_normalized");
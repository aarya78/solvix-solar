CREATE TABLE "page_views" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"visitor_id" uuid NOT NULL,
	"path" varchar(200) NOT NULL,
	"referrer_host" varchar(253),
	"utm_source" varchar(100),
	"utm_medium" varchar(100),
	"utm_campaign" varchar(100),
	"utm_term" varchar(100),
	"utm_content" varchar(100),
	"device_type" varchar(16) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tracking_consents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"visitor_id" uuid,
	"decision" varchar(16) NOT NULL,
	"policy_version" varchar(32) NOT NULL,
	"decided_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "visitor_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"visitor_id" uuid NOT NULL,
	"subject_kind" varchar(24) NOT NULL,
	"subject_ref" varchar(64) NOT NULL,
	"email_normalized" varchar(254),
	"email_status" varchar(16) DEFAULT 'unverified' NOT NULL,
	"linked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "page_views_created_idx" ON "page_views" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "page_views_visitor_idx" ON "page_views" USING btree ("visitor_id");--> statement-breakpoint
CREATE INDEX "tracking_consents_decided_idx" ON "tracking_consents" USING btree ("decided_at");--> statement-breakpoint
CREATE INDEX "visitor_links_visitor_idx" ON "visitor_links" USING btree ("visitor_id");--> statement-breakpoint
CREATE INDEX "visitor_links_linked_idx" ON "visitor_links" USING btree ("linked_at");
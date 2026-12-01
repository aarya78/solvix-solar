CREATE TYPE "public"."calculator_kind" AS ENUM('solar', 'wind', 'battery');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('new', 'contacted', 'scheduled', 'closed', 'spam');--> statement-breakpoint
CREATE TYPE "public"."service_kind" AS ENUM('solar', 'electrical', 'electronics', 'bess', 'wind');--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(200) NOT NULL,
	"password_hash" text NOT NULL,
	"display_name" varchar(160),
	"role" varchar(32) DEFAULT 'editor' NOT NULL,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "calculator_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "calculator_kind" NOT NULL,
	"inputs" jsonb NOT NULL,
	"results" jsonb NOT NULL,
	"session_id" varchar(64),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cms_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" varchar(160) NOT NULL,
	"value" jsonb NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"updated_by" varchar(160),
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cms_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" varchar(160) NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" varchar(160),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref" varchar(24) NOT NULL,
	"name" varchar(160) NOT NULL,
	"phone" varchar(32) NOT NULL,
	"interest" varchar(160),
	"message" text,
	"status" "request_status" DEFAULT 'new' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "contact_enquiries_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE TABLE "investor_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref" varchar(24) NOT NULL,
	"name" varchar(160) NOT NULL,
	"organisation" varchar(200),
	"phone" varchar(32) NOT NULL,
	"email" varchar(200),
	"party_type" varchar(80),
	"area_of_interest" varchar(120),
	"ticket_size" varchar(80),
	"meeting_mode" varchar(80),
	"preferred_date" varchar(32),
	"preferred_time" varchar(64),
	"message" text,
	"status" "request_status" DEFAULT 'new' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "investor_requests_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE TABLE "news_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"topic" varchar(48) NOT NULL,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"source" varchar(120),
	"summary" text,
	"published_at" timestamp with time zone,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "panel_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"public_id" varchar(16) NOT NULL,
	"name" varchar(160) NOT NULL,
	"data" jsonb NOT NULL,
	"session_id" varchar(64),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "panel_jobs_public_id_unique" UNIQUE("public_id")
);
--> statement-breakpoint
CREATE TABLE "service_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref" varchar(24) NOT NULL,
	"service" "service_kind" NOT NULL,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"name" varchar(160) NOT NULL,
	"phone" varchar(32) NOT NULL,
	"address" text,
	"preferred_date" varchar(32),
	"urgency" varchar(64),
	"customer_type" varchar(64),
	"message" text,
	"status" "request_status" DEFAULT 'new' NOT NULL,
	"source_url" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "service_requests_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE INDEX "calculator_runs_kind_idx" ON "calculator_runs" USING btree ("kind","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "cms_blocks_key_idx" ON "cms_blocks" USING btree ("key");--> statement-breakpoint
CREATE INDEX "cms_revisions_key_idx" ON "cms_revisions" USING btree ("key","created_at");--> statement-breakpoint
CREATE INDEX "contact_enquiries_created_idx" ON "contact_enquiries" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "investor_requests_created_idx" ON "investor_requests" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "news_items_url_idx" ON "news_items" USING btree ("url");--> statement-breakpoint
CREATE INDEX "news_items_topic_idx" ON "news_items" USING btree ("topic","published_at");--> statement-breakpoint
CREATE INDEX "panel_jobs_session_idx" ON "panel_jobs" USING btree ("session_id","updated_at");--> statement-breakpoint
CREATE INDEX "service_requests_created_idx" ON "service_requests" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "service_requests_status_idx" ON "service_requests" USING btree ("status");
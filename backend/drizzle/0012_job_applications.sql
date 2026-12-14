CREATE TABLE "job_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ref" varchar(24) NOT NULL,
	"name" varchar(160) NOT NULL,
	"phone" varchar(32) NOT NULL,
	"address" text NOT NULL,
	"resume_name" varchar(200) NOT NULL,
	"resume_type" varchar(8) NOT NULL,
	"resume_path" varchar(300) NOT NULL,
	"source_url" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "job_applications_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE INDEX "job_applications_created_idx" ON "job_applications" USING btree ("created_at");
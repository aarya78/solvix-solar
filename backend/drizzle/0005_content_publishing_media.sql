ALTER TABLE "cms_blocks" ADD COLUMN "published_value" jsonb;
--> statement-breakpoint
ALTER TABLE "cms_blocks" ADD COLUMN "published_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "cms_blocks" ADD COLUMN "deleted_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "cms_blocks" ALTER COLUMN "updated_by" TYPE varchar(200);
--> statement-breakpoint
ALTER TABLE "cms_revisions" ALTER COLUMN "updated_by" TYPE varchar(200);
--> statement-breakpoint
-- Legacy flags never controlled the website. Keep the new live snapshot NULL
-- until an administrator explicitly publishes, preserving the current public design/copy.
CREATE TABLE "cms_media" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(200) NOT NULL,
  "alt" varchar(500) DEFAULT '' NOT NULL,
  "mime" varchar(80) NOT NULL,
  "width" integer NOT NULL,
  "height" integer NOT NULL,
  "bytes" integer NOT NULL,
  "original" bytea NOT NULL,
  "image" bytea NOT NULL,
  "thumbnail" bytea NOT NULL,
  "digest" varchar(64) NOT NULL,
  "deleted_at" timestamp with time zone,
  "updated_by" varchar(200) NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "cms_media_name_idx" ON "cms_media" ("name");

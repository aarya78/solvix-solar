ALTER TABLE "news_articles" ADD COLUMN "slug" varchar(100);--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "body" text;--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "seo_title" varchar(70);--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "seo_description" varchar(170);--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "primary_keyword" varchar(100);--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "secondary_keywords" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "tags" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "faqs" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "sources" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "image_alt" varchar(200);--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "cta" jsonb;--> statement-breakpoint
ALTER TABLE "news_articles" ADD COLUMN "content_kind" varchar(24) DEFAULT 'education' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "news_articles_slug_idx" ON "news_articles" USING btree ("slug");
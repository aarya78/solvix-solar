-- Reverses drizzle/0013_news_article_seo.sql. Run manually only; drizzle has no automatic down step.
-- Drops the SEO/body columns (their data is lost) and leaves legacy card rows intact.
DROP INDEX IF EXISTS "news_articles_slug_idx";
ALTER TABLE "news_articles"
  DROP COLUMN IF EXISTS "slug",
  DROP COLUMN IF EXISTS "body",
  DROP COLUMN IF EXISTS "seo_title",
  DROP COLUMN IF EXISTS "seo_description",
  DROP COLUMN IF EXISTS "primary_keyword",
  DROP COLUMN IF EXISTS "secondary_keywords",
  DROP COLUMN IF EXISTS "tags",
  DROP COLUMN IF EXISTS "faqs",
  DROP COLUMN IF EXISTS "sources",
  DROP COLUMN IF EXISTS "image_alt",
  DROP COLUMN IF EXISTS "cta",
  DROP COLUMN IF EXISTS "content_kind";

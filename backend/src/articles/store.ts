import { and, count, desc, eq, ilike, isNotNull, ne, or, type SQL } from 'drizzle-orm'
import { AdminError } from '../admin/store.js'
import { db as productionDb } from '../db/index.js'
import { newsArticles } from '../db/schema.js'
import { articleCategories, publishProblems, type ArticleCategory } from './policy.js'

type ArticleInput = {
  title: string
  description: string
  category: ArticleCategory
  imageUrl: string
  sourceUrl?: string
  published: boolean
  slug?: string
  body?: string
  seoTitle?: string
  seoDescription?: string
  primaryKeyword?: string
  secondaryKeywords?: string[]
  tags?: string[]
  faqs?: { question: string; answer: string }[]
  sources?: { title: string; url: string; verifiedOn?: string }[]
  imageAlt?: string
  cta?: { label: string; href: string } | null
  contentKind?: 'education' | 'company-news'
}

/** Columns that exist only for full articles; empty strings clear optional text. */
const extraFields = (input: Partial<ArticleInput>) => ({
  ...(input.slug !== undefined ? { slug: input.slug || null } : {}),
  ...(input.body !== undefined ? { body: input.body || null } : {}),
  ...(input.seoTitle !== undefined ? { seoTitle: input.seoTitle || null } : {}),
  ...(input.seoDescription !== undefined ? { seoDescription: input.seoDescription || null } : {}),
  ...(input.primaryKeyword !== undefined ? { primaryKeyword: input.primaryKeyword || null } : {}),
  ...(input.secondaryKeywords !== undefined ? { secondaryKeywords: input.secondaryKeywords } : {}),
  ...(input.tags !== undefined ? { tags: input.tags } : {}),
  ...(input.faqs !== undefined ? { faqs: input.faqs } : {}),
  ...(input.sources !== undefined ? { sources: input.sources } : {}),
  ...(input.imageAlt !== undefined ? { imageAlt: input.imageAlt || null } : {}),
  ...(input.cta !== undefined ? { cta: input.cta } : {}),
  ...(input.contentKind !== undefined ? { contentKind: input.contentKind } : {}),
})

const isUniqueViolation = (error: unknown): boolean => {
  const e = error as { code?: string; cause?: unknown } | undefined
  return e?.code === '23505' || (e?.cause !== undefined && isUniqueViolation(e.cause))
}
const slugTaken = () => new AdminError(409, 'That slug is already used by another article. Choose a different one.')

const publicColumns = {
  id: newsArticles.id,
  title: newsArticles.title,
  description: newsArticles.description,
  category: newsArticles.category,
  imageUrl: newsArticles.imageUrl,
  sourceUrl: newsArticles.sourceUrl,
  publishedAt: newsArticles.publishedAt,
  slug: newsArticles.slug,
}

export type PublicArticle = {
  id: string
  title: string
  description: string
  category: string
  imageUrl: string
  sourceUrl: string | null
  publishedAt: Date | null
  slug: string | null
}

const fullColumns = {
  ...publicColumns,
  body: newsArticles.body,
  seoTitle: newsArticles.seoTitle,
  seoDescription: newsArticles.seoDescription,
  primaryKeyword: newsArticles.primaryKeyword,
  secondaryKeywords: newsArticles.secondaryKeywords,
  tags: newsArticles.tags,
  faqs: newsArticles.faqs,
  sources: newsArticles.sources,
  imageAlt: newsArticles.imageAlt,
  cta: newsArticles.cta,
  contentKind: newsArticles.contentKind,
  modifiedAt: newsArticles.updatedAt,
}
export type FullArticle = {
  [K in keyof typeof fullColumns]: (typeof fullColumns)[K]['_']['data']
}

const pattern = (q: string) => `%${q.replace(/[\\%_]/g, '\\$&')}%`

export function createArticleStore(db: typeof productionDb = productionDb) {
  return {
    async listPublished(query: { page: number; pageSize: number; category?: ArticleCategory }) {
      const where = and(
        eq(newsArticles.published, true),
        query.category ? eq(newsArticles.category, query.category) : undefined,
      )
      const offset = (query.page - 1) * query.pageSize
      const [items, [total]] = await Promise.all([
        db.select(publicColumns).from(newsArticles).where(where)
          .orderBy(desc(newsArticles.publishedAt), desc(newsArticles.createdAt))
          .limit(query.pageSize).offset(offset),
        db.select({ total: count() }).from(newsArticles).where(where),
      ])
      return { items, total: total?.total ?? 0, page: query.page, pageSize: query.pageSize }
    },

    /** The newest published articles in each category, for the home page tabs. */
    async recentByCategory(perCategory: number) {
      const result: Record<string, PublicArticle[]> = {}
      for (const category of articleCategories) {
        result[category] = await db.select(publicColumns).from(newsArticles)
          .where(and(eq(newsArticles.published, true), eq(newsArticles.category, category)))
          .orderBy(desc(newsArticles.publishedAt), desc(newsArticles.createdAt))
          .limit(perCategory)
      }
      return result
    },

    async adminList(query: { page: number; pageSize: number; q?: string; status: 'all' | 'published' | 'draft'; category?: ArticleCategory }) {
      const search: SQL | undefined = query.q
        ? or(ilike(newsArticles.title, pattern(query.q)), ilike(newsArticles.description, pattern(query.q)))
        : undefined
      const where = and(
        search,
        query.status === 'all' ? undefined : eq(newsArticles.published, query.status === 'published'),
        query.category ? eq(newsArticles.category, query.category) : undefined,
      )
      const offset = (query.page - 1) * query.pageSize
      const [items, [total]] = await Promise.all([
        db.select().from(newsArticles).where(where)
          .orderBy(desc(newsArticles.updatedAt)).limit(query.pageSize).offset(offset),
        db.select({ total: count() }).from(newsArticles).where(where),
      ])
      return { items, total: total?.total ?? 0, page: query.page, pageSize: query.pageSize }
    },

    /** Public: one published, slugged article, or undefined (drafts are never returned). */
    async getPublishedBySlug(slug: string): Promise<FullArticle | undefined> {
      const [row] = await db.select(fullColumns).from(newsArticles)
        .where(and(eq(newsArticles.slug, slug), eq(newsArticles.published, true), isNotNull(newsArticles.body)))
        .limit(1)
      return row as FullArticle | undefined
    },

    async relatedPublished(slug: string, category: string, limit = 3) {
      const base = and(eq(newsArticles.published, true), isNotNull(newsArticles.slug), isNotNull(newsArticles.body), ne(newsArticles.slug, slug))
      const same = await db.select(publicColumns).from(newsArticles).where(and(base, eq(newsArticles.category, category)))
        .orderBy(desc(newsArticles.publishedAt)).limit(limit)
      if (same.length >= limit) return same
      const more = await db.select(publicColumns).from(newsArticles).where(and(base, ne(newsArticles.category, category)))
        .orderBy(desc(newsArticles.publishedAt)).limit(limit - same.length)
      return [...same, ...more]
    },

    /** Published full articles for the sitemap and the /news indexing decision. */
    async publishedForSitemap() {
      return db.select({ slug: newsArticles.slug, modifiedAt: newsArticles.updatedAt, publishedAt: newsArticles.publishedAt }).from(newsArticles)
        .where(and(eq(newsArticles.published, true), isNotNull(newsArticles.slug), isNotNull(newsArticles.body)))
        .orderBy(desc(newsArticles.publishedAt)) as Promise<{ slug: string; modifiedAt: Date; publishedAt: Date | null }[]>
    },

    async create(input: ArticleInput, actor: string) {
      const now = new Date()
      if (input.published) {
        const problems = publishProblems(input)
        if (problems.length) throw new AdminError(400, problems[0]!)
      }
      if (input.slug && (await db.select({ id: newsArticles.id }).from(newsArticles).where(eq(newsArticles.slug, input.slug)).limit(1)).length) throw slugTaken()
      let rows
      try { rows = await db.insert(newsArticles).values({
        title: input.title,
        description: input.description,
        category: input.category,
        imageUrl: input.imageUrl,
        sourceUrl: input.sourceUrl || null,
        published: input.published,
        publishedAt: input.published ? now : null,
        updatedBy: actor,
        updatedAt: now,
        ...extraFields(input),
      }).returning() } catch (error) { if (isUniqueViolation(error)) throw slugTaken(); throw error }
      return rows[0]!
    },

    async update(id: string, input: Partial<ArticleInput>, actor: string) {
      return db.transaction(async (tx) => {
        const [current] = await tx.select().from(newsArticles).where(eq(newsArticles.id, id)).for('update')
        if (!current) return undefined
        const now = new Date()
        const published = input.published ?? current.published
        const merged = { ...current, ...extraFields(input) }
        if (published) {
          const problems = publishProblems(merged)
          if (problems.length) throw new AdminError(400, problems[0]!)
        }
        if (input.slug && input.slug !== current.slug && (await tx.select({ id: newsArticles.id }).from(newsArticles).where(eq(newsArticles.slug, input.slug)).limit(1)).length) throw slugTaken()
        const publishedAt = published
          ? (current.published ? current.publishedAt : now)
          : null
        const [row] = await tx.update(newsArticles).set({
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
          ...(input.sourceUrl !== undefined ? { sourceUrl: input.sourceUrl || null } : {}),
          ...extraFields(input),
          published,
          publishedAt,
          updatedAt: now,
          updatedBy: actor,
        }).where(eq(newsArticles.id, id)).returning()
        return row
      }).catch((error) => { if (isUniqueViolation(error)) throw slugTaken(); throw error })
    },
  }
}

export type ArticleStore = ReturnType<typeof createArticleStore>
export const articleStore = createArticleStore()

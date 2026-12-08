import { and, count, desc, eq, ilike, or, type SQL } from 'drizzle-orm'
import { db as productionDb } from '../db/index.js'
import { newsArticles } from '../db/schema.js'
import { articleCategories, type ArticleCategory } from './policy.js'

type ArticleInput = {
  title: string
  description: string
  category: ArticleCategory
  imageUrl: string
  sourceUrl?: string
  published: boolean
}

const publicColumns = {
  id: newsArticles.id,
  title: newsArticles.title,
  description: newsArticles.description,
  category: newsArticles.category,
  imageUrl: newsArticles.imageUrl,
  sourceUrl: newsArticles.sourceUrl,
  publishedAt: newsArticles.publishedAt,
}

export type PublicArticle = {
  id: string
  title: string
  description: string
  category: string
  imageUrl: string
  sourceUrl: string | null
  publishedAt: Date | null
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

    async create(input: ArticleInput, actor: string) {
      const now = new Date()
      const [row] = await db.insert(newsArticles).values({
        title: input.title,
        description: input.description,
        category: input.category,
        imageUrl: input.imageUrl,
        sourceUrl: input.sourceUrl || null,
        published: input.published,
        publishedAt: input.published ? now : null,
        updatedBy: actor,
        updatedAt: now,
      }).returning()
      return row!
    },

    async update(id: string, input: Partial<ArticleInput>, actor: string) {
      return db.transaction(async (tx) => {
        const [current] = await tx.select().from(newsArticles).where(eq(newsArticles.id, id)).for('update')
        if (!current) return undefined
        const now = new Date()
        const published = input.published ?? current.published
        const publishedAt = published
          ? (current.published ? current.publishedAt : now)
          : null
        const [row] = await tx.update(newsArticles).set({
          ...(input.title !== undefined ? { title: input.title } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.category !== undefined ? { category: input.category } : {}),
          ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
          ...(input.sourceUrl !== undefined ? { sourceUrl: input.sourceUrl || null } : {}),
          published,
          publishedAt,
          updatedAt: now,
          updatedBy: actor,
        }).where(eq(newsArticles.id, id)).returning()
        return row
      })
    },
  }
}

export type ArticleStore = ReturnType<typeof createArticleStore>
export const articleStore = createArticleStore()

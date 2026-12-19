import { apiBase } from './api'
import { NEWS_TOPICS } from './news'

export type Article = {
  id: string
  title: string
  description: string
  category: string
  imageUrl: string
  sourceUrl: string | null
  publishedAt: string | null
  slug?: string | null
}

export type ArticlePage = { items: Article[]; total: number; page: number; pageSize: number }

export const categoryName = (id: string) => NEWS_TOPICS.find((topic) => topic.id === id)?.name ?? id

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, { credentials: 'same-origin' })
  if (!response.ok) throw new Error(`Could not load updates (${response.status}).`)
  return (await response.json()) as T
}

/** The newest articles in each category, for the home page tabs. */
export async function fetchRecentArticles(perCategory = 3): Promise<Record<string, Article[]>> {
  const body = await getJson<{ categories: Record<string, Article[]> }>(`/api/articles/recent?perCategory=${perCategory}`)
  return body.categories
}

/** One page of published articles, optionally for a single category. */
export function fetchArticles(page: number, category?: string, pageSize = 12): Promise<ArticlePage> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (category) params.set('category', category)
  return getJson<ArticlePage>(`/api/articles?${params.toString()}`)
}

export function formatArticleDate(value: string | null) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export type FullArticle = Article & {
  body: string | null
  seoTitle: string | null
  seoDescription: string | null
  primaryKeyword: string | null
  secondaryKeywords: string[]
  tags: string[]
  faqs: { question: string; answer: string }[]
  sources: { title: string; url: string; verifiedOn?: string }[]
  imageAlt: string | null
  cta: { label: string; href: string } | null
  contentKind: 'education' | 'company-news'
  modifiedAt: string
}

export class ArticleNotFoundError extends Error {}

/** One published article plus related ones. A 404 (draft or unknown slug) throws ArticleNotFoundError. */
export async function fetchArticle(slug: string): Promise<{ article: FullArticle; related: Article[] }> {
  const response = await fetch(`${apiBase}/api/articles/${encodeURIComponent(slug)}`, { credentials: 'same-origin' })
  if (response.status === 404) throw new ArticleNotFoundError('Article not found.')
  if (!response.ok) throw new Error(`Could not load the article (${response.status}).`)
  return (await response.json()) as { article: FullArticle; related: Article[] }
}

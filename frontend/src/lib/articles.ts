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

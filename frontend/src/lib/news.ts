export type NewsItem = { title: string; link: string; date: string; source: string }

export const NEWS_TOPICS = [
  { id: 'solar', name: 'Solar', query: 'solar energy India' },
  { id: 'wind', name: 'Wind', query: 'wind energy India' },
  { id: 'bess', name: 'BESS & Storage', query: 'battery energy storage India' },
  { id: 'schemes', name: 'Schemes', query: 'PM Surya Ghar OR PM-KUSUM solar scheme' },
  { id: 'electrical', name: 'Electrical', query: 'power distribution transformer India' },
  { id: 'lighting', name: 'Lighting', query: 'LED street lighting India' },
] as const

export type Topic = (typeof NEWS_TOPICS)[number]

export const googleNewsUrl = (query: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(
    `${query} when:30d`,
  )}&hl=en-IN&gl=IN&ceid=IN:en`

/** Google News titles end in " - Publisher"; split that off for the card. */
function splitSource(title: string): { title: string; source: string } {
  const parts = title.split(' - ')
  if (parts.length > 1) {
    const source = parts.pop()!
    return { title: parts.join(' - '), source }
  }
  return { title, source: '' }
}

const CACHE_MS = 3 * 60 * 60 * 1000

function readCache(key: string): NewsItem[] | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { t: number; items: NewsItem[] }
    if (Date.now() - parsed.t < CACHE_MS) return parsed.items
  } catch {
    // Blocked or corrupt storage; just refetch.
  }
  return null
}

function writeCache(key: string, items: NewsItem[]) {
  try {
    localStorage.setItem(key, JSON.stringify({ t: Date.now(), items }))
  } catch {
    // Not fatal; the feed simply refetches next visit.
  }
}

/**
 * Headlines for one topic.
 *
 * Prefers the Solvix API, which caches server-side so visitors don't each hit a
 * third-party service. Falls back to the browser-side readers the original site
 * used, so the feed still fills before the API is deployed.
 */
export async function fetchTopicNews(topic: Topic): Promise<NewsItem[]> {
  const cacheKey = `solvixNews:${topic.id}`
  const cached = readCache(cacheKey)
  if (cached) return cached

  // 1. Our own API (server-side cache).
  try {
    const res = await fetch(`/api/news?topic=${encodeURIComponent(topic.id)}`)
    if (res.ok) {
      const items = (await res.json()) as NewsItem[]
      if (Array.isArray(items) && items.length) {
        writeCache(cacheKey, items)
        return items
      }
    }
  } catch {
    // API not reachable yet; fall through to the public readers.
  }

  const rss = googleNewsUrl(topic.query)

  // 2. rss2json
  try {
    const res = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rss)}`,
    )
    const json = (await res.json()) as {
      status: string
      items?: { title: string; link: string; pubDate: string }[]
    }
    if (json.status === 'ok' && json.items?.length) {
      const items = json.items.map((i) => ({
        ...splitSource(i.title),
        link: i.link,
        date: i.pubDate,
      }))
      writeCache(cacheKey, items)
      return items
    }
  } catch {
    // Try the next reader.
  }

  // 3. allorigins raw XML
  try {
    const res = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(rss)}`)
    const xml = new DOMParser().parseFromString(await res.text(), 'text/xml')
    const items = [...xml.querySelectorAll('item')].map((i) => ({
      ...splitSource(i.querySelector('title')?.textContent ?? ''),
      link: i.querySelector('link')?.textContent ?? '',
      date: i.querySelector('pubDate')?.textContent ?? '',
    }))
    if (items.length) {
      writeCache(cacheKey, items)
      return items
    }
  } catch {
    // Nothing worked; the section shows its fallback message.
  }

  return []
}

export function formatNewsDate(value: string): string {
  const d = new Date(value.replace(' ', 'T'))
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

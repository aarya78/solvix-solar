import { Router } from 'express'

export const SITE_ORIGIN = 'https://solvixgroup.in'

/**
 * Static pages. Single source of truth: `frontend/public/sitemap-static.xml` is generated from
 * this list and a test keeps them identical. `/news` is deliberately absent: it joins the
 * sitemap only while at least one article is published (see `renderSitemap`).
 */
export const STATIC_SITEMAP = [
  { path: '/', lastmod: '2026-12-18' },
  { path: '/services', lastmod: '2026-12-19' },
  { path: '/investors', lastmod: '2026-12-18' },
  { path: '/careers', lastmod: '2026-12-18' },
  { path: '/contact', lastmod: '2026-12-14' },
  { path: '/panel-designer', lastmod: '2026-12-18' },
] as const

export interface SitemapArticle { slug: string; modifiedAt: Date }

const day = (d: Date) => d.toISOString().slice(0, 10)
const entry = (loc: string, lastmod: string) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>\n`

export function renderSitemap(articles: SitemapArticle[] = [], origin = SITE_ORIGIN): string {
  const seen = new Set<string>()
  const urls: string[] = []
  const add = (path: string, lastmod: string) => {
    const loc = new URL(path, origin).href
    if (seen.has(loc)) return
    seen.add(loc)
    urls.push(entry(loc, lastmod))
  }
  for (const page of STATIC_SITEMAP) add(page.path, page.lastmod)
  if (articles.length) {
    add('/news', day(articles.reduce((a, b) => (a.modifiedAt > b.modifiedAt ? a : b)).modifiedAt))
    for (const a of articles) add(`/news/${a.slug}`, day(a.modifiedAt))
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('')}</urlset>\n`
}

/** Looks like a complete sitemap (used before trusting any copy of it). */
export function isValidSitemap(xml: string, minUrls = STATIC_SITEMAP.length): boolean {
  return /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(xml)
    && !/<script/i.test(xml) && xml.trimEnd().endsWith('</urlset>')
    && (xml.match(/<loc>/g) ?? []).length >= minUrls
}

/**
 * GET /api/sitemap.xml. Failure behaviour: if the database query fails, the last sitemap this
 * process generated successfully is served (header X-Sitemap-Source: stale); if there is none,
 * respond 503 with a plain-text body. It never returns HTML, an empty urlset, or a sitemap that
 * silently drops articles because of an error.
 */
export function createSitemapRouter(
  publishedArticles: () => Promise<SitemapArticle[]>,
  log: (message: string, error: unknown) => void = (m, e) => console.error(m, e),
) {
  const router = Router()
  let lastGood: { xml: string; at: number } | null = null
  router.get('/', async (_req, res) => {
    try {
      const xml = renderSitemap(await publishedArticles())
      lastGood = { xml, at: Date.now() }
      res.set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=600', 'X-Sitemap-Source': 'fresh' }).send(xml)
    } catch (error) {
      log('sitemap generation failed', error)
      if (lastGood) {
        res.set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=60', 'X-Sitemap-Source': 'stale' }).send(lastGood.xml)
        return
      }
      res.status(503).set({ 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '300' }).send('Sitemap temporarily unavailable.')
    }
  })
  return router
}

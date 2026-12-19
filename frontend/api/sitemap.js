// Vercel function behind https://solvixgroup.in/sitemap.xml (see vercel.json).
//
// Why a function: the sitemap lists published news articles, which live in the API database
// (Render), and that API has had intermittent 502s. Layers, in order:
//   1. the API's fresh sitemap, validated;
//   2. the last good copy kept in this function instance's memory;
//   3. the static page-only sitemap shipped with every deploy (always available from the CDN);
//   4. otherwise a plain 503 with Retry-After (never HTML, never an empty urlset).
// Successful responses are cached at the edge (s-maxage + stale-while-revalidate), so crawlers are
// normally served from the CDN even while the API is down. Fallback responses are cached briefly.
const API_SITEMAP = 'https://solvix-solar.onrender.com/api/sitemap.xml'
const STATIC_SITEMAP = 'https://solvixgroup.in/sitemap-static.xml'
const MIN_URLS = 6

let lastGood = null

export function isValidSitemap(xml) {
  return typeof xml === 'string'
    && /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(xml)
    && !/<script/i.test(xml)
    && xml.trimEnd().endsWith('</urlset>')
    && (xml.match(/<loc>/g) || []).length >= MIN_URLS
}

async function fetchXml(url, ms, fetchImpl) {
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(ms), headers: { accept: 'application/xml' } })
  if (!res.ok) return null
  const xml = await res.text()
  return isValidSitemap(xml) ? xml : null
}

export async function resolveSitemap(fetchImpl = fetch, { apiMs = 8000, staticMs = 5000 } = {}) {
  try {
    const xml = await fetchXml(API_SITEMAP, apiMs, fetchImpl)
    if (xml) { lastGood = xml; return { xml, source: 'api' } }
  } catch { /* fall through to the next layer */ }
  if (lastGood) return { xml: lastGood, source: 'function-memory' }
  try {
    const xml = await fetchXml(STATIC_SITEMAP, staticMs, fetchImpl)
    if (xml) return { xml, source: 'static-fallback' }
  } catch { /* fall through */ }
  return null
}

export function resetForTests() { lastGood = null }

export default async function handler(_req, res, fetchImpl = fetch) {
  const found = await resolveSitemap(fetchImpl)
  if (!found) {
    res.status(503).setHeader('Retry-After', '300')
    res.setHeader('Content-Type', 'text/plain; charset=utf-8').setHeader('Cache-Control', 'no-store')
    res.end('Sitemap temporarily unavailable.')
    return
  }
  res.status(200)
  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', found.source === 'api' ? 'public, s-maxage=900, stale-while-revalidate=86400' : 'public, s-maxage=60')
  res.setHeader('X-Sitemap-Source', found.source)
  res.end(found.xml)
}

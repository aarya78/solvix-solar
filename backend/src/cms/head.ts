import { resolveBlock, type BlockKey } from './catalog.js'
import { seoPages } from './defaults.js'

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )
const jsonScript = (value: unknown) =>
  JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029')
/**
 * Pure head renderer shared by the API (full bootstrap, assets via the API) and
 * the frontend build (static copies for some routes). No server dependencies.
 */
export function renderSiteHead(
  shell: string,
  pathname: string,
  blocks: Partial<Record<BlockKey, unknown>>,
  options: { bootstrap?: boolean; rewriteAssets?: boolean } = {},
) {
  const { bootstrap = true, rewriteAssets = true } = options
  const page = (Object.hasOwn(seoPages, pathname) ? seoPages[pathname as keyof typeof seoPages] : 'notFound') as string
  const seo = resolveBlock(`seo.${page}` as 'seo.home', blocks[`seo.${page}` as BlockKey])
  const settings = resolveBlock('site.settings', blocks['site.settings'])
  const contact = resolveBlock('contact.details', blocks['contact.details'])
  const canonical = new URL(pathname, settings.origin).href
  const meta = (key: string, value: string, property = false) =>
    `<meta ${property ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}" />`
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    meta('description', seo.description),
    meta('robots', seo.noIndex ? 'noindex,follow' : 'index,follow'),
    meta('og:type', 'website', true),
    meta('og:site_name', settings.name, true),
    meta('og:title', seo.ogTitle, true),
    meta('og:description', seo.ogDescription, true),
    meta('og:url', canonical, true),
    meta('og:image', new URL(seo.ogImage, settings.origin).href, true),
    meta('twitter:card', 'summary_large_image'),
    meta('theme-color', settings.themeColor),
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<link rel="icon" href="${escapeHtml(settings.favicon)}" />`,
    `<link rel="apple-touch-icon" href="${escapeHtml(settings.favicon)}" />`,
    `<script type="application/ld+json">${jsonScript({ '@context': 'https://schema.org', '@type': 'LocalBusiness', name: settings.name, description: settings.businessDescription, url: settings.origin, image: seo.ogImage, telephone: [contact.phonePrimary, contact.phoneSecondary], email: contact.email, address: { '@type': 'PostalAddress', streetAddress: settings.streetAddress, addressLocality: settings.locality, addressRegion: settings.region, postalCode: settings.postalCode, addressCountry: settings.country } })}</script>`,
    ...(bootstrap ? [`<script id="svx-cms" type="application/json">${jsonScript(blocks)}</script>`] : []),
  ].join('\n')
  return shell
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(
      /<meta\s+(?:name|property)="(?:description|robots|theme-color|og:[^"]+|twitter:[^"]+)"[\s\S]*?\/>/gi,
      '',
    )
    .replace(/<link\s+rel="(?:canonical|icon|apple-touch-icon)"[^>]*>/gi, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '')
    .replace(/<html lang="[^"]*"/i, `<html lang="${escapeHtml(settings.language)}"`)
    .replace('</head>', `${tags}\n</head>`)
    .replace(/((?:src|href)=")\/assets\/([^" ]+\.(?:js|css))"/g, (m, p, f) => (rewriteAssets ? `${p}/api/site-assets/${f}"` : m))
}

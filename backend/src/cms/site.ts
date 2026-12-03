import { readFile } from 'node:fs/promises'
import { Router } from 'express'
import { fileURLToPath } from 'node:url'
import { isBlockKey, isPublicBlock, resolveBlock, validateBlock, type BlockKey } from './catalog.js'
import type { PublicContentStore } from './store.js'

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
export const siteDist = fileURLToPath(new URL('../../../frontend/dist/', import.meta.url))
export function renderSiteHead(
  shell: string,
  pathname: string,
  blocks: Partial<Record<BlockKey, unknown>>,
) {
  const page =
    (
      {
        '/': 'home',
        '/contact': 'contact',
        '/login': 'login',
        '/account': 'account',
        '/subscription': 'subscription',
        '/tools': 'tools',
        '/panel-designer': 'panelDesigner',
      } as Record<string, string>
    )[pathname] ?? 'notFound'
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
    `<script id="svx-cms" type="application/json">${jsonScript(blocks)}</script>`,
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
    .replace(/((?:src|href)=")\/assets\/([^" ]+\.(?:js|css))"/g, '$1/api/site-assets/$2"')
}
export function createSiteRouter(
  store: Pick<PublicContentStore, 'publishedContent'>,
  readShell = () => readFile(new URL('../../../frontend/dist/index.html', import.meta.url), 'utf8'),
) {
  const router = Router()
  router.get('/', async (req, res) => {
    const path = typeof req.query.path === 'string' ? req.query.path : '/'
    if (!/^\/(?!\/)[^?#\u0000-\u0020\\]{0,500}$/.test(path)) {
      res.status(400).send('Invalid page path')
      return
    }
    let shell: string
    try {
      shell = await readShell()
    } catch {
      res
        .status(503)
        .send(
          'Website build unavailable. Run the frontend production build before starting the API.',
        )
      return
    }
    const blocks: Partial<Record<BlockKey, unknown>> = {}
    try {
      for (const row of await store.publishedContent()) {
        if(!isPublicBlock(row.key))continue
        const parsed = validateBlock(row.key, row.value)
        if (parsed.success && isBlockKey(row.key)) blocks[row.key] = parsed.data
      }
    } catch {
      /* Database outage uses the same original fallback content. */
    }
    const known = [
      '/',
      '/contact',
      '/login',
      '/account',
      '/subscription',
      '/tools',
      '/panel-designer',
    ].includes(path)
    res
      .set('Cache-Control', 'no-cache, max-age=0, must-revalidate')
      .status(known ? 200 : 404)
      .type('html')
      .send(renderSiteHead(shell, path, blocks))
  })
  return router
}

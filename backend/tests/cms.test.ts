import assert from 'node:assert/strict'
import test from 'node:test'
import { blockKeys, contentDefaults, resolveBlock, safeUrl, seoPages, validateBlock, type BlockKey } from '../src/cms/catalog.js'
import { renderSiteHead } from '../src/cms/site.js'
import { imageFocus, imageFocusStyle, withImageFocus } from '../../frontend/src/lib/media.ts'

test('every registered default validates; missing and invalid content safely falls back', () => {
  for (const key of blockKeys) {
    assert.equal(validateBlock(key, contentDefaults[key]).success, true, key)
    assert.deepEqual(resolveBlock(key, undefined), contentDefaults[key], key)
    assert.deepEqual(resolveBlock(key, { broken: true }), contentDefaults[key], key)
  }
  assert.equal(validateBlock('unknown.block', {}).success, false)
  assert.equal(validateBlock('hero.slides', []).success, false)
  const slides = structuredClone(contentDefaults['hero.slides'])
  slides[0]!.heading = ['only one line']
  assert.equal(validateBlock('hero.slides', slides).success, false)
  const duplicate = structuredClone(contentDefaults['hero.slides'])
  duplicate[1]!.id = duplicate[0]!.id
  assert.equal(validateBlock('hero.slides', duplicate).success, false)
  assert.equal(validateBlock('site.settings', { ...contentDefaults['site.settings'], unexpected: 'field' }).success, false)
})

test('URLs, nested media and numbered message placeholders are validated', () => {
  const focused = withImageFocus('/api/media/example/image.webp', { x: 25, y: 75 })
  assert.deepEqual(imageFocus(focused), { x: 25, y: 75 })
  assert.deepEqual(imageFocusStyle(focused), { objectPosition: '25% 75%' })
  assert.equal(withImageFocus(focused, null), '/api/media/example/image.webp')
  assert.equal(safeUrl(focused, true), true)
  assert.equal(safeUrl('/image.webp?focusX=999&focusY=50', true), false)
  assert.equal(imageFocus('/image.webp?focusX=not-a-number&focusY=50'), null)
  const help = structuredClone(contentDefaults['site.panelDesignerText'])
  help.panelText.en.tour[0]![4] = 'invalid[selector'
  assert.equal(validateBlock('site.panelDesignerText', help).success, false)
  for (const url of ['javascript:alert(1)', 'data:text/html,x', 'vbscript:x', '//evil.test', '/\\evil.test', ' https://example.test', 'https://user:password@example.test']) {
    assert.equal(safeUrl(url), false, url)
  }
  for (const url of ['/contact', '/#businesses', 'https://example.test/file.jpg', 'mailto:hello@example.test', 'tel:+917024166025']) {
    assert.equal(safeUrl(url), true, url)
  }
  const nav = structuredClone(contentDefaults['navigation.megaMenus'])
  nav[0]!.links[0]!.href = 'javascript:alert(1)'
  assert.equal(validateBlock('navigation.megaMenus', nav).success, false)
  const hero = structuredClone(contentDefaults['hero.slides'])
  hero[0]!.video.poster = 'data:image/svg+xml,<svg onload="alert(1)"/>'
  assert.equal(validateBlock('hero.slides', hero).success, false)
  const template = structuredClone(contentDefaults['home.contact'])
  template.template_Your_enquiry_has_been_saved = 'Saved without reference'
  assert.equal(validateBlock('home.contact', template).success, false)
})

test('server-rendered SEO and bootstrap use published content and escape HTML/script boundaries', () => {
  const title = 'Edited title </title><script>alert(1)</script>'
  const blocks = {
    'seo.contact': { ...contentDefaults['seo.contact'], title, ogTitle: 'Contact us' },
    'site.settings': contentDefaults['site.settings'],
  }
  const shell = '<html lang="en"><head><title>Old title</title><meta name="description" content="old" /><link rel="canonical" href="old" /><script type="module" src="/assets/index-hash.js"></script></head><body><div id="root"></div></body></html>'
  const html = renderSiteHead(shell, '/contact', blocks)
  assert.match(html, /<title>Edited title &lt;\/title&gt;&lt;script&gt;/)
  assert.match(html, /property="og:title" content="Contact us"/)
  assert.match(html, /href="https:\/\/solvixgroup.in\/contact"/)
  assert.match(html, /src="\/api\/site-assets\/index-hash.js"/)
  assert.equal(html.includes('</title><script>alert(1)</script>'), false)
  assert.equal((html.match(/name="description"/g) ?? []).length, 1)
  assert.match(html, /\\u003c\/script>/)
})

test('indexing policy: public business pages are indexable, private and unknown routes are not', () => {
  const shell = '<html lang="en"><head><title>x</title></head><body></body></html>'
  const robots = (path: string) =>
    renderSiteHead(shell, path, {}).match(/name="robots" content="([^"]+)"/)?.[1]
  const indexable = ['/', '/services', '/investors', '/careers', '/contact', '/privacy', '/panel-designer']
  // /news stays reachable but is noindex until it has original articles
  const excluded = ['/news', '/login', '/account', '/subscription', '/tools', '/not-a-page', '/admin']
  for (const path of indexable) assert.equal(robots(path), 'index,follow', path)
  for (const path of excluded) assert.equal(robots(path), 'noindex,follow', path)
  // every indexable page has its own title and canonical, not the home page's
  const titles = indexable.map((path) => renderSiteHead(shell, path, {}).match(/<title>([^<]*)<\/title>/)?.[1])
  assert.equal(new Set(titles).size, indexable.length)
  assert.match(renderSiteHead(shell, '/news', {}), /rel="canonical" href="https:\/\/solvixgroup.in\/news"/)
  assert.match(renderSiteHead(shell, '/investors', {}), /rel="canonical" href="https:\/\/solvixgroup.in\/investors"/)
})

test('sitemap.xml lists only indexable canonical pages and contains nothing but the protocol elements', async () => {
  const { readFile } = await import('node:fs/promises')
  const xml = await readFile(new URL('../../frontend/public/sitemap-static.xml', import.meta.url), 'utf8')
  assert.equal(/<script/i.test(xml), false, 'no script elements')
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  const entries = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>)?\s*<\/url>/g)]
  assert.equal(entries.length, (xml.match(/<url>/g) ?? []).length, 'every <url> is a well-formed loc/lastmod pair')
  const origin = contentDefaults['site.settings'].origin
  const seen = new Set<string>()
  for (const [, loc, lastmod] of entries) {
    assert.equal(seen.has(loc!), false, `duplicate ${loc}`)
    seen.add(loc!)
    const path = new URL(loc!).pathname
    assert.equal(loc, new URL(path, origin).href, `${loc} is the canonical form`)
    assert.ok(Object.hasOwn(seoPages, path), `${path} is a known public route`)
    const block = contentDefaults[`seo.${seoPages[path as keyof typeof seoPages]}` as BlockKey] as { noIndex: boolean }
    assert.equal(block.noIndex, false, `${path} must not be noindex`)
    assert.match(lastmod ?? '', /^\d{4}-\d{2}-\d{2}$/, `${path} lastmod is a W3C date`)
    assert.ok(lastmod! <= new Date().toISOString().slice(0, 10), `${path} lastmod is not in the future`)
  }
  assert.ok(seen.has(`${origin}/investors`), '/investors is listed')
})

test('stored legacy SEO titles no longer override current defaults, edited ones do', async () => {
  const { applySeoDefaults } = await import('../src/cms/seo-legacy.js')
  const stale = { ...contentDefaults['seo.contact'], title: 'Solvix Group — Powering Tomorrow, Sustainably' }
  const edited = { ...contentDefaults['seo.home'], title: 'Custom home title' }
  const out = applySeoDefaults([{ key: 'seo.contact', value: stale }, { key: 'seo.home', value: edited }, { key: 'nav', value: 1 }])
  assert.deepEqual(out[0]!.value, contentDefaults['seo.contact'])
  assert.deepEqual(out[1]!.value, edited)
  assert.equal(out[2]!.value, 1)
})

test('every superseded /services title is replaced, and a custom services title survives', async () => {
  const { applySeoDefaults } = await import('../src/cms/seo-legacy.js')
  const base = contentDefaults['seo.services']
  for (const title of ['Solar & Electrical Service and Maintenance | Solvix Group', 'Solar O&M & Panel Maintenance in Bhilai | Solvix Group', 'Solar O&M Services & Maintenance in Bhilai | Solvix Group']) {
    const [row] = applySeoDefaults([{ key: 'seo.services', value: { ...base, title } }])
    assert.deepEqual(row!.value, base, title)
  }
  const custom = { ...base, title: 'Our maintenance team', description: 'Edited by an admin' }
  assert.deepEqual(applySeoDefaults([{ key: 'seo.services', value: custom }])[0]!.value, custom)
  // the current default itself is never rewritten into something else
  assert.deepEqual(applySeoDefaults([{ key: 'seo.services', value: base }])[0]!.value, base)
})

test('/news is noindex and absent from the sitemap; indexable pages carry unique titles within 60 chars', async () => {
  const { readFile } = await import('node:fs/promises')
  const xml = await readFile(new URL('../../frontend/public/sitemap-static.xml', import.meta.url), 'utf8')
  assert.equal(contentDefaults['seo.news'].noIndex, true)
  assert.equal(xml.includes('/news'), false)
  const titles = Object.values(seoPages).map((k) => contentDefaults[`seo.${k}` as BlockKey] as { title: string; description: string; noIndex: boolean })
    .filter((b) => !b.noIndex)
  assert.equal(new Set(titles.map((b) => b.title)).size, titles.length)
  for (const b of titles) { assert.ok(b.title.length <= 60, b.title); assert.ok(b.description.length <= 160, b.description) }
})

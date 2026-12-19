import { markdownToHtml } from './markdown.js'
import type { FullArticle } from './store.js'
import type { PageOverride } from '../cms/head.js'

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const abs = (origin: string, path: string) => new URL(path, origin).href

/** Head values, JSON-LD and crawler-readable HTML for one published article. */
export function articlePage(a: FullArticle, origin: string, siteName: string): PageOverride {
  const url = abs(origin, `/news/${a.slug}`)
  const image = abs(origin, a.imageUrl)
  const published = (a.publishedAt ?? a.modifiedAt).toISOString()
  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org', '@type': 'BlogPosting',
      headline: a.title, description: a.seoDescription || a.description, image: [image],
      datePublished: published, dateModified: a.modifiedAt.toISOString(),
      inLanguage: 'en-IN', mainEntityOfPage: { '@type': 'WebPage', '@id': url }, url,
      author: { '@type': 'Organization', name: siteName, url: origin },
      publisher: { '@type': 'Organization', name: siteName, url: origin, logo: { '@type': 'ImageObject', url: abs(origin, '/assets/logo/logo.png') } },
      keywords: [a.primaryKeyword, ...a.secondaryKeywords, ...a.tags].filter(Boolean).join(', '),
      articleSection: a.category,
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: abs(origin, '/') },
        { '@type': 'ListItem', position: 2, name: 'News', item: abs(origin, '/news') },
        { '@type': 'ListItem', position: 3, name: a.title, item: url },
      ],
    },
  ]
  const faqs = a.faqs.length
    ? `<h2>Frequently asked questions</h2>${a.faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}` : ''
  const sources = a.sources.length
    ? `<h2>Sources</h2><ul>${a.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener noreferrer">${esc(s.title)}</a>${s.verifiedOn ? ` (checked ${esc(s.verifiedOn)})` : ''}</li>`).join('')}</ul>` : ''
  return {
    title: a.seoTitle || a.title,
    description: a.seoDescription || a.description,
    noIndex: false,
    ogType: 'article',
    ogImage: image,
    jsonLd,
    rootHtml: `<main><article><h1>${esc(a.title)}</h1><p>${esc(a.description)}</p>${markdownToHtml(a.body ?? '')}${faqs}${sources}</article></main>`,
  }
}

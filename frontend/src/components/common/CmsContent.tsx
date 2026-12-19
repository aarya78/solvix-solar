import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { apiBase } from '@/lib/api'
import {
  cmsBlock,
  cmsVersion,
  setCmsBlocks,
  subscribeCms,
  contentDefaults,
  seoPages,
  type BlockKey,
} from '@/lib/cms'

export function CmsContent({ children }: { children: (version: number) => ReactNode }) {
  const version = useSyncExternalStore(subscribeCms, cmsVersion, cmsVersion)
  const { pathname } = useLocation()
  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const load = async () => {
      try {
        const response = await fetch(`${apiBase}/api/cms`, {
          signal: controller.signal,
          cache: 'no-cache',
        })
        if (!response.ok) return
        const data: unknown = await response.json()
        if (
          active &&
          data &&
          typeof data === 'object' &&
          'blocks' in data &&
          data.blocks &&
          typeof data.blocks === 'object' &&
          !Array.isArray(data.blocks)
        )
          setCmsBlocks(data.blocks as Record<string, unknown>)
      } catch {
        /* Keep validated defaults/last good content when offline. */
      }
    }
    void load()
    const refresh = () => {
      if (document.visibilityState === 'visible') void load()
    }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    const interval = window.setInterval(refresh, 60_000)
    return () => {
      active = false
      controller.abort()
      clearInterval(interval)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [pathname])
  useEffect(() => {
    // News article pages (and the robots directive of /news, which depends on published
    // articles) set their own head; the generic block-based head would mark them noindex.
    if (pathname.startsWith('/news/')) return
    const page = Object.hasOwn(seoPages, pathname) ? seoPages[pathname as keyof typeof seoPages] : 'notFound'
    const key = `seo.${page}` as Extract<BlockKey, `seo.${string}`>
    const seo = cmsBlock(key, contentDefaults[key])
    const settings = cmsBlock('site.settings', contentDefaults['site.settings'])
    const contact = cmsBlock('contact.details', contentDefaults['contact.details'])
    const canonical = new URL(pathname, settings.origin).href
    document.title = seo.title
    document.documentElement.lang = settings.language
    function meta(name: string, content: string, property = false) {
      const attr = property ? 'property' : 'name'
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attr, name)
        document.head.append(element)
      }
      element.content = content
    }
    meta('description', seo.description)
    if (pathname !== '/news') meta('robots', seo.noIndex ? 'noindex,follow' : 'index,follow')
    meta('og:title', seo.ogTitle, true)
    meta('og:description', seo.ogDescription, true)
    meta('og:image', new URL(seo.ogImage, settings.origin).href, true)
    meta('og:url', canonical, true)
    meta('og:site_name', settings.name, true)
    meta('theme-color', settings.themeColor)
    for (const rel of ['icon', 'apple-touch-icon', 'canonical']) {
      const element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
      if (element) element.href = rel === 'canonical' ? canonical : settings.favicon
    }
    const structured = document.head.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"]',
    )
    if (structured)
      structured.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: settings.name,
        description: settings.businessDescription,
        url: settings.origin,
        image: seo.ogImage,
        telephone: [contact.phonePrimary, contact.phoneSecondary],
        email: contact.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: settings.streetAddress,
          addressLocality: settings.locality,
          addressRegion: settings.region,
          postalCode: settings.postalCode,
          addressCountry: settings.country,
        },
      })
  }, [pathname, version])
  return children(version)
}

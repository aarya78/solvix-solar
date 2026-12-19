import { useEffect } from 'react'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el) }
  el.content = content
}

/** Client-side head for routes whose metadata comes from data (the server already sends it on first load). */
export function useDocumentHead(head: { title: string; description: string; canonical: string; robots: string; image?: string } | null) {
  useEffect(() => {
    if (!head) return
    document.title = head.title
    setMeta('name', 'description', head.description)
    setMeta('name', 'robots', head.robots)
    setMeta('property', 'og:title', head.title)
    setMeta('property', 'og:description', head.description)
    setMeta('property', 'og:url', head.canonical)
    if (head.image) setMeta('property', 'og:image', head.image)
    const link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (link) link.href = head.canonical
  }, [head?.title, head?.description, head?.canonical, head?.robots, head?.image]) // eslint-disable-line react-hooks/exhaustive-deps
}

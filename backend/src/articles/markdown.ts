/**
 * Minimal, dependency-free Markdown subset for articles. It parses to a small AST and
 * never passes raw HTML through, so both renderers (HTML for crawlers, React for
 * visitors) are XSS-safe by construction.
 *
 * Supported: `##`/`###` headings, paragraphs, `-`/`*` bullet lists, `1.` numbered lists,
 * **bold**, *italic*, and [text](https://… | /path) links. Everything else is plain text.
 */
export type Inline =
  | { t: 'text'; v: string }
  | { t: 'strong'; c: Inline[] }
  | { t: 'em'; c: Inline[] }
  | { t: 'link'; href: string; c: Inline[] }

export type Block =
  | { t: 'h2' | 'h3'; c: Inline[]; id: string }
  | { t: 'p'; c: Inline[] }
  | { t: 'ul' | 'ol'; items: Inline[][] }

/** Only https links and site paths survive; anything else (javascript:, data:, //host) is dropped to text. */
export function safeHref(href: string): string | null {
  const h = href.trim()
  if (/^https:\/\/[^\s<>"'`]+$/i.test(h)) return h
  if (/^\/(?!\/)[^\s<>"'`\\]*$/.test(h)) return h
  return null
}

export function slugifyHeading(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'section'
}

export function parseInline(src: string): Inline[] {
  const out: Inline[] = []
  let i = 0
  let buf = ''
  const flush = () => { if (buf) { out.push({ t: 'text', v: buf }); buf = '' } }
  while (i < src.length) {
    const rest = src.slice(i)
    let m: RegExpMatchArray | null
    if ((m = rest.match(/^\*\*([^*]+?)\*\*/))) { flush(); out.push({ t: 'strong', c: parseInline(m[1]!) }); i += m[0].length; continue }
    if ((m = rest.match(/^\*([^*\s][^*]*?)\*/))) { flush(); out.push({ t: 'em', c: parseInline(m[1]!) }); i += m[0].length; continue }
    if ((m = rest.match(/^\[([^\]]+)\]\(([^)\s]+)\)/))) {
      const href = safeHref(m[2]!)
      flush()
      if (href) out.push({ t: 'link', href, c: parseInline(m[1]!) })
      else out.push({ t: 'text', v: m[1]! })
      i += m[0].length
      continue
    }
    buf += src[i]
    i++
  }
  flush()
  return out
}

export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: Block[] = []
  const used = new Map<string, number>()
  let para: string[] = []
  let list: { t: 'ul' | 'ol'; items: string[] } | null = null
  const endPara = () => { if (para.length) { blocks.push({ t: 'p', c: parseInline(para.join(' ')) }); para = [] } }
  const endList = () => { if (list) { blocks.push({ t: list.t, items: list.items.map(parseInline) }); list = null } }
  for (const raw of lines) {
    const line = raw.trimEnd()
    let m: RegExpMatchArray | null
    if (!line.trim()) { endPara(); endList(); continue }
    if ((m = line.match(/^(#{1,6})\s+(.+)$/))) {
      endPara(); endList()
      // The page supplies the only H1, so H1 and H2 both become H2 and H3-H6 become H3.
      const t = m[1]!.length <= 2 ? 'h2' : 'h3'
      const text = m[2]!.replace(/[*_`]/g, '')
      const base = slugifyHeading(text)
      const n = (used.get(base) ?? 0) + 1
      used.set(base, n)
      blocks.push({ t, c: parseInline(m[2]!), id: n === 1 ? base : `${base}-${n}` })
      continue
    }
    if ((m = line.match(/^\s*[-*]\s+(.+)$/))) {
      endPara()
      if (list?.t !== 'ul') { endList(); list = { t: 'ul', items: [] } }
      list.items.push(m[1]!)
      continue
    }
    if ((m = line.match(/^\s*\d+[.)]\s+(.+)$/))) {
      endPara()
      if (list?.t !== 'ol') { endList(); list = { t: 'ol', items: [] } }
      list.items.push(m[1]!)
      continue
    }
    if (list && /^\s+\S/.test(raw)) { list.items[list.items.length - 1] += ` ${line.trim()}`; continue }
    endList()
    para.push(line.trim())
  }
  endPara(); endList()
  return blocks
}

const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function inlineHtml(nodes: Inline[]): string {
  return nodes.map((n) => {
    if (n.t === 'text') return esc(n.v)
    if (n.t === 'strong') return `<strong>${inlineHtml(n.c)}</strong>`
    if (n.t === 'em') return `<em>${inlineHtml(n.c)}</em>`
    if (n.t !== 'link') return ''
    const external = n.href.startsWith('https://')
    return `<a href="${esc(n.href)}"${external ? ' rel="noopener noreferrer"' : ''}>${inlineHtml(n.c)}</a>`
  }).join('')
}

export function blocksToHtml(blocks: Block[]): string {
  return blocks.map((b) => {
    if (b.t === 'p') return `<p>${inlineHtml(b.c)}</p>`
    if ('items' in b) return `<${b.t}>${b.items.map((i) => `<li>${inlineHtml(i)}</li>`).join('')}</${b.t}>`
    return `<${b.t} id="${esc(b.id)}">${inlineHtml(b.c)}</${b.t}>`
  }).join('\n')
}

export const markdownToHtml = (source: string) => blocksToHtml(parseMarkdown(source))
export function plainText(nodes: Inline[]): string {
  return nodes.map((n) => (n.t === 'text' ? n.v : plainText(n.c))).join('')
}

/**
 * Articles link to each other. Until a sibling is published its URL would be a 404, so links to
 * /news/<slug> pages that are not live are replaced by their plain text.
 */
export function unlinkMissingArticles(markdown: string, liveSlugs: ReadonlySet<string>): string {
  return markdown.replace(/\[([^\]]+)\]\(\/news\/([a-z0-9-]+)\/?\)/g, (m, text: string, slug: string) => (liveSlugs.has(slug) ? m : text))
}

import { Link } from 'react-router-dom'
import { parseMarkdown, type Block, type Inline } from '../../../../backend/src/articles/markdown'

function inline(nodes: Inline[]): React.ReactNode {
  return nodes.map((n, i) => {
    if (n.t === 'text') return n.v
    if (n.t === 'strong') return <strong key={i}>{inline(n.c)}</strong>
    if (n.t === 'em') return <em key={i}>{inline(n.c)}</em>
    return n.href.startsWith('/')
      ? <Link key={i} to={n.href} className="font-semibold text-blue underline">{inline(n.c)}</Link>
      : <a key={i} href={n.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue underline">{inline(n.c)}</a>
  })
}

/** Renders article Markdown as React elements. No HTML is ever injected, so content cannot run script. */
export function ArticleBody({ markdown }: { markdown: string }) {
  const blocks: Block[] = parseMarkdown(markdown)
  return (
    <div className="flex flex-col gap-5 text-[17px] leading-[1.75] text-body">
      {blocks.map((b, i) => {
        if (b.t === 'p') return <p key={i}>{inline(b.c)}</p>
        if ('items' in b) {
          const Tag = b.t
          return <Tag key={i} className={`${b.t === 'ul' ? 'list-disc' : 'list-decimal'} flex flex-col gap-2 pl-6`}>{b.items.map((item, j) => <li key={j}>{inline(item)}</li>)}</Tag>
        }
        return b.t === 'h2'
          ? <h2 key={i} id={b.id} className="mt-6 scroll-mt-24 font-display text-[clamp(22px,2.6vw,30px)] font-semibold text-ink">{inline(b.c)}</h2>
          : <h3 key={i} id={b.id} className="mt-2 scroll-mt-24 font-display text-[20px] font-semibold text-ink">{inline(b.c)}</h3>
      })}
    </div>
  )
}

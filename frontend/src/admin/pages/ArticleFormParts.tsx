import { ArticleBody } from '@/components/news/ArticleBody'

export const slugify = (text: string) =>
  text.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100)

/** Counter with guidance: green inside the recommended range, amber over it. */
export function Counter({ value, max, min = 0, recommended }: { value: string; max: number; min?: number; recommended: number }) {
  const n = value.length
  const tone = n > max ? 'text-red-600' : n > recommended || (min && n < min && n > 0) ? 'text-amber-600' : 'text-muted-foreground'
  return <span className={`text-xs ${tone}`} aria-live="polite">{n} / {recommended} recommended (max {max})</span>
}

/** How the page may look in search results. Illustrative: Google decides what it shows. */
export function SeoPreview({ title, description, slug }: { title: string; description: string; slug: string }) {
  return (
    <div className="rounded-md border bg-white p-3" aria-label="Search result preview">
      <p className="truncate text-xs text-muted-foreground">solvixgroup.in › news › {slug || 'your-slug'}</p>
      <p className="mt-0.5 line-clamp-1 text-[18px] leading-snug text-[#1a0dab]">{title || 'SEO title appears here'}</p>
      <p className="mt-0.5 line-clamp-2 text-sm text-[#4d5156]">{description || 'The meta description appears here. Aim for about 140 to 160 characters.'}</p>
    </div>
  )
}

export function MarkdownPreview({ value }: { value: string }) {
  return (
    <div className="max-h-[420px] min-h-[220px] overflow-y-auto rounded-md border bg-white p-4" aria-label="Article preview">
      {value.trim() ? <ArticleBody markdown={value} /> : <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>}
    </div>
  )
}

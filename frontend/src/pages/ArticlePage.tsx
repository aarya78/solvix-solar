import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ArticleBody } from '@/components/news/ArticleBody'
import { ArticleCard } from '@/components/news/ArticleCard'
import { Skeleton } from '@/components/ui/skeleton'
import { useDocumentHead } from '@/hooks/useDocumentHead'
import { ArticleNotFoundError, categoryName, fetchArticle, formatArticleDate } from '@/lib/articles'

const ORIGIN = 'https://solvixgroup.in'

export default function ArticlePage() {
  const { slug = '' } = useParams()
  const query = useQuery({ queryKey: ['articles', 'detail', slug], queryFn: () => fetchArticle(slug), retry: (n, e) => !(e instanceof ArticleNotFoundError) && n < 2 })
  const article = query.data?.article
  const missing = query.error instanceof ArticleNotFoundError

  useDocumentHead(article
    ? { title: article.seoTitle || article.title, description: article.seoDescription || article.description, canonical: `${ORIGIN}/news/${article.slug}`, robots: 'index,follow', image: new URL(article.imageUrl, ORIGIN).href }
    : missing ? { title: 'Article not found | Solvix Group', description: 'This article is not available.', canonical: `${ORIGIN}/news/${slug}`, robots: 'noindex,follow' } : null)

  return (
    <>
      <Header />
      <main id="top" className="wrap section-y max-md:!pt-28">
        <nav aria-label="Breadcrumb" className="mb-6 text-[14px] text-sub">
          <Link to="/" className="hover:underline">Home</Link> / <Link to="/news" className="hover:underline">News</Link>
          {article ? <> / <span aria-current="page">{article.title}</span></> : null}
        </nav>

        {query.isPending && <div className="max-w-[760px]"><Skeleton className="h-10 w-full" /><Skeleton className="mt-4 h-5 w-2/3" /><Skeleton className="mt-8 h-64 w-full" /></div>}

        {missing && (
          <div className="max-w-[760px]">
            <h1 className="font-display text-[clamp(28px,3.6vw,42px)] font-semibold text-ink">Article not found</h1>
            <p className="mt-3 text-body">This article is not available. It may have been moved or is not published yet.</p>
            <Link to="/news" className="mt-4 inline-block font-semibold text-blue underline">Back to all news</Link>
          </div>
        )}

        {query.isError && !missing && (
          <div className="max-w-[760px] rounded-lg border border-dashed border-line bg-white p-7 text-sub">
            <p>The article could not be loaded right now.</p>
            <button type="button" className="mt-2 font-semibold text-ink underline" onClick={() => void query.refetch()}>Try again</button>
          </div>
        )}

        {article && (
          <article className="max-w-[760px]">
            <p className="flex flex-wrap items-center gap-x-3 text-[13px] text-sub">
              <b className="font-display text-xs font-semibold tracking-[0.1em] text-blue uppercase">{categoryName(article.category)}</b>
              <time dateTime={article.publishedAt ?? undefined}>Published {formatArticleDate(article.publishedAt)}</time>
              <time dateTime={article.modifiedAt}>Updated {formatArticleDate(article.modifiedAt)}</time>
            </p>
            <h1 className="mt-3 font-display text-[clamp(28px,4vw,44px)] font-semibold leading-[1.12] tracking-tight text-ink">{article.title}</h1>
            <p className="mt-4 text-[18px] leading-relaxed text-body">{article.description}</p>
            <img src={article.imageUrl} alt={article.imageAlt ?? ''} width={1200} height={675} loading="eager" decoding="async" className="mt-7 aspect-[16/9] w-full rounded-lg object-cover" />
            {article.contentKind === 'education' && <p className="mt-3 text-[13px] text-sub">General industry information, not a Solvix project report.</p>}
            <div className="mt-8"><ArticleBody markdown={article.body ?? ''} /></div>

            {article.faqs.length > 0 && (
              <section className="mt-12" aria-labelledby="faq-heading">
                <h2 id="faq-heading" className="font-display text-[clamp(22px,2.6vw,30px)] font-semibold text-ink">Frequently asked questions</h2>
                <div className="mt-4 flex flex-col gap-3">
                  {article.faqs.map((f) => (
                    <details key={f.question} className="rounded-lg border border-line bg-white p-4">
                      <summary className="cursor-pointer font-display text-[17px] font-semibold text-ink">{f.question}</summary>
                      <p className="mt-2 text-[16px] leading-relaxed text-body">{f.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {article.sources.length > 0 && (
              <section className="mt-12" aria-labelledby="sources-heading">
                <h2 id="sources-heading" className="font-display text-[clamp(22px,2.6vw,30px)] font-semibold text-ink">Sources</h2>
                <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-6 text-[16px] text-body">
                  {article.sources.map((s) => (
                    <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue underline">{s.title}</a>{s.verifiedOn ? <span className="text-sub"> (checked {formatArticleDate(s.verifiedOn)})</span> : null}</li>
                  ))}
                </ul>
              </section>
            )}

            {article.cta && (
              <aside className="mt-12 rounded-lg border border-line bg-soft p-6">
                <p className="font-display text-[18px] font-semibold text-ink">Questions about your own site?</p>
                <Link to={article.cta.href.startsWith('/') ? article.cta.href : '/contact'} className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-blue px-5 font-display text-[15px] font-semibold text-white">{article.cta.label}</Link>
              </aside>
            )}
          </article>
        )}

        {query.data && query.data.related.length > 0 && (
          <section className="mt-16" aria-labelledby="related-heading">
            <h2 id="related-heading" className="font-display text-[clamp(22px,2.6vw,30px)] font-semibold text-ink">Related articles</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {query.data.related.map((r) => <ArticleCard key={r.id} article={r} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
      <AskSolvix />
    </>
  )
}

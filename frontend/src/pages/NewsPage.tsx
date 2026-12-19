import { useInfiniteQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ArticleCard } from '@/components/news/ArticleCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchArticles } from '@/lib/articles'
import { NEWS_TOPICS } from '@/lib/news'
import { cn } from '@/lib/utils'

export default function NewsPage() {
  const [category, setCategory] = useState<string>('all')

  const query = useInfiniteQuery({
    queryKey: ['articles', 'list', category],
    queryFn: ({ pageParam }) => fetchArticles(pageParam, category === 'all' ? undefined : category),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page * last.pageSize < last.total ? last.page + 1 : undefined),
  })

  const items = query.data?.pages.flatMap((page) => page.items) ?? []
  const filters = [{ id: 'all', name: 'All' }, ...NEWS_TOPICS.map((topic) => ({ id: topic.id, name: topic.name }))]

  return (
    <>
      <Header />
      <main id="top" className="wrap section-y max-md:!pt-28">
        <h1 className="font-display text-[clamp(30px,4vw,46px)] font-semibold tracking-tight text-ink">Recent Updates</h1>
        <p className="mt-3 max-w-2xl text-body">News and articles from across Solvix Group, newest first.</p>

        <div role="tablist" aria-label="Filter updates by category" className="mt-7 mb-7 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={filter.id === category}
              onClick={() => setCategory(filter.id)}
              className={cn(
                'cursor-pointer rounded-lg border-[1.5px] px-4 py-2 font-display text-[14px] font-semibold transition-colors',
                filter.id === category ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink',
              )}
            >
              {filter.name}
            </button>
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {query.isPending &&
            Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[360px] rounded-lg" />)}

          {query.isError && (
            <div className="col-span-full rounded-lg border border-dashed border-line bg-white p-7 text-sub">
              <p>Updates could not be loaded right now.</p>
              <button type="button" className="mt-2 font-semibold text-ink underline" onClick={() => void query.refetch()}>
                Try again
              </button>
            </div>
          )}

          {!query.isPending && !query.isError && items.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-line bg-white p-7 text-sub">
              No updates in this category yet.
            </div>
          )}

          {!query.isError && items.map((article) => <ArticleCard key={article.id} article={article} />)}
        </div>

        {query.hasNextPage ? (
          <div className="mt-8 flex justify-center">
            <Button variant="outline" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>
              {query.isFetchingNextPage ? 'Loading…' : 'Load more'}
            </Button>
          </div>
        ) : null}
      </main>
      <Footer />
      <AskSolvix />
    </>
  )
}

import { cmsValue } from '@/lib/cms'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { ArticleCard } from '@/components/news/ArticleCard'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchRecentArticles } from '@/lib/articles'
import { NEWS_TOPICS, type Topic } from '@/lib/news'
import { cn } from '@/lib/utils'

/** The newest articles in each category, as cards with image, title and description. */
export function UpdatesSection() {
  const [selectedTopic, setTopic] = useState<Topic>(NEWS_TOPICS[0])
  const topics = cmsValue('home.updates', 'topics', NEWS_TOPICS)
  const topic = topics.find((t) => t.id === selectedTopic.id) ?? topics[0]

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['articles', 'recent'],
    queryFn: () => fetchRecentArticles(3),
    staleTime: 60_000,
  })

  const items = data?.[topic.id] ?? []

  return (
    <Section id="updates" variant="soft">
      <SectionHeading
        eyebrow={cmsValue('home.updates', 'eyebrow_Recent_Updates', 'Recent Updates')}
        title={[cmsValue('home.updates', 'text_Whats_new_in', "What's new in "), cmsValue('home.updates', 'text_Indias_energy_market', "India's energy market.")]}
        lede={cmsValue('home.updates', 'lede_Latest_news_from_across_our', 'Latest news from across our domains.')}
      />

      <Reveal>
        <div role="tablist" aria-label={cmsValue('home.updates', 'aria_label_Update_topics', 'Update topics')} className="mb-7 flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === topic.id}
              onClick={() => setTopic(t)}
              className={cn(
                'cursor-pointer rounded-lg border-[1.5px] px-4.5 py-2.5 font-display text-[14.5px] font-semibold transition-colors',
                t.id === topic.id ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-ink',
              )}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="grid min-h-[220px] gap-4 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {isPending &&
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[340px] rounded-lg" />)}

          {isError && (
            <div className="col-span-full rounded-lg border border-dashed border-line bg-white p-7 text-sub">
              <p>Updates could not be loaded right now.</p>
              <button type="button" className="mt-2 font-semibold text-ink underline" onClick={() => void refetch()}>
                Try again
              </button>
            </div>
          )}

          {!isPending && !isError && items.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-line bg-white p-7 text-sub">
              No {topic.name} updates yet. New articles appear here as soon as they are published.
            </div>
          )}

          {!isPending && !isError && items.map((article) => <ArticleCard key={article.id} article={article} />)}
        </div>

        <p className="mt-6">
          <Link to="/news" className="font-semibold text-ink underline-offset-4 hover:underline">
            See all updates
          </Link>
        </p>
      </Reveal>
    </Section>
  )
}

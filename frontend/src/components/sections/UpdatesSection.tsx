import { cmsValue } from '@/lib/cms'
﻿import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Skeleton } from '@/components/ui/skeleton'
import {
  fetchTopicNews,
  formatNewsDate,
  googleNewsUrl,
  NEWS_TOPICS,
  type Topic,
} from '@/lib/news'
import { cn } from '@/lib/utils'

export function UpdatesSection() {
  const [selectedTopic, setTopic] = useState<Topic>(NEWS_TOPICS[0])
  const topics=cmsValue('home.updates','topics',NEWS_TOPICS)
  const topic=topics.find(t=>t.id===selectedTopic.id)??topics[0]

  const { data, isPending } = useQuery({
    queryKey: ['news', topic.id],
    queryFn: () => fetchTopicNews(topic),
    staleTime: 0,
    refetchInterval: 60_000,
  })

  const items = data?.slice(0, 6) ?? []

  return (
    <Section id="updates" variant="soft">
      <SectionHeading
        eyebrow={cmsValue("home.updates", "eyebrow_Recent_Updates", "Recent Updates")}
        title={[cmsValue("home.updates", "text_Whats_new_in", "What's new in "), cmsValue("home.updates", "text_Indias_energy_market", "India's energy market.")]}
        lede={cmsValue("home.updates", "lede_Latest_news_from_across_our", "Latest news from across our domains, refreshed automatically from leading Indian publications.")}
      />

      <Reveal>
        <div role="tablist" aria-label={cmsValue("home.updates", "aria_label_Update_topics", "Update topics")} className="mb-7 flex flex-wrap gap-2">
          {topics.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === topic.id}
              onClick={() => setTopic(t)}
              className={cn(
                'cursor-pointer rounded-full border-[1.5px] px-4.5 py-2.5 font-display text-[14.5px] font-semibold transition-colors',
                t.id === topic.id
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-white text-ink hover:border-ink',
              )}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="grid min-h-[220px] gap-4 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {isPending &&
            Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="min-h-[150px] rounded-lg" />
            ))}

          {!isPending && items.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-line bg-white p-7 text-sub">
              <b className="text-ink">
                {cmsValue("home.updates", "text_Live", "Live ")}{topic.name} {cmsValue("home.updates", "text_news_appears_here_on_the", " news appears here on the Solvix website.")}</b>
              <br />
              {cmsValue("home.updates", "text_This_preview_cant_reach_news", "This preview can't reach news sources.")}{' '}
              <a
                href={`https://news.google.com/search?q=${encodeURIComponent(
                  topic.query,
                )}&hl=en-IN&gl=IN&ceid=IN:en`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold"
              >
                {cmsValue("home.updates", "text_See_the_latest", "See the latest ")}{topic.name} {cmsValue("home.updates", "text_news", " news →")}</a>
            </div>
          )}

          {!isPending &&
            items.map((item) => (
              <a
                key={item.link}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col gap-2.5 rounded-lg border border-line bg-white p-5.5 text-ink no-underline transition-[box-shadow,border-color] duration-200 hover:border-transparent hover:shadow-[0_14px_30px_rgba(10,27,51,0.08)]"
              >
                <span className="flex justify-between gap-2.5 text-[12.5px] text-sub">
                  <b className="font-display text-xs font-semibold tracking-[0.1em] text-blue uppercase">
                    {topic.name}
                  </b>
                  <span>{formatNewsDate(item.date)}</span>
                </span>
                <h3 className="text-[17px] leading-[1.4] font-semibold">{item.title}</h3>
                <span className="mt-auto inline-flex items-center gap-1 text-[13.5px] text-sub">
                  {item.source}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
        </div>

        <p className="mt-4 text-[13px] text-sub">
          {cmsValue("home.updates", "text_Headlines_link_to_the_original", "Headlines link to the original publisher. Solvix is not responsible for third-party content.")}{' '}
          <a
            href={googleNewsUrl(topic.query)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium"
          >
            {cmsValue("home.updates", "text_Source_feed", "Source feed")}</a>
        </p>
      </Reveal>
    </Section>
  )
}

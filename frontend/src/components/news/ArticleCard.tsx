import { Link } from 'react-router-dom'
import { formatArticleDate, categoryName, type Article } from '@/lib/articles'

const cardClass =
  'flex h-full flex-col gap-3 rounded-lg border border-line bg-white p-4 text-ink no-underline transition-[box-shadow,border-color] duration-200 hover:border-transparent hover:shadow-[0_14px_30px_rgba(10,27,51,0.08)]'

/** Image, title and description. Full articles open /news/:slug; older cards open their source in a new tab. */
export function ArticleCard({ article }: { article: Article }) {
  const body = (
    <>
      <div className="aspect-[16/9] w-full overflow-hidden rounded-md bg-soft">
        <img src={article.imageUrl} alt="" loading="lazy" className="size-full object-cover" />
      </div>
      <span className="flex items-center justify-between gap-2 text-[12.5px] text-sub">
        <b className="font-display text-xs font-semibold tracking-[0.1em] text-blue uppercase">{categoryName(article.category)}</b>
        <span>{formatArticleDate(article.publishedAt)}</span>
      </span>
      <h3 className="text-[17px] leading-[1.4] font-semibold">{article.title}</h3>
      <p className="text-[14.5px] leading-relaxed text-body">{article.description}</p>
    </>
  );
  if (article.slug) return <Link to={`/news/${article.slug}`} className={cardClass}>{body}</Link>
  return article.sourceUrl ? (
    <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" className={cardClass}>{body}</a>
  ) : (
    <article className={cardClass}>{body}</article>
  );
}

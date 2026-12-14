import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export type StackCard = {
  tag: string
  title: string
  text: string
  points?: string[]
  color: string
  ink: string
  href?: string
  linkLabel?: string
  /** A page to show inside the card instead of the text layout. */
  src?: string
}

const TILT = 9
const SKEW = 1
const SHRINK = 0.035
const LIFT = 10
const DISTANCE = 0.7
const FOLLOW = 0.16
const START = 0.4

const clamp = (n: number) => Math.min(1, Math.max(0, n))

export function SideStackCards({ cards, from = 'alternate' }: {
  cards: readonly StackCard[]
  from?: 'alternate' | 'left' | 'right'
}) {
  const reducedMotion = useReducedMotion()
  const root = useRef<HTMLElement>(null)
  const count = cards.length

  useEffect(() => {
    const section = root.current
    const stage = section?.querySelector<HTMLElement>('[data-stage]')
    if (!section || !stage) return
    const cardEls = Array.from(section.querySelectorAll<HTMLElement>('[data-card]'))
    const wordEls = cardEls.map((el) => Array.from(el.querySelectorAll<HTMLElement>('[data-word]')))
    const fadeEls = cardEls.map((el) => Array.from(el.querySelectorAll<HTMLElement>('[data-fade]')))
    const sides = cardEls.map((_, i) => (from === 'alternate' ? (i % 2 === 0 ? 1 : -1) : from === 'left' ? -1 : 1))

    // Writes one transform per card from the pinned progress, 0 to 1.
    const paint = (p: number) => {
      const landed = cardEls.map((_, i) => clamp(p * count - i + START))
      const width = stage.clientWidth
      cardEls.forEach((el, i) => {
        const c = landed[i]!
        let above = 0
        for (let j = i + 1; j < count; j++) above += landed[j]!
        const side = sides[i]!
        const x = side * (1 - c) * width * 0.7
        const ry = side * TILT * (1 - c)
        const rz = SKEW * (i % 2 ? -1 : 1) * c
        el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${-above * LIFT}px, 0) perspective(1400px) rotateY(${ry}deg) rotate(${rz}deg) scale(${1 - above * SHRINK})`
        el.style.opacity = String(clamp(c * 4))
        el.style.zIndex = String(i + 1)
        const words = wordEls[i]!
        words.forEach((word, k) => {
          const v = clamp((c - (k / words.length) * 0.4) / 0.6)
          word.style.transform = `translate3d(0, ${(1 - v) * 110}%, 0)`
          word.style.opacity = String(v)
        })
        fadeEls[i]!.forEach((item) => {
          const v = clamp((c - 0.35) * 2.2)
          item.style.opacity = String(v)
          item.style.transform = `translate3d(0, ${(1 - v) * 12}px, 0)`
        })
      })
    }

    if (reducedMotion) {
      paint(1)
      return
    }

    const read = () => {
      const range = section.offsetHeight - stage.offsetHeight
      return range > 0 ? clamp(-section.getBoundingClientRect().top / range) : 0
    }
    let target = read()
    let current = target
    let frame = 0
    const tick = () => {
      current += (target - current) * FOLLOW
      paint(current)
      frame = Math.abs(target - current) > 0.0005 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      target = read()
      if (!frame) frame = requestAnimationFrame(tick)
    }
    paint(current)
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    return () => {
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', kick)
      cancelAnimationFrame(frame)
    }
  }, [count, from, reducedMotion])

  return (
    <section
      ref={root}
      className="relative"
      style={reducedMotion ? undefined : { height: `${(count * DISTANCE + 1) * 100}dvh` }}
    >
      <div data-stage className={reducedMotion ? 'relative h-dvh min-h-[560px]' : 'sticky top-0 h-dvh min-h-[560px] overflow-hidden'}>
        {cards.map((card, i) => {
          const words = card.title.split(' ').filter(Boolean)
          return (
            <article
              key={card.title}
              data-card
              className={cn(
                'absolute top-[calc(50%+2.75rem)] left-1/2 flex w-[min(92vw,1100px)] flex-col justify-between gap-6 rounded-2xl shadow-xl',
                card.src ? 'h-[min(500px,62dvh)] overflow-hidden' : 'min-h-[min(440px,62dvh)] p-7 md:p-10',
              )}
              style={{ backgroundColor: card.src ? undefined : card.color, color: card.ink, zIndex: i + 1 }}
            >
              {card.src ? (
                <iframe src={card.src} title={card.title} loading="lazy" className="block size-full border-0 bg-white" />
              ) : (
              <>
              <p data-fade className="font-display text-xs font-semibold tracking-[0.12em] uppercase">{card.tag}</p>
              <div>
                <h3 className="font-display text-[clamp(22px,3vw,36px)] leading-[1.15] font-semibold [color:inherit]">
                  {words.map((word, k) => (
                    <span key={k}>
                      <span className="inline-block overflow-hidden pb-1 align-top">
                        <span data-word className="inline-block">{word}</span>
                      </span>
                      {' '}
                    </span>
                  ))}
                </h3>
                <p data-fade className="mt-3 text-[15px] opacity-80">{card.text}</p>
              </div>
              <div data-fade className="flex flex-wrap gap-2">
                {card.points?.map((point) => (
                  <span key={point} className="rounded-full border border-current/30 px-3 py-1 text-xs">{point}</span>
                ))}
              </div>
              {card.href && (
                <a
                  data-fade
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 self-start font-display text-[15px] font-semibold no-underline underline-offset-4 hover:underline"
                >
                  {card.linkLabel}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              )}
              </>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

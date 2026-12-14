import { cmsBlock, cmsValue } from '@/lib/cms'
import { useReducedMotion } from 'motion/react'
import { Play } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { HERO_SLIDES } from '@/data/heroSlides'
import { imageFocusStyle } from '@/lib/media'
import { cn } from '@/lib/utils'
import './hero/theme.css'

type Slide = typeof HERO_SLIDES[number]

// Each slide takes LENGTH screens of scroll; the last OVERLAP of a step is the clip change.
const LENGTH = 1.1
const OVERLAP = 0.55
const TRANSITION: 'wipe' | 'blinds' = 'wipe'
const ANGLE = 20
const BLINDS = 6
const TINT = 0.3
const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-navy-900'

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function HeroSection() {
  const reducedMotion = useReducedMotion()
  const slides: readonly Slide[] = cmsBlock("hero.slides", HERO_SLIDES)
  const count = slides.length
  const root = useRef<HTMLElement>(null)
  const status = useRef<HTMLParagraphElement>(null)

  // Scroll position drives everything; the handler writes styles directly so
  // no React state changes on each frame.
  useEffect(() => {
    const element = root.current
    const stage = element?.querySelector<HTMLElement>('[data-stage]')
    const statusEl = status.current
    if (!element || !stage || !statusEl) return
    const medias = Array.from(element.querySelectorAll<HTMLElement>('[data-media]'))
    const videos = medias.map((media) => media.querySelector('video'))
    const contents = Array.from(element.querySelectorAll<HTMLElement>('[data-content]'))
    const words = Array.from(element.querySelectorAll<HTMLElement>('[data-word]'))
    const roll = element.querySelector<HTMLElement>('[data-roll]')
    const marker = element.querySelector<HTMLElement>('[data-marker]')
    const progress = element.querySelector<HTMLElement>('[data-progress]')
    const steps = count - 1
    const focusOf = (i: number) => slides[i]?.focus ?? [50, 50]
    let rest = -1

    const paint = () => {
      const range = element.offsetHeight - stage.offsetHeight
      const p = range > 0 ? clamp(-element.getBoundingClientRect().top / range) : 0
      const f = p * steps
      const idx = Math.min(Math.floor(f), Math.max(0, steps - 1))
      const local = f - idx
      const to = Math.min(idx + 1, count - 1)
      const mix = to === idx ? 0 : clamp((local - (1 - OVERLAP)) / OVERLAP)
      const t = idx + mix

      medias.forEach((el, i) => {
        const isTo = i === to && mix > 0
        el.style.visibility = isTo || i === idx ? 'visible' : 'hidden'
        el.style.zIndex = isTo ? '2' : i === idx ? '1' : '0'
        el.style.clipPath = ''
        el.style.maskImage = ''
        el.style.opacity = ''
        if (!isTo) return
        if (reducedMotion) {
          el.style.opacity = String(mix)
        } else if (TRANSITION === 'wipe') {
          const x = mix * (100 + ANGLE)
          el.style.clipPath = `polygon(0 0, ${x}% 0, ${x - ANGLE}% 100%, 0 100%)`
        } else {
          const band = 100 / BLINDS
          const cut = band * mix
          el.style.maskImage = `repeating-linear-gradient(to bottom, #000 0 ${cut}%, transparent ${cut}% ${band}%)`
        }
      })

      // Each clip plays from its start when its step begins, and stops once the step leaves.
      const playing = new Set([idx, mix > 0 ? to : idx])
      videos.forEach((video, i) => {
        if (!video) return
        if (reducedMotion || !playing.has(i)) {
          video.pause()
          return
        }
        if (video.paused) {
          video.currentTime = 0
          void video.play().catch(() => {})
        }
      })

      contents.forEach((el, i) => {
        const v = clamp(1 - Math.abs(t - i))
        el.style.opacity = String(v)
        el.inert = v < 0.5
      })
      words.forEach((el) => {
        const i = Number(el.dataset.slide)
        const k = Number(el.dataset.k)
        const w = clamp((1 - Math.abs(t - i)) * 1.6 - k * 0.12)
        el.style.transform = reducedMotion ? '' : `translate3d(0, ${(1 - w) * 110}%, 0)`
        el.style.opacity = String(w)
      })

      if (roll) roll.style.transform = `translate3d(0, ${-t}em, 0)`
      if (progress) progress.style.transform = `scaleY(${p})`
      if (marker) {
        const [ax, ay] = focusOf(idx)
        const [bx, by] = focusOf(to)
        marker.style.left = `${lerp(ax, bx, mix)}%`
        marker.style.top = `${lerp(ay, by, mix)}%`
      }

      const current = mix < 0.5 ? idx : to
      if (current !== rest) {
        rest = current
        statusEl.textContent = `${current + 1} of ${count}: ${slides[current]!.eyebrow}`
      }
    }

    let frame = 0
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0
        paint()
      })
    }
    paint()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      videos.forEach((video) => video?.pause())
    }
  }, [slides, count, reducedMotion])

  return (
    <section
      ref={root}
      aria-label={cmsValue("home.hero", "aria_label_Solvix_Group_highlights", "Solvix Group highlights")}
      className="relative bg-navy-900 text-white"
      style={{ height: `${((count - 1) * LENGTH + 1) * 100}dvh` }}
    >
      <div data-stage className="sticky top-0 h-dvh min-h-[560px] w-full overflow-hidden">
        {slides.map((slide, index) => (
          <div key={slide.id} data-media={index} aria-hidden="true" className="absolute inset-0">
            <video
              muted
              playsInline
              loop
              preload="metadata"
              poster={slide.video.poster}
              tabIndex={-1}
              style={imageFocusStyle(slide.video.poster)}
              className="size-full scale-[1.06] object-cover"
            >
              <source src={slide.video.webm} type="video/webm" />
              <source src={slide.video.mp4} type="video/mp4" />
            </video>
          </div>
        ))}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-3 bg-gold mix-blend-color" style={{ opacity: TINT }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-navy-900/40 md:bg-navy-900/30" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-navy-900/90 via-navy-900/50 to-transparent" />

        <div aria-hidden="true" data-marker className="pointer-events-none absolute z-25 hidden size-12 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold md:block">
          <span className="absolute inset-x-0 top-1/2 h-px bg-gold" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-gold" />
        </div>

        {slides.map((slide, index) => {
          const plain = slide.heading[0].split(' ').filter(Boolean).map((text) => ({ text, bold: false }))
          const bold = slide.heading[1].split(' ').filter(Boolean).map((text) => ({ text, bold: true }))
          const parts = [...plain, ...bold]
          return (
            <div key={slide.id} data-content={index} aria-roledescription="slide" aria-label={`${index + 1} of ${count}: ${slide.eyebrow}`} className="pointer-events-none absolute inset-0 z-20" style={{ opacity: index === 0 ? 1 : 0 }}>
              <div className="wrap flex h-full flex-col justify-center pt-20 pb-48 md:pb-24">
                <div className="pointer-events-auto w-full md:max-w-[56%] lg:max-w-[58%]">
                  <h1 className="font-display text-[clamp(30px,8.7vw,76px)] leading-[1.06] font-light tracking-[-0.025em] text-white md:text-[clamp(40px,5.4vw,76px)]">
                    {parts.map((part, k) => (
                      <span key={k}>
                        <span className="inline-block overflow-hidden pb-1 align-top">
                          <span data-word data-slide={index} data-k={k} className={cn('inline-block', part.bold && 'font-bold')}>
                            {part.text}
                          </span>
                        </span>
                        {' '}
                      </span>
                    ))}
                  </h1>
                  <p className="mt-4 max-w-[45ch] text-sm leading-relaxed text-white/90 md:text-base lg:text-lg">{slide.body}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4 md:mt-8">
                    <Button asChild className={cn('rounded-lg bg-white px-6 py-6 text-sm text-navy-900 hover:bg-white/90 md:text-[15px]', FOCUS)}>
                      <a href={slide.cta.href}>{slide.cta.label}</a>
                    </Button>
                    {slide.secondary && <a href={slide.secondary.href} className={cn('group inline-flex items-center gap-2 rounded-full font-display text-sm font-semibold text-white no-underline md:gap-3 md:text-[15px]', FOCUS)}>
                      <span className="grid size-10 place-items-center rounded-full border border-white/60 transition-colors group-hover:border-gold group-hover:bg-white/10 motion-reduce:transition-none md:size-11"><Play className="size-3.5 fill-current" aria-hidden="true" /></span>
                      {slide.secondary.label}
                    </a>}
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        <div aria-hidden="true" className="pointer-events-none absolute top-20 right-6 z-30 md:top-auto md:right-10 md:bottom-10">
          <div className="font-display text-[clamp(64px,9vw,140px)] leading-none font-light tabular-nums text-white/90">
            <div className="h-[1em] overflow-hidden">
              <div data-roll className="will-change-transform">
                {slides.map((_, i) => (
                  <div key={i} className="h-[1em]">{String(i + 1).padStart(2, '0')}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute top-1/2 right-6 z-30 h-40 w-px -translate-y-1/2 bg-white/20 md:right-10">
          <div data-progress className="absolute inset-0 origin-top bg-gold" />
        </div>
      </div>
      <p ref={status} className="sr-only" aria-live="polite" aria-atomic="true" />
    </section>
  )
}

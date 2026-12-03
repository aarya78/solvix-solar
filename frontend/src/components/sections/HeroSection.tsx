import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
import { CmsImage } from '@/components/common/CmsImage'
import { imageFocusStyle } from '@/lib/media'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { HERO_SLIDES } from '@/data/heroSlides'
import { cn } from '@/lib/utils'
import './hero/theme.css'

// Config: content and every destination remain in the existing typed data source.
type Slide = typeof HERO_SLIDES[number]
const AUTOPLAY_MS = 7_000
const SWEEP_SECONDS = 0.9
const ARC_PATH = 'M 20 76 Q 140 -18 260 76'
const RING_LENGTH = 2 * Math.PI * 11
const FOCUS = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-navy-900'

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  return reduced
}

// Only geometry is inline; colors and visual styling use Tailwind utilities.
function panelPosition(slot: number) {
  return { x: slot * 74, y: slot * 20, z: -slot * 145, scale: 1 - slot * 0.09, rotationY: -22 }
}

function DepthStack({ slides, activeIndex, locked, onSelect }: {
  slides: readonly Slide[]
  activeIndex: number
  locked: boolean
  onSelect: (index: number) => void
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 hidden md:block motion-reduce:hidden" aria-label={cmsValue("home.hero", "aria_label_Upcoming_slides", "Upcoming slides")}>
      <div className="wrap relative h-full">
        <div data-stack-parallax className="absolute top-1/2 right-[12%] h-[300px] w-[225px] -translate-y-1/2 [perspective:1400px] lg:right-[8%] lg:h-[390px] lg:w-[290px] xl:h-[430px] xl:w-[320px]">
          <div className="relative size-full [transform-style:preserve-3d]">
            {slides.map((slide, index) => {
              const distance = (index - activeIndex + slides.length) % slides.length
              const visible = distance >= 1 && distance <= 3
              const slot = Math.max(0, distance - 1)
              const p = panelPosition(slot)
              return (
                <button
                  key={slide.id}
                  type="button"
                  data-panel-index={index}
                  aria-label={cmsTemplate("home.hero", "template_Go_to_slide_0_1", "Go to slide {0}: {1}", [index + 1, slide.eyebrow])}
                  aria-hidden={!visible}
                  aria-disabled={locked}
                  tabIndex={visible ? 0 : -1}
                  onClick={() => onSelect(index)}
                  className={cn(
                    'pointer-events-auto absolute inset-0 cursor-pointer overflow-hidden rounded-2xl border border-gold/40 bg-white/5 text-left shadow-2xl backdrop-blur-md',
                    !visible && 'invisible pointer-events-none',
                    distance === 3 && 'hidden lg:block',
                    FOCUS,
                  )}
                  style={{
                    transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px) rotateY(${p.rotationY}deg) scale(${p.scale})`,
                    opacity: visible ? 1 - slot * 0.24 : 0,
                    zIndex: slides.length - distance,
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-900" />
                  {/* Posters avoid decoding four videos at once and load only near the viewport. */}
                  <CmsImage src={slide.video.poster} alt={cmsValue("home.hero", "alt_copy", "")} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 size-full object-cover opacity-85" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 lg:p-7">
                    <span className="mb-3 block text-xs font-semibold tracking-[0.2em] text-gold">{String(index + 1).padStart(2, '0')}</span>
                    <span className="block font-display text-lg leading-snug font-light text-white lg:text-2xl">
                      {slide.heading[0]}<b className="block font-bold">{slide.heading[1]}</b>
                    </span>
                    <span className="mt-4 block text-xs text-white/75">{cmsValue("home.hero", "text_Explore_this_story", "Explore this story ")}<span aria-hidden="true">{cmsValue("home.hero", "text_copy", "↗")}</span></span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

// Arc/orb: move by actual path length, not an approximation of the SVG curve.
function ArcNav({ activeIndex, slides, reducedMotion, locked, onSelect }: {
  activeIndex: number
  slides: readonly Slide[]
  reducedMotion: boolean
  locked: boolean
  onSelect: (index: number) => void
}) {
  const root = useRef<HTMLDivElement>(null)
  const previousIndex = useRef(activeIndex)
  const denominator = Math.max(1, slides.length - 1)

  useGSAP(() => {
    const path = root.current?.querySelector<SVGPathElement>('[data-arc-track]')
    const fill = root.current?.querySelector<SVGPathElement>('[data-arc-fill]')
    const orb = root.current?.querySelector<SVGGElement>('[data-orb]')
    if (!path || !fill || !orb) return
    const length = path.getTotalLength()
    root.current!.querySelectorAll<HTMLElement>('[data-arc-node]').forEach((node, index) => {
      const point = path.getPointAtLength(length * index / denominator)
      gsap.set(node, { left: `${point.x / 2.8}%`, top: `${point.y / 1.04}%` })
    })
    const cursor = { progress: previousIndex.current / denominator }
    const draw = () => {
      const point = path.getPointAtLength(cursor.progress * length)
      gsap.set(orb, { attr: { transform: `translate(${point.x} ${point.y})` } })
      gsap.set(fill, { strokeDasharray: length, strokeDashoffset: length * (1 - cursor.progress) })
    }
    draw()
    gsap.to(cursor, {
      progress: activeIndex / denominator,
      duration: reducedMotion ? 0 : SWEEP_SECONDS,
      ease: 'power2.inOut',
      onUpdate: draw,
    })
    gsap.to(root.current!.querySelectorAll('[data-moon]'), {
      opacity: activeIndex / denominator, duration: reducedMotion ? 0 : SWEEP_SECONDS,
    })
    if (!reducedMotion) {
      gsap.fromTo(root.current!.querySelector('[data-counter]'), { yPercent: 110 }, {
        yPercent: 0, duration: 0.45, ease: 'power3.out',
      })
    }
    previousIndex.current = activeIndex
  }, { scope: root, dependencies: [activeIndex, reducedMotion, denominator], revertOnUpdate: true })

  return (
    <div ref={root} className="flex min-w-0 items-center gap-1 md:gap-5">
      <div className="relative aspect-[35/13] w-28 shrink-0 md:w-[240px]" role="group" aria-label={cmsValue("home.hero", "aria_label_Choose_a_slide_along_the", "Choose a slide along the day-to-night arc")}>
        <svg viewBox="0 0 280 104" className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <path data-arc-track d={ARC_PATH} fill="none" className="stroke-white/30" strokeWidth="1" />
          <path data-arc-fill d={ARC_PATH} fill="none" className="stroke-gold" strokeWidth="1.5" strokeDasharray="1000" strokeDashoffset="1000" />
          <g data-orb transform="translate(20 76)">
            <circle r="15" className="fill-gold/10" />
            <circle r="6" className="fill-gold" style={{ filter: "drop-shadow(0 0 7px var(--color-gold))" }} />
            <g data-moon opacity="0">
              <circle r="6" className="fill-white" />
              <circle cx="-2" cy="-1" r="1.5" className="fill-navy-800/20" />
              <circle cx="2" cy="2" r="1" className="fill-navy-800/20" />
            </g>
            <circle r="11" fill="none" className="stroke-white/25" strokeWidth="1" />
            <circle data-autoplay-ring r="11" transform="rotate(-90)" fill="none" className="stroke-gold" strokeWidth="1.7" strokeLinecap="round" strokeDasharray={RING_LENGTH} strokeDashoffset={RING_LENGTH} />
          </g>
        </svg>
        {slides.map((slide, index) => {
          const t = index / denominator
          // Quadratic Bézier points position the five accessible HTML node buttons.
          const x = 20 + 240 * t
          const y = 76 * (1 - t) ** 2 - 36 * (1 - t) * t + 76 * t ** 2
          return (
            <button
              key={slide.id} type="button" data-arc-node
              aria-label={cmsTemplate("home.hero", "template_0_slide_1", "{0} — slide {1}", [slide.eyebrow, index + 1])}
              aria-current={activeIndex === index ? 'step' : undefined}
              aria-disabled={locked}
              onClick={() => onSelect(index)}
              className={cn("absolute grid size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full md:size-8", FOCUS)}
              style={{ left: `${x / 2.8}%`, top: `${y / 1.04}%` }}
            >
              <span aria-hidden="true" className={cn("size-1.5 rounded-full transition-colors motion-reduce:transition-none", activeIndex === index ? 'bg-transparent' : 'bg-white/70')} />
            </button>
          )
        })}
      </div>
      <span aria-hidden="true" className="flex shrink-0 items-center gap-1 font-display text-xs whitespace-nowrap text-white/70 tabular-nums md:gap-2 md:text-sm">
        <span className="block h-[1.4em] overflow-hidden text-white"><span data-counter className="block">{String(activeIndex + 1).padStart(2, '0')}</span></span>
        <span>{cmsValue("home.hero", "text_copy2", "/ ")}{String(slides.length).padStart(2, '0')}</span>
      </span>
    </div>
  )
}

function LightSweep() {
  return <div data-light-sweep aria-hidden="true" className="pointer-events-none absolute -inset-y-1/2 left-0 z-30 w-[22%] rotate-[25deg] bg-gradient-to-r from-transparent via-gold/30 to-transparent opacity-0 blur-lg motion-reduce:hidden">
    <div className="mx-auto h-full w-[14%] bg-gradient-to-r from-gold/0 via-white/80 to-gold/0 blur-sm" />
  </div>
}

export function HeroSection() {
  const reducedMotion = useReducedMotion()
  const [selectedIndex, setActiveIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const [documentHidden, setDocumentHidden] = useState(() => typeof document !== 'undefined' && document.hidden)
  const root = useRef<HTMLElement>(null)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const activeRef = useRef(0)
  const previousRef = useRef<number | null>(null)
  const animationLock = useRef(false)
  const promotionBounds = useRef<{ x: number; y: number; width: number; height: number } | null>(null)
  const autoplayTween = useRef<gsap.core.Tween | null>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const playheads = useRef<number[]>([])
  const pauseRef = useRef(true)
  const slides: readonly Slide[] = cmsBlock("hero.slides", HERO_SLIDES)
  const count = slides.length
  const activeIndex = Math.min(selectedIndex, count - 1)
  // Hovering deliberately holds nothing: the video and the timer run straight
  // through a pointer passing over the section. Only reduced motion, keyboard
  // focus and a backgrounded tab stop them.
  const held = reducedMotion || focusWithin || documentHidden
  // The three panels shown in the depth stack, i.e. everything one click away.
  const reachable = new Set(Array.from({ length: Math.min(3, count - 1) }, (_, i) => (activeIndex + 1 + i) % count))

  const go = useCallback((index: number) => {
    if (animationLock.current || count < 2) return
    const next = ((index % count) + count) % count
    if (next === activeRef.current) return
    const panel = root.current?.querySelector<HTMLElement>(`[data-panel-index="${next}"]`)
    const bounds = panel?.getBoundingClientRect()
    const hero = root.current?.getBoundingClientRect()
    promotionBounds.current = panel?.getAttribute('aria-hidden') !== 'true' && bounds?.width && hero
      ? { x: bounds.left - hero.left, y: bounds.top - hero.top, width: bounds.width, height: bounds.height }
      : null
    animationLock.current = true
    previousRef.current = activeRef.current
    activeRef.current = next
    setIsAnimating(true)
    setActiveIndex(next)
  }, [count])

  useEffect(() => {
    const visibility = () => setDocumentHidden(document.hidden)
    document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [])

  // A new slide starts at zero; hover/focus/visibility pauses preserve its playhead.
  useEffect(() => {
    const video = videoRefs.current[activeIndex]
    playheads.current[activeIndex] = 0
    if (video) video.currentTime = 0
  }, [activeIndex])

  // Both the incoming and the outgoing slide play for the length of the wipe,
  // so neither side of the transition is a frozen frame. `video.paused` guards
  // the call because re-issuing play() on a running video restarts decoding
  // and shows as a stutter.
  useEffect(() => {
    pauseRef.current = held
    const videos = videoRefs.current
    const outgoing = isAnimating ? previousRef.current : null
    videos.forEach((video, index) => {
      if (!video) return
      if (held || reducedMotion || (index !== activeIndex && index !== outgoing)) {
        video.pause()
        return
      }
      if (video.paused) {
        void video.play().then(() => {
          if (pauseRef.current) video.pause()
        }).catch(() => { /* The poster remains visible if autoplay is blocked. */ })
      }
    })
  }, [activeIndex, held, isAnimating, reducedMotion])

  // Pausing on unmount only; doing it on every run would stutter the active slide.
  useEffect(() => {
    const videos = videoRefs.current
    return () => videos.forEach((video) => video?.pause())
  }, [])

  // Transition: a scoped context reverts every timeline when updated or unmounted.
  useGSAP(() => {
    const element = root.current
    if (!element) return
    const previous = previousRef.current
    const incoming = element.querySelector(`[data-media="${activeIndex}"]`)
    const content = element.querySelector(`[data-content="${activeIndex}"]`)
    const outgoing = previous === null ? null : element.querySelector(`[data-media="${previous}"]`)
    const oldContent = previous === null ? null : element.querySelector(`[data-content="${previous}"]`)
    const sweep = element.querySelector('[data-light-sweep]')
    const promotion = element.querySelector('[data-promotion]')
    const duration = reducedMotion ? 0.25 : SWEEP_SECONDS
    gsap.set(element.querySelectorAll('[data-media], [data-content]'), { autoAlpha: 0, clearProps: 'clipPath,transform' })
    gsap.set(incoming, { zIndex: 2 })
    gsap.set(content, { autoAlpha: 1 })
    const timeline = gsap.timeline({ onComplete: () => {
      previousRef.current = null
      animationLock.current = false
      setIsAnimating(false)
    } })

    if (previous !== null) {
      gsap.set(outgoing, { autoAlpha: 1, zIndex: 1 })
      gsap.set(oldContent, { autoAlpha: 1 })
      timeline.fromTo(outgoing, { scale: reducedMotion ? 1 : 1.08, opacity: 1 }, { scale: 1, opacity: 0, duration, ease: 'power2.inOut' }, 0)
        .to(oldContent, { autoAlpha: 0, duration: 0.18 }, 0)
      if (!reducedMotion) {
        timeline.fromTo(incoming, { autoAlpha: 1, clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' }, {
          clipPath: 'polygon(0 0, 120% 0, 100% 100%, 0 100%)', duration, ease: 'power2.inOut',
        }, 0)
        if (sweep) timeline.fromTo(sweep, { x: -element.clientWidth * 0.3, opacity: 0 }, {
          x: element.clientWidth * 1.3, duration, ease: 'power2.inOut', keyframes: { opacity: [0, 0.8, 0.8, 0] },
        }, 0)
        const bounds = promotionBounds.current
        if (promotion && bounds) timeline.fromTo(promotion, {
          left: bounds.x, top: bounds.y, width: bounds.width, height: bounds.height,
          rotationY: -22, transformPerspective: 1400, borderRadius: 16, autoAlpha: 0.85,
        }, {
          left: 0, top: 0, width: element.clientWidth, height: element.clientHeight,
          rotationY: 0, borderRadius: 0, autoAlpha: 0, duration, ease: 'power3.inOut',
        }, 0)
      } else timeline.fromTo(incoming, { autoAlpha: 0 }, { autoAlpha: 1, duration }, 0)
    } else gsap.set(incoming, { autoAlpha: 1 })

    const lines = content?.querySelectorAll('[data-headline-line]')
    const details = content?.querySelectorAll('[data-detail]')
    if (lines?.length) timeline.fromTo(lines, { yPercent: reducedMotion ? 0 : 110, opacity: 0 }, {
      yPercent: 0, opacity: 1, stagger: reducedMotion ? 0 : 0.08,
      duration: reducedMotion ? 0.25 : 0.65, ease: 'power3.out',
    }, previous === null ? 0 : 0.18)
    if (details?.length) timeline.fromTo(details, { opacity: 0 }, { opacity: 1, stagger: 0.08, duration: reducedMotion ? 0.2 : 0.4 }, reducedMotion ? 0 : 0.45)
    timeline.to(element.querySelector('[data-grade-warm]'), { opacity: 1 - activeIndex / Math.max(1, count - 1), duration }, 0)
      .to(element.querySelector('[data-grade-night]'), { opacity: activeIndex / Math.max(1, count - 1) * 0.65, duration }, 0)

    if (!reducedMotion) element.querySelectorAll<HTMLElement>('[data-panel-index]').forEach((panel) => {
      const index = Number(panel.dataset.panelIndex)
      const distance = (index - activeIndex + count) % count
      if (distance < 1 || distance > 3) return
      const oldDistance = previous === null ? distance : (index - previous + count) % count
      const target = panelPosition(distance - 1)
      timeline.fromTo(panel, { ...panelPosition(Math.min(3, Math.max(0, oldDistance - 1))), opacity: oldDistance > 3 ? 0 : 1 - (oldDistance - 1) * 0.24 }, {
        ...target, opacity: 1 - (distance - 1) * 0.24, duration, ease: 'power3.inOut',
      }, 0)
    })
  }, { scope: root, dependencies: [activeIndex, reducedMotion, count], revertOnUpdate: true })

  // The progress ring IS the timer. Pausing the tween preserves elapsed time.
  useGSAP(() => {
    const ring = root.current?.querySelector('[data-autoplay-ring]')
    if (!ring) return
    autoplayTween.current = gsap.fromTo(ring, { strokeDashoffset: RING_LENGTH }, {
      strokeDashoffset: 0, duration: AUTOPLAY_MS / 1000, ease: 'none', paused: true,
      onComplete: () => go(activeIndex + 1),
    })
    return () => { autoplayTween.current = null }
  }, { scope: root, dependencies: [activeIndex, go], revertOnUpdate: true })

  useEffect(() => {
    if (held) autoplayTween.current?.pause()
    else autoplayTween.current?.play()
  }, [activeIndex, held])

  // Parallax uses reusable quickTo tweens; media-query cleanup removes listeners.
  useGSAP(() => {
    const element = root.current
    if (!element) return
    const media = gsap.matchMedia()
    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const stack = element.querySelector('[data-stack-parallax]')
      const headlines = element.querySelectorAll('[data-headline-parallax]')
      const stackX = stack ? gsap.quickTo(stack, 'x', { duration: 0.7, ease: 'power3.out' }) : null
      const stackY = stack ? gsap.quickTo(stack, 'y', { duration: 0.7, ease: 'power3.out' }) : null
      const textX = gsap.quickTo(headlines, 'x', { duration: 0.8, ease: 'power3.out' })
      const textY = gsap.quickTo(headlines, 'y', { duration: 0.8, ease: 'power3.out' })
      const move = (event: PointerEvent) => {
        const bounds = element.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width * 2 - 1
        const y = (event.clientY - bounds.top) / bounds.height * 2 - 1
        stackX?.(x * 18); stackY?.(y * 12)
        textX(-x * 6); textY(-y * 4)
      }
      const reset = () => { stackX?.(0); stackY?.(0); textX(0); textY(0) }
      element.addEventListener('pointermove', move)
      element.addEventListener('pointerleave', reset)
      return () => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', reset)
      }
    })
    return () => media.revert()
  }, { scope: root, dependencies: [reducedMotion], revertOnUpdate: true })

  return (
    <section
      ref={root} tabIndex={0}
      className={cn('relative isolate h-[calc(100dvh-77px)] min-h-[560px] w-full touch-pan-y overflow-hidden bg-navy-900 text-white', FOCUS)}
      aria-roledescription="carousel" aria-label={cmsValue("home.hero", "aria_label_Solvix_Group_highlights", "Solvix Group highlights")} aria-busy={isAnimating}
      data-active-slide={activeIndex + 1}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        setFocusWithin(true)
        go(activeIndex + (event.key === 'ArrowLeft' ? -1 : 1))
      }}
      onFocusCapture={(event) => setFocusWithin((event.target as HTMLElement).matches(':focus-visible'))}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false) }}
      onPointerDown={(event) => {
        if (event.pointerType !== 'touch' || (event.target as HTMLElement).closest('button, a')) return
        touchStart.current = { x: event.clientX, y: event.clientY }
      }}
      onPointerCancel={() => { touchStart.current = null }}
      onPointerUp={(event) => {
        const start = touchStart.current
        touchStart.current = null
        if (!start) return
        const dx = event.clientX - start.x
        const dy = event.clientY - start.y
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(activeIndex + (dx < 0 ? 1 : -1))
      }}
    >
      {/* Markup: full-bleed media, with a navy gradient fallback for missing assets. */}
      {slides.map((slide, index) => (
        <div key={slide.id} data-media={index} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-navy-800 to-navy-900" style={{ opacity: index === 0 ? 1 : 0 }}>
          <video
            ref={(video) => { videoRefs.current[index] = video }}
            muted playsInline loop
            // Any slide in the stack is one click away, so each keeps its
            // header and first frame ready; the wipe would otherwise open on
            // an undecoded video.
            preload={index === activeIndex || reachable.has(index) ? 'metadata' : 'none'}
            poster={slide.video.poster} tabIndex={-1}
            style={imageFocusStyle(slide.video.poster)}
            className="absolute inset-0 size-full scale-[1.06] object-cover"
            onEnded={() => { if (index === activeRef.current && !pauseRef.current) go(index + 1) }}
            onTimeUpdate={(event) => {
              const time = event.currentTarget.currentTime
              const previous = playheads.current[index] ?? 0
              playheads.current[index] = time
              // A looping video does not emit `ended`; detect its wrap as well.
              if (index === activeRef.current && !pauseRef.current && previous - time > 0.25) go(index + 1)
            }}
          >
            <source src={slide.video.webm} type="video/webm" />
            <source src={slide.video.mp4} type="video/mp4" />
          </video>
        </div>
      ))}
      <div data-grade-warm aria-hidden="true" className="pointer-events-none absolute inset-0 z-3 bg-gold/20 mix-blend-soft-light" />
      <div data-grade-night aria-hidden="true" className="pointer-events-none absolute inset-0 z-3 bg-navy-800 opacity-0" />
      <div data-promotion aria-hidden="true" className="pointer-events-none absolute z-4 overflow-hidden rounded-2xl border border-gold/40 bg-navy-800 opacity-0 shadow-2xl motion-reduce:hidden">
        <CmsImage src={slides[activeIndex]!.video.poster} alt={cmsValue("home.hero", "alt_copy", "")} className="size-full object-cover" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-navy-900/65 md:bg-navy-900/30" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-navy-900/90 via-navy-900/50 to-transparent" />

      {slides.map((slide, index) => (
        <div key={slide.id} data-content={index}
          role="group" aria-roledescription="slide" aria-label={cmsTemplate("home.hero", "template_0_of_1_2", "{0} of {1}: {2}", [index + 1, count, slide.eyebrow])}
          aria-hidden={index !== activeIndex} inert={index !== activeIndex}
          className="pointer-events-none absolute inset-0 z-20" style={{ opacity: index === 0 ? 1 : 0 }}
        >
          <div className="wrap flex h-full flex-col justify-center pt-4 pb-48 md:pb-24">
            <div className="pointer-events-auto w-full md:max-w-[56%] lg:max-w-[58%]">
              <p data-detail className="mb-4 font-display text-xs font-semibold tracking-[0.2em] text-gold uppercase md:text-sm">{slide.eyebrow}</p>
              <h1 data-headline-parallax className="font-display text-[clamp(30px,8.7vw,76px)] leading-[1.06] font-light tracking-[-0.025em] text-white md:text-[clamp(40px,5.4vw,76px)]">
                <span className="block overflow-hidden pb-1"><span data-headline-line className="block font-light">{slide.heading[0]}</span></span>
                <span className="block overflow-hidden pb-2"><b data-headline-line className="block font-bold">{slide.heading[1]}</b></span>
              </h1>
              <p data-detail className="mt-4 max-w-[45ch] text-sm leading-relaxed text-white/90 md:text-base lg:text-lg">{slide.body}</p>
              <div data-detail className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4 md:mt-8">
                <Button asChild className={cn('rounded-full bg-white px-6 py-6 text-sm text-navy-900 hover:bg-white/90 md:text-[15px]', FOCUS)}>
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
      ))}

      {!reducedMotion && <DepthStack slides={slides} activeIndex={activeIndex} locked={isAnimating} onSelect={go} />}
      <LightSweep />
      <div className="absolute inset-x-0 bottom-[132px] z-40 md:bottom-6">
        <div className="wrap flex items-center gap-2 md:gap-8">
          <ArcNav activeIndex={activeIndex} slides={slides} reducedMotion={reducedMotion} locked={isAnimating} onSelect={go} />
        </div>
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{cmsValue("home.hero", "text_Slide", "Slide ")}{activeIndex + 1} {cmsValue("home.hero", "text_of", " of ")}{count}{cmsValue("home.hero", "text_copy3", ": ")}{slides[activeIndex]!.eyebrow}{cmsValue("home.hero", "text_copy4", ". ")}{slides[activeIndex]!.heading.join(' ')}</p>
    </section>
  )
}

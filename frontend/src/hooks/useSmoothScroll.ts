import Lenis from 'lenis'
import { useEffect } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'

/** Height of the sticky header, so anchors don't land under it. */
const HEADER_OFFSET = -76

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger animations
 * stay in step with the scroll position rather than lagging a frame behind.
 *
 * Switched off entirely when the visitor prefers reduced motion; in-page
 * anchors then fall back to the browser's own scrolling.
 */
export function useSmoothScroll(headerOffset = HEADER_OFFSET) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    // Lag smoothing fights the smooth scroller; GSAP's docs say to disable it.
    gsap.ticker.lagSmoothing(0)

    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return

      const anchor = (event.target as HTMLElement | null)?.closest('a[href^="#"]')
      if (!(anchor instanceof HTMLAnchorElement)) return

      const id = anchor.getAttribute('href')
      if (!id || id === '#') return

      const target = document.querySelector(id)
      if (!target) return

      event.preventDefault()
      lenis.scrollTo(target as HTMLElement, { offset: headerOffset })
      history.replaceState(null, '', id)
    }

    document.addEventListener('click', onAnchorClick)

    // Images and videos settle after ScrollTrigger first measures the page, so
    // every trigger point would otherwise be computed against the wrong
    // layout. Re-measure once everything has loaded.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    const refreshTimer = window.setTimeout(refresh, 1200)

    // Two fixed refreshes are not enough: lazily mounted sections and
    // late-arriving content keep changing the page height while the visitor
    // scrolls, and every start/end measured before that is then wrong by the
    // difference. Triggers near the end of the page suffer worst, because the
    // error is the sum of everything that grew above them. Re-measure whenever
    // the document actually changes height, comparing the height first so a
    // refresh can never retrigger itself.
    let height = document.documentElement.scrollHeight
    let growthTimer = 0
    const observer = new ResizeObserver(() => {
      const next = document.documentElement.scrollHeight
      if (next === height) return
      height = next
      window.clearTimeout(growthTimer)
      growthTimer = window.setTimeout(refresh, 150)
    })
    observer.observe(document.documentElement)

    return () => {
      observer.disconnect()
      window.clearTimeout(growthTimer)
      window.removeEventListener('load', refresh)
      window.clearTimeout(refreshTimer)
      document.removeEventListener('click', onAnchorClick)
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
    }
  }, [headerOffset])
}

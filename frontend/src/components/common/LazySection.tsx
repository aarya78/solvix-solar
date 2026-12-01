import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Defers both downloading and rendering a heavy section until the visitor
 * scrolls near it.
 *
 * React.lazy alone splits the bundle but still fetches the chunk as soon as the
 * element renders. Gating on an IntersectionObserver means a visitor who never
 * reaches the Panel Designer never pays for it.
 */
export function LazySection({
  children,
  minHeight = 600,
  rootMargin = '600px',
  eager = false,
}: {
  children: ReactNode
  /** Reserved height, so the page doesn't jump when the real section lands. */
  minHeight?: number
  rootMargin?: string
  eager?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [observed, setShow] = useState(false)
  const show = eager || observed

  useEffect(() => {
    if (show || !ref.current) return

    // Without IntersectionObserver, just render it.
    if (typeof IntersectionObserver === 'undefined') {
      setShow(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )

    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [show, rootMargin, eager])

  return (
    <div ref={ref} style={show ? undefined : { minHeight }}>
      {show && <Suspense fallback={<div style={{ minHeight }} />}>{children}</Suspense>}
    </div>
  )
}

import { useGSAP } from '@gsap/react'
import { useRef, type ElementType, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'

type Props = {
  children: ReactNode
  className?: string
  as?: ElementType
  /** Seconds to wait after the element enters the viewport. */
  delay?: number
  /** Stagger direct children instead of animating the wrapper as one block. */
  stagger?: number
  /** Distance in px the element travels upward as it fades in. */
  y?: number
  /** Distance in px the element travels in from the side as it fades in. */
  x?: number
}

/**
 * The single scroll-reveal used across every section, so the whole page shares
 * one motion vocabulary instead of each section inventing its own.
 *
 * Renders its children immediately and animates them only if motion is allowed,
 * so content is never hidden from anyone who disabled animation.
 */
export function Reveal({
  children,
  className,
  as: Tag = 'div',
  delay = 0,
  stagger,
  y = 24,
  x = 0,
}: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return

      const targets = stagger ? Array.from(ref.current.children) : ref.current
      if (Array.isArray(targets) && targets.length === 0) return

      gsap.from(targets, {
        x,
        y,
        opacity: 0,
        duration: 0.8,
        delay,
        ease: 'power3.out',
        ...(stagger ? { stagger } : {}),
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 85%',
          once: true,
        },
      })
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  )
}

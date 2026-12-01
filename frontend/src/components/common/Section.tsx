import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'paper' | 'soft' | 'dark'

const VARIANTS: Record<Variant, string> = {
  paper: 'bg-paper',
  soft: 'bg-soft',
  dark: 'bg-ink text-[#C9D5E6]',
}

/**
 * One page section. Every section on the site uses this, so the vertical
 * rhythm, the 1280px column and the scroll-margin under the sticky header are
 * defined in exactly one place.
 */
export function Section({
  id,
  variant = 'paper',
  className,
  children,
}: {
  id?: string
  variant?: Variant
  className?: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className={cn('section-y scroll-mt-[76px]', VARIANTS[variant], className)}
    >
      <div className="wrap">{children}</div>
    </section>
  )
}

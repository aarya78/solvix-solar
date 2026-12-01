import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * The underlined "Read our research →" link used throughout the site.
 * The arrow nudges right on hover.
 */
export function MoreLink({
  href,
  children,
  dark = false,
  className,
  ...rest
}: {
  href: string
  children: React.ReactNode
  dark?: boolean
  className?: string
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children'>) {
  return (
    <a
      href={href}
      className={cn(
        'group inline-flex items-center gap-2.5 self-start border-b-[1.5px] pb-[3px] font-display text-[15px] font-semibold no-underline transition-colors',
        dark
          ? 'border-amber-ink text-amber-ink hover:border-white hover:text-white'
          : 'border-ink text-ink hover:border-blue hover:text-blue',
        className,
      )}
      {...rest}
    >
      {children}
      <ArrowRight
        className="size-4 transition-transform duration-200 group-hover:translate-x-1"
        aria-hidden="true"
      />
    </a>
  )
}

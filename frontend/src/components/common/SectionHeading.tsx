import type { ReactNode } from 'react'
import { Reveal } from '@/components/common/Reveal'
import { cn } from '@/lib/utils'

type Props = {
  eyebrow: string
  /** Headline split as [plain, emphasised, plain?] so the bold half stands out. */
  title: [string, string, string?]
  /** Supporting paragraph, shown to the right of the heading on wide screens. */
  lede?: string
  /** A link or button shown on the right instead of a lede. */
  action?: ReactNode
  /** Use the light-on-dark palette, for sections inside a dark band. */
  dark?: boolean
  /** Show the short gradient rule under the heading. */
  rule?: boolean
  className?: string
}

/**
 * The heading block that opens every section: small uppercase eyebrow, a large
 * light headline with one emphasised phrase, and an optional lede or link
 * aligned to the baseline on the right.
 */
export function SectionHeading({
  eyebrow,
  title,
  lede,
  action,
  dark = false,
  rule = false,
  className,
}: Props) {
  const [before, emphasis, after] = title

  return (
    <Reveal
      className={cn(
        'mb-12 flex flex-wrap items-end justify-between gap-6',
        className,
      )}
      stagger={0.12}
    >
      <div>
        <p
          className={cn(
            'mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] uppercase',
            dark ? 'text-amber-ink' : 'text-sub',
          )}
        >
          {eyebrow}
        </p>
        <h2
          className={cn(
            'text-[clamp(32px,4vw,52px)] leading-[1.12] font-light tracking-[-0.01em]',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          {before}
          <b className="font-semibold">{emphasis}</b>
          {after}
        </h2>
        {rule && <div className="mt-5 h-[3px] w-14 rounded-sm bg-brand-gradient" />}
      </div>

      {lede && (
        <p
          className={cn(
            'max-w-[44ch] text-lg',
            dark ? 'text-[#B5C3D8]' : 'text-sub',
          )}
        >
          {lede}
        </p>
      )}

      {action}
    </Reveal>
  )
}

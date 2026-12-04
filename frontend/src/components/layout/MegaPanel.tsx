import { cmsValue } from '@/lib/cms'
import { ArrowRight } from 'lucide-react'
import { Picture } from '@/components/common/Picture'
import type { MegaMenu } from '@/data/navigation'
import { cn } from '@/lib/utils'
import { useHomeSectionHref } from '@/hooks/useHomeSectionHref'

type Props = {
  menu: MegaMenu
  open: boolean
  onNavigate: () => void
}

/**
 * The full-bleed panel that drops out of a header menu item.
 *
 * Kept mounted and hidden with visibility/opacity rather than unmounted, so the
 * close transition can play and so the images stay warm in cache.
 */
export function MegaPanel({ menu, open, onNavigate }: Props) {
  const homeHref = useHomeSectionHref()
  const [before, emphasis, after] = menu.heading

  return (
    <div
      id={`mega-${menu.id}`}
      className={cn(
        'absolute inset-x-0 top-full border-t border-line bg-white shadow-[0_24px_48px_rgba(10,27,51,0.12)]',
        "transition-[opacity,transform] duration-200",
        open
          ? "visible translate-y-0 opacity-100"
          : "invisible -translate-y-1.5 opacity-0 delay-[0s,0s,200ms]",
      )}
      // Hidden from assistive tech and from tab order while closed.
      aria-hidden={!open}
      inert={!open}
    >
      <div className="wrap grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)]">
        <div>
          <p className="font-display text-[13px] font-semibold tracking-[0.16em] text-sub uppercase">
            {menu.eyebrow}
          </p>
          <p className="mt-3.5 font-display text-[26px] leading-[1.25] font-light text-ink">
            {before}
            <b className="font-semibold">{emphasis}</b>
            {after}
          </p>

          {menu.intoLinks && (
            <div className="mt-6 flex flex-col items-start gap-3.5">
              {menu.intoLinks.map((link) => (
                <a
                  key={link.href}
                  href={homeHref(link.href)}
                  onClick={onNavigate}
                  className="inline-flex items-center gap-2.5 border-b-[1.5px] border-ink pb-[3px] font-display text-[15px] font-semibold text-ink transition-colors hover:border-blue hover:text-blue"
                >
                  {link.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div
          className={cn(
            cmsValue("navigation.labels", "text_grid_contentstart_gap1", "grid content-start gap-1"),
            menu.twoColumn && 'sm:grid-cols-2 sm:gap-x-6',
          )}
        >
          {menu.links.map((link) => (
            <a
              key={link.label}
              href={homeHref(link.href)}
              onClick={onNavigate}
              data-vertical={link.vertical}
              className="block border-b border-line py-3 font-display text-base font-semibold text-ink transition-colors hover:text-blue"
            >
              {link.label}
              {link.badge && (
                <span className="ml-1.5 rounded-full bg-sun px-[7px] py-0.5 align-middle font-display text-[10px] font-bold tracking-[0.1em] text-ink">
                  {link.badge}
                </span>
              )}
              <small className="block font-sans text-[13.5px] font-normal text-sub">
                {link.hint}
              </small>
            </a>
          ))}
        </div>

        <div className="hidden aspect-[4/3] overflow-hidden rounded-lg lg:block">
          <Picture name={menu.image} alt={menu.imageAlt} sizes="25vw" />
        </div>
      </div>
    </div>
  )
}

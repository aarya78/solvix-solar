import { cmsValue } from '@/lib/cms'
import { Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { searchSite } from '@/data/searchIndex'
import { useHomeSectionHref } from '@/hooks/useHomeSectionHref'

type Props = {
  open: boolean
  onClose: () => void
}

export function SearchOverlay({ open, onClose }: Props) {
  const homeHref = useHomeSectionHref()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const results = useMemo(() => searchSite(query), [query])

  useEffect(() => {
    if (!open) return

    // Focus the field and stop the page behind from scrolling.
    inputRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  // Clear the query once the overlay has closed.
  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-70 bg-white/98 pt-[calc(env(safe-area-inset-top,0px)+90px)] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={cmsValue("site.search", "aria_label_Search_Solvix", "Search Solvix")}
    >
      <div className="wrap">
        <div className="flex items-center gap-3.5 border-b-2 border-ink pb-3.5">
          <Search className="size-[22px] shrink-0 text-ink" aria-hidden="true" />
          <label htmlFor="site-search" className="sr-only">
            {cmsValue("site.search", "text_Search_Solvix", "Search Solvix")}</label>
          <input
            ref={inputRef}
            id="site-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={cmsValue("site.search", "placeholder_Search_solar_panels_street_lights", "Search solar, panels, street lights, AMC…")}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent font-display text-[clamp(22px,3vw,36px)] font-light text-ink outline-none placeholder:text-sub/60"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={cmsValue("site.search", "aria_label_Close_search", "Close search")}
            className="grid size-[42px] shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink"
          >
            <X className="size-[22px]" aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-6 grid gap-1">
          {results.map((entry) => (
            <li key={entry.title}>
              <a
                href={homeHref(entry.href)}
                onClick={onClose}
                className="block border-b border-line py-3.5 font-display text-lg font-semibold text-ink transition-colors hover:text-blue"
              >
                {entry.title}
                <small className="block text-sm font-normal text-sub">{entry.hint}</small>
              </a>
            </li>
          ))}
        </ul>

        {query.trim().length >= 2 && results.length === 0 && (
          <p className="mt-6 text-sub">
            {cmsValue("site.search", "text_Nothing_matched", "Nothing matched “")}{query.trim()}{cmsValue("site.search", "text_Try_solar_battery_panel_or", "”. Try “solar”, “battery”, “panel” or “AMC”.")}</p>
        )}
      </div>
    </div>
  )
}

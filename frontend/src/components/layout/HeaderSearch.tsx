import { cmsValue } from "@/lib/cms";
import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { searchSite } from "@/data/searchIndex";
import { useHomeSectionHref } from "@/hooks/useHomeSectionHref";
import { cn } from "@/lib/utils";

/**
 * Search icon that springs open into a full-width field across the header bar.
 * The field takes the bar's width and the menu and account controls sit behind it.
 */
export function HeaderSearch() {
  const homeHref = useHomeSectionHref();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchSite(query), [query]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 200);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <>
      <div
        role="search"
        className={cn(
          "absolute top-1/2 right-0 z-30 flex h-[42px] -translate-y-1/2 items-center overflow-hidden rounded-full border bg-white transition-[width,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          open ? "w-full border-ink shadow-[0_12px_32px_-14px_rgba(10,27,51,0.35)]" : "w-[42px] border-line",
        )}
      >
        <div
          className={cn(
            "min-w-0 flex-1 transition-opacity duration-300",
            open ? "opacity-100 delay-150" : "pointer-events-none opacity-0",
          )}
        >
          <label htmlFor="header-search" className="sr-only">
            {cmsValue("site.search", "text_Search_Solvix", "Search Solvix")}
          </label>
          <Input
            ref={inputRef}
            id="header-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={cmsValue("site.search", "placeholder_Search_solar_panels_street_lights", "Search solar, panels, street lights, AMC")}
            autoComplete="off"
            tabIndex={open ? 0 : -1}
            className="h-[40px] border-0 bg-transparent px-5 font-display text-[17px] shadow-none focus-visible:ring-0 md:text-[18px]"
          />
        </div>
        <button
          type="button"
          aria-label={open ? cmsValue("site.search", "aria_label_Close_search", "Close search") : "Search"}
          aria-expanded={open}
          onClick={() => (open ? close() : setOpen(true))}
          className="grid size-[42px] shrink-0 cursor-pointer place-items-center text-ink"
        >
          {open ? <X className="size-[20px]" aria-hidden="true" /> : <Search className="size-[20px]" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-white p-4 shadow-[0_24px_48px_rgba(10,27,51,0.12)]">
          <ul className="grid gap-1">
            {results.map((entry) => (
              <li key={entry.title}>
                <a
                  href={homeHref(entry.href)}
                  onClick={close}
                  className="block rounded-lg px-3 py-3 font-display text-lg font-semibold text-ink transition-colors hover:bg-black/5 hover:text-blue"
                >
                  {entry.title}
                  <small className="block text-sm font-normal text-sub">{entry.hint}</small>
                </a>
              </li>
            ))}
          </ul>
          {query.trim().length >= 2 && results.length === 0 && (
            <p className="px-3 py-3 text-sub">
              {cmsValue("site.search", "text_Nothing_matched", "Nothing matched ")}&quot;{query.trim()}&quot;.
            </p>
          )}
        </div>
      )}
    </>
  );
}

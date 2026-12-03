import { cmsBlock, cmsValue } from '@/lib/cms'
import { ChevronDown, Menu } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MegaPanel } from "@/components/layout/MegaPanel";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { MEGA_MENUS, MOBILE_LINKS, NAV_LINKS } from "@/data/navigation";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import "./header.css";
import { Link } from "react-router-dom";
import { useAccount } from "@/hooks/useAccount";
import { canUsePanelDesigner } from "@/lib/access";
import { AccountMenu } from "@/components/account/AccountMenu";
import { useHomeSectionHref } from "@/hooks/useHomeSectionHref";

/** The gradient underline that wipes in under a menu item on hover. */
const underline =
  "relative after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:origin-left after:scale-x-0 after:bg-brand-gradient after:transition-transform after:duration-250 hover:after:scale-x-100";

export function Header() {
  const homeHref = useHomeSectionHref();
  const account = useAccount();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setOpenMenu(null), []);

  // Close the open mega panel on Escape or on a click outside the header.
  useEffect(() => {
    if (!openMenu) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) closeMenu();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu, closeMenu]);

  // Depth and glass. The scrubbed values drive CSS custom properties rather
  // than inline styles, so one tween moves background, blur, border and shadow
  // together and the header itself never takes a transform (which would break
  // `position: sticky` for everything inside it).
  useGSAP(
    () => {
      const header = headerRef.current;
      const bar = barRef.current;
      if (!header || !bar) return;

      const media = gsap.matchMedia();
      media.add(
        {
          reduced: "(prefers-reduced-motion: reduce)",
          fine: "(hover: hover) and (pointer: fine)",
        },
        ({ conditions }) => {
          const lift = { value: 0 };
          gsap.to(lift, {
            value: 1,
            ease: "none",
            onUpdate: () =>
              header.style.setProperty("--hdr-lift", String(lift.value)),
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "+=140",
              scrub: 0.45,
            },
          });

          const progress = header.querySelector("[data-header-progress]");
          if (progress) {
            gsap.fromTo(
              progress,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: document.documentElement,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.3,
                  invalidateOnRefresh: true,
                },
              },
            );
          }

          if (conditions?.reduced) return;

          // The bar deals itself in: each group swings down on its own hinge.
          gsap.from(bar.querySelectorAll("[data-header-item]"), {
            rotationX: -72,
            yPercent: -55,
            opacity: 0,
            transformOrigin: "50% 100%",
            transformPerspective: 900,
            duration: 0.85,
            ease: "power3.out",
            stagger: 0.055,
            clearProps: "transform,opacity",
          });

          if (!conditions?.fine) return;

          // The lockup turns a few degrees towards the pointer, so the brand reads
          // as a solid object sitting in the bar rather than a flat image.
          const brand = bar.querySelector("[data-header-brand]");
          if (!brand) return;
          const rotateY = gsap.quickTo(brand, "rotationY", {
            duration: 0.6,
            ease: "power3.out",
          });
          const rotateX = gsap.quickTo(brand, "rotationX", {
            duration: 0.6,
            ease: "power3.out",
          });
          gsap.set(brand, {
            transformPerspective: 700,
            transformOrigin: "50% 50%",
          });

          const move = (event: PointerEvent) => {
            const box = bar.getBoundingClientRect();
            const x = ((event.clientX - box.left) / box.width) * 2 - 1;
            const y = ((event.clientY - box.top) / box.height) * 2 - 1;
            rotateY(x * 9);
            rotateX(-y * 6);
          };
          const reset = () => {
            rotateY(0);
            rotateX(0);
          };
          bar.addEventListener("pointermove", move);
          bar.addEventListener("pointerleave", reset);
          return () => {
            bar.removeEventListener("pointermove", move);
            bar.removeEventListener("pointerleave", reset);
          };
        },
      );
      return () => media.revert();
    },
    { scope: headerRef },
  );

  return (
    <>
      <header
        ref={headerRef}
        id="site-header"
        className="sticky top-0 z-50 border-b border-line"
        onMouseLeave={closeMenu}
      >
        <span
          data-header-progress
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[2px] bg-brand-gradient"
        />
        <div
          ref={barRef}
          data-header-bar
          className="wrap flex h-[76px] items-stretch justify-between gap-2 sm:gap-5"
        >
          {/* Brand */}
          <a
            href={homeHref("#top")}
            aria-label={cmsValue("navigation.labels", "aria_label_Solvix_Group_home", "Solvix Group home")}
            data-header-item
            data-header-brand
            className="flex items-center gap-3 self-center text-ink no-underline"
          >
            <img
              src={cmsValue("site.logo", "headerImage", "/assets/logo/logo.png")}
              alt={cmsValue("navigation.labels", "alt_copy", "")}
              width={44}
              height={46}
              className="logo-flicker h-[46px] w-full object-contain"
            />
          </a>

          {/* Desktop menu */}
          <nav
            data-header-item
            className="hidden h-full items-stretch gap-1 xl:flex"
            aria-label={cmsValue("navigation.labels", "aria_label_Main", "Main")}
          >
            {cmsBlock("navigation.megaMenus", MEGA_MENUS).map((menu) => {
              const isOpen = openMenu === menu.id;
              return (
                <div key={menu.id} className="flex items-stretch">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`mega-${menu.id}`}
                    onClick={() => setOpenMenu(isOpen ? null : menu.id)}
                    onMouseEnter={() => setOpenMenu(menu.id)}
                    data-header-lift
                    className={cn(
                      "flex cursor-pointer items-center gap-1.5 px-3 font-display text-[15.5px] font-medium text-body",
                      underline,
                      "hover:text-ink",
                      isOpen && "after:scale-x-100",
                    )}
                  >
                    {menu.label}
                    <ChevronDown
                      className={cn(
                        "size-3 transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              );
            })}

            {cmsBlock("navigation.links", NAV_LINKS).map((link) => (
              <a
                key={link.href}
                href={homeHref(link.href)}
                onMouseEnter={closeMenu}
                data-header-lift
                className={cn(
                  "flex items-center px-3 font-display text-[15.5px] font-medium text-body no-underline hover:text-ink",
                  underline,
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Tools */}
          <div data-header-item className="flex items-center gap-2.5">
            {/* Mobile drawer */}
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label={cmsValue("navigation.labels", "aria_label_Open_menu", "Open menu")}
                  className="grid size-[42px] cursor-pointer place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink xl:hidden"
                >
                  <Menu className="size-[22px]" aria-hidden="true" />
                </button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-full max-w-sm overflow-y-auto"
              >
                <SheetTitle className="sr-only">{cmsValue("navigation.labels", "text_Menu", "Menu")}</SheetTitle>
                <div className="flex items-center gap-3 border-b border-line px-6 pt-5 pb-5">
                  <img
                    src={cmsValue("site.logo", "markImage", "/assets/logo.png")}
                    alt={cmsValue("navigation.labels", "alt_copy", "")}
                    width={38}
                    height={40}
                    className="h-10 w-[38px] object-contain"
                  />
                  <span>
                    <b className="block font-display text-[17px] leading-[1.05] font-bold tracking-[0.14em] text-ink">
                      {cmsValue("navigation.labels", "text_SOLVIX", "SOLVIX")}</b>
                    <small className="text-[10px] font-semibold tracking-[0.2em] text-sub">
                      {cmsValue("navigation.labels", "text_GROUP", "GROUP")}</small>
                  </span>
                </div>
                <nav className="grid px-6 pt-2 pb-10" aria-label={cmsValue("navigation.labels", "aria_label_Mobile", "Mobile")}>
                  <Button
                    asChild
                    variant="outline"
                    className="mt-4 rounded-full"
                  >
                    <Link
                      to={account.data?.user ? "/account" : "/login"}
                      onClick={() => setDrawerOpen(false)}
                    >
                      {account.data?.user ? cmsValue("navigation.labels", "text_My_account", "My account") : cmsValue("navigation.labels", "text_Register_Login", "Register / Login")}
                    </Link>
                  </Button>
                  {account.data?.user && (
                    <Button
                      asChild
                      variant="outline"
                      className="mt-2 rounded-full"
                    >
                      <Link to={cmsValue("navigation.labels", "to_tools", "/tools")} onClick={() => setDrawerOpen(false)}>
                        {cmsValue("navigation.labels", "text_Engineering_tools", "Engineering tools")}</Link>
                    </Button>
                  )}
                  {account.data?.user &&
                    canUsePanelDesigner(account.data.user) && (
                      <Button
                        asChild
                        variant="outline"
                        className="mt-2 rounded-full"
                      >
                        <Link
                          to={cmsValue("navigation.labels", "to_paneldesigner", "/panel-designer")}
                          onClick={() => setDrawerOpen(false)}
                        >
                          {cmsValue("navigation.labels", "text_Panel_designer", "Panel designer")}</Link>
                      </Button>
                    )}
                  <div className="mb-4" />
                  {cmsBlock("navigation.mobileLinks", MOBILE_LINKS).map((link) => (
                    <a
                      key={link.href + link.label}
                      href={homeHref(link.href)}
                      onClick={() => setDrawerOpen(false)}
                      className="border-b border-line py-4 font-display text-[19px] font-semibold text-ink no-underline"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            <AccountMenu />
          </div>
        </div>

        {cmsBlock("navigation.megaMenus", MEGA_MENUS).map((menu) => (
          <MegaPanel
            key={menu.id}
            menu={menu}
            open={openMenu === menu.id}
            onNavigate={closeMenu}
          />
        ))}
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

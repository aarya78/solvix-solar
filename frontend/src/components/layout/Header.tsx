import { cmsBlock, cmsValue } from "@/lib/cms";
import { Link } from "react-router-dom";
import type { AnchorHTMLAttributes, CSSProperties } from "react";
// import { HeaderSearch } from "@/components/layout/HeaderSearch";
import { AccountMenu } from "@/components/account/AccountMenu";
import CardNav, { type CardNavItem } from "@/components/CardNav";
import { MEGA_MENUS, NAV_LINKS, pageHref, withNewsLink } from "@/data/navigation";
import { useHomeSectionHref } from "@/hooks/useHomeSectionHref";

/** Routes use the router; #section links stay plain anchors. */
function NavLink({ href = "#", ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return href.startsWith("/") ? <Link to={href} {...props} /> : <a href={href} {...props} />;
}

/**
 * Floats above the hero. Only the menu bar is glass; the page behind the rest
 * of the header stays clear. Logo centred, menu cards on the left, search and
 * account on the right.
 */
export function Header() {
  const homeHref = useHomeSectionHref();

  const menuItems: CardNavItem[] = [
    ...cmsBlock("navigation.megaMenus", MEGA_MENUS).map((menu) => ({
      label: menu.label,
      description: menu.heading.join(""),
      links: menu.links.map((link) => ({ label: link.label, href: homeHref(pageHref(link.href)) })),
    })),
    {
      label: "More",
      description: "Services, investors, careers and contact.",
      links: withNewsLink(cmsBlock("navigation.links", NAV_LINKS)).map((link) => ({
        label: link.label,
        href: homeHref(pageHref(link.href)),
      })),
    },
  ];

  return (
    <header id="site-header" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0">
      <div className="wrap pointer-events-none absolute inset-x-0 top-2">
        <div data-header-bar className="pointer-events-auto relative flex h-[76px] items-center">
          <CardNav
                logo={<img src={cmsValue("site.logo", "headerImage", "/assets/logo/logo.png")} alt="" draggable={false} />}
                logoAlt={cmsValue("navigation.labels", "aria_label_Solvix_Group_home", "Solvix Group home")}
                logoHref={homeHref("#top")}
                items={menuItems}
                theme="light"
                surface="glass"
                cardHeight={240}
                maxWidth={1280}
                linkComponent={NavLink}
                ariaLabel={cmsValue("navigation.labels", "aria_label_Main", "Main")}
                style={{ "--cn-max": "100%", "--cn-bar": "60px", "--cn-logo": "38px", "--cn-reserve": "140px" } as CSSProperties}
              />

          <div className="absolute inset-y-0 right-0 z-20 flex items-center pr-2 sm:pr-4">
            <AccountMenu />
          </div>
          {/* <HeaderSearch /> */}
        </div>
      </div>
    </header>
  );
}

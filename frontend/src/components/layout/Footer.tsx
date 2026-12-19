import { cmsBlock, cmsValue, cmsTemplate } from "@/lib/cms";
import { consentSettingsEvent } from "@/lib/tracking";
import { CONTACT, withNewsLink } from "@/data/navigation";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { ArrowUp, ArrowUpRight, Mail, MapPin } from "lucide-react";
import GlowCursor from "@/components/GlowCursor";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/hooks/useAccount";
import { gsap } from "@/lib/gsap";
import { isPremium } from "@/lib/access";
import { useHomeSectionHref } from "@/hooks/useHomeSectionHref";

function getCOLUMNS() {
  return [
    {
      heading: "Explore",
      links: [
        { label: "Our businesses", href: "#businesses" },
        { label: "Services", href: "#services" },
        { label: "Engineering tools", href: "/tools" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About Us", href: "#about" },
        { label: "Pricing & upgrade", href: "#pricing" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ];
}

export function Footer() {
  const homeHref = useHomeSectionHref();
  const account = useAccount();
  const user = account.data?.user;
  // The pricing section is not on the page for premium accounts, so the
  // anchor that jumps to it would land nowhere.
  const columns =
    !user || !isPremium(user)
      ? cmsValue("footer.content", "columns", getCOLUMNS())
      : cmsValue("footer.content", "columns", getCOLUMNS()).map((col) => ({
          ...col,
          links: col.links.filter((l) => l.href !== "#pricing"),
        }));
  // Stored footer content may predate the News page; keep one crawlable link in the last column.
  const footerColumns = columns.map((col, i) =>
    i === columns.length - 1 ? { ...col, links: withNewsLink(col.links) } : col,
  );
  const footerRef = useRef<HTMLElement>(null);
  const sunriseRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-footer-reveal]",
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: footerRef.current,
              start: "top 85%",
              once: true,
            },
          },
        );
        const sunrise = gsap.timeline({
          scrollTrigger: {
            trigger: sunriseRef.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        sunrise.fromTo(
          "[data-footer-glow]",
          { scaleX: 0.72, scaleY: 0.42, yPercent: 14, opacity: 0.55 },
          {
            scaleX: 1,
            scaleY: 1,
            yPercent: 0,
            opacity: 1,
            ease: "none",
          },
          0,
        );
        sunrise.fromTo(
          "[data-footer-wordmark]",
          { yPercent: 16, opacity: 0.7 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "none",
          },
          0,
        );
      });
      return () => media.revert();
    },
    { scope: footerRef },
  );

  return (
    <footer
      ref={footerRef}
      id="footer"
      aria-label={cmsValue(
        "footer.content",
        "aria_label_Solvix_Group_footer",
        "Solvix Group footer",
      )}
      className="relative isolate overflow-hidden bg-[#061424] pt-8 text-[14.5px] text-[#ACB9CB] sm:pt-10"
    >
      <GlowCursor color="#eab308">
        <div className="wrap relative z-10">
          <div className="grid grid-cols-2 gap-x-7 gap-y-8 sm:gap-x-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.7fr)_minmax(0,0.7fr)]">
            <div
              data-footer-reveal
              className="col-span-2 min-w-0 lg:col-span-1 lg:pr-12"
            >
              <h2 className="max-w-[16ch] font-display text-[clamp(32px,3vw,46px)] leading-[1.06] font-semibold tracking-[-0.035em] text-[#FFF6E0]">
                {cmsValue("footer.content", "text_Good_energy", "Good energy")}
                <br />
                {cmsValue(
                  "footer.content",
                  "text_Great_things_ahead",
                  "Great things ahead",
                )}
              </h2>
              <p className="mt-3 max-w-[43ch] leading-relaxed">
                {cmsValue(
                  "footer.content",
                  "text_Solar_storage_electrical_engineering",
                  "Solar, storage & electrical engineering",
                )}
              </p>
              <Button
                asChild
                className="mt-4 h-auto max-w-full justify-between gap-4 rounded-xl bg-[#FFF6E0] px-4 py-3 text-[#041C46] shadow-none hover:bg-white sm:px-5"
              >
                <a
                  href={`mailto:${cmsBlock("contact.details", CONTACT).email}`}
                >
                  <Mail className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 truncate">
                    {cmsBlock("contact.details", CONTACT).email}
                  </span>
                  <ArrowUpRight
                    className="size-4 shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </Button>
              <address
                className="mt-4 max-w-[42ch] space-y-2 text-sm leading-relaxed not-italic"
                aria-label={cmsValue(
                  "footer.content",
                  "aria_label_Reach_us",
                  "Reach us",
                )}
              >
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  <a
                    href={`tel:${cmsBlock("contact.details", CONTACT).phonePrimary.replace(/\s/g, "")}`}
                    className="text-[#D6DFEA] no-underline underline-offset-4 hover:text-white hover:underline"
                  >
                    {cmsBlock("contact.details", CONTACT).phonePrimary}
                  </a>
                  <a
                    href={cmsBlock("contact.details", CONTACT).whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D6DFEA] no-underline underline-offset-4 hover:text-white hover:underline"
                  >
                    {cmsBlock("contact.details", CONTACT).phoneSecondary}{" "}
                    <span className="text-xs text-[#ACB9CB]">
                      {cmsValue("footer.content", "text_WhatsApp", "WhatsApp")}
                    </span>
                  </a>
                </div>
                <p className="flex items-start gap-2">
                  <MapPin
                    className="mt-1 size-4 shrink-0 text-[#DCA96B]"
                    aria-hidden="true"
                  />
                  <a
                    href={CONTACT.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[inherit] no-underline hover:underline"
                  >
                    {cmsBlock("contact.details", CONTACT).address[0]}
                    {cmsValue("footer.content", "text_copy", ", ")}
                    {cmsBlock("contact.details", CONTACT).address[1]}
                  </a>
                </p>
              </address>
            </div>

            {footerColumns.map((col) => (
              <nav
                key={col.heading}
                data-footer-reveal
                aria-label={cmsTemplate(
                  "footer.content",
                  "template_Footer_0",
                  "Footer {0}",
                  [col.heading.toLowerCase()],
                )}
              >
                <h3 className="mb-3 font-display text-base font-semibold text-[#FFF6E0]">
                  {col.heading}
                </h3>
                <ul className="space-y-1">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={homeHref(link.href)}
                        className="inline-flex min-h-11 items-center text-[#ACB9CB] no-underline underline-offset-4 transition-colors hover:text-[#FFF6E0] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD29A] sm:min-h-10"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/15 pt-4 text-xs leading-relaxed sm:text-sm">
            <p>
              {cmsValue("footer.content", "text_copy2", "© ")}
              {new Date().getFullYear()}{" "}
              {cmsValue(
                "footer.content",
                "text_Solvix_Group_All_rights_reserved",
                " Solvix Group. All rights reserved.",
              )}
              <span className="mt-1 block text-[#8E9DB2]">
                {cmsValue(
                  "footer.content",
                  "text_Solar_EPC_technical_consultants_Made",
                  "Solar EPC & technical consultants. Made in India.",
                )}
              </span>
            </p>
            <nav
              aria-label="Privacy"
              className="flex flex-wrap gap-x-4 gap-y-1 text-[#ACB9CB]"
            >
              <Link
                to="/privacy"
                className="inline-flex min-h-10 items-center underline-offset-4 hover:text-[#FFF6E0] hover:underline"
              >
                Privacy policy
              </Link>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new Event(consentSettingsEvent))
                }
                className="inline-flex min-h-10 items-center underline-offset-4 hover:text-[#FFF6E0] hover:underline"
              >
                Privacy &amp; tracking
              </button>
            </nav>
            <Button
              asChild
              variant="ghost"
              className="gap-2 rounded-lg text-[#FFF6E0] hover:bg-white/10 hover:text-white"
            >
              <a href={cmsValue("footer.content", "href_top", "#top")}>
                {cmsValue("footer.content", "text_Back_to_top", "Back to top")}
                <ArrowUp className="size-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>

        <div
          ref={sunriseRef}
          data-footer-sunrise
          className="relative mt-5 flex min-h-[100px] flex-col justify-end sm:min-h-0"
        >
          <div
            data-footer-glow
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[-25%] bottom-[-48%] h-[270%] origin-bottom blur-[32px] [background:radial-gradient(ellipse_at_50%_100%,#FFE0A0_0%,#F59E0B_25%,#E65C0B_43%,rgba(230,92,11,0.16)_62%,transparent_78%)]"
          />
          <div className="wrap relative w-full">
            <a
              href={cmsValue("footer.content", "href_top", "#top")}
              aria-label={cmsValue(
                "footer.content",
                "aria_label_Solvix_Group_back_to_top",
                "Solvix Group — back to top",
              )}
              className="mx-auto block aspect-[1200/210] w-[90%] overflow-hidden rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#FFF6E0]"
            >
              <svg
                data-footer-wordmark
                aria-hidden="true"
                viewBox="0 0 1200 250"
                className="block w-full overflow-visible"
              >
                <text
                  x="600"
                  y="240"
                  textAnchor="middle"
                  textLength="1180"
                  lengthAdjust="spacingAndGlyphs"
                  className="fill-[#FFF6E0] font-display text-[300px] font-extrabold tracking-[-18px]"
                >
                  {cmsValue("footer.content", "text_SOLVIX", "SOLVIX")}
                </text>
              </svg>
            </a>
          </div>
        </div>
      </GlowCursor>
    </footer>
  );
}

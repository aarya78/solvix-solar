import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
import { useGSAP } from '@gsap/react'
import { useEffect, useRef, useState } from 'react'
import { MoreLink } from '@/components/common/MoreLink'
import { Picture } from '@/components/common/Picture'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Button } from '@/components/ui/button'
import { VERTICALS } from '@/data/businesses'
import { CONTACT } from '@/data/navigation'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'

export function BusinessesSection() {
  const [active, setActive] = useState(0)
  const featureRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const verticals = cmsBlock("businesses.verticals", VERTICALS)
  const vertical = verticals[Math.min(active, verticals.length - 1)]!

  /* --- the signature transition ---------------------------------------
     Selecting a vertical wipes the media open from the left while the
     headline, body and capability list rise in behind it. One timeline, so
     the whole panel reads as a single move rather than four separate fades. */
  useGSAP(
    () => {
      if (prefersReducedMotion() || !featureRef.current) return
      const scope = featureRef.current

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.fromTo(
        scope.querySelector('[data-media]'),
        { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'power2.inOut' },
      )
        .fromTo(
          scope.querySelectorAll('[data-copy]'),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.07 },
          0.15,
        )
        .fromTo(
          scope.querySelectorAll('[data-capability]'),
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.035 },
          0.3,
        )

      return () => void tl.kill()
    },
    { scope: featureRef, dependencies: [active] },
  )

  // Restart the clip whenever the selected vertical changes.
  useEffect(() => {
    const video = videoRef.current
    if (!video || !vertical.clip) return
    video.load()
    if (!prefersReducedMotion()) void video.play().catch(() => {})
  }, [vertical.clip, vertical.id])

  /** Roving arrow-key navigation across the vertical tabs. */
  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = cmsBlock("businesses.verticals", VERTICALS).length - 1
    let next: number | null = null
    if (e.key === 'ArrowRight') next = index === last ? 0 : index + 1
    if (e.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = last
    if (next === null) return

    e.preventDefault()
    setActive(next)
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  return (
    <Section id="businesses" variant="soft">
      <SectionHeading
        eyebrow={cmsValue("home.businesses", "eyebrow_Businesses", "Businesses")}
        title={[cmsValue("home.businesses", "text_One_group", "One group. "), cmsValue("home.businesses", "text_Every_part_of_the_energy", "Every part of the energy chain.")]}
        action={<MoreLink href={cmsValue("home.businesses", "href_contact", "/contact")}>{cmsValue("home.businesses", "text_Talk_to_our_team", "Talk to our team")}</MoreLink>}
      />

      {/* --- vertical selector ------------------------------------------ */}
      <Reveal
        className="grid grid-cols-2 gap-3.5 sm:grid-cols-4"
        stagger={0.05}
      >
        {cmsBlock("businesses.verticals", VERTICALS).map((v, i) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls="business-feature"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onTabKeyDown(e, i)}
            className="group cursor-pointer text-left"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-md">
              <Picture
                name={v.photo}
                alt={cmsValue("home.businesses", "alt_copy", "")}
                sizes="(max-width: 640px) 50vw, 25vw"
                imgClassName="transition-transform duration-[600ms] group-hover:scale-[1.06]"
              />
              <span
                className={cn(
                  'pointer-events-none absolute inset-0 rounded-md border-2 transition-colors',
                  i === active ? 'border-blue' : 'border-transparent',
                )}
                aria-hidden="true"
              />
            </div>
            <span
              className={cn(
                'mt-3 block font-display text-[15.5px] leading-[1.3] font-semibold transition-colors',
                i === active ? 'text-blue' : 'text-ink',
              )}
            >
              {v.name}
              {v.badge && (
                <span className="ml-1.5 rounded-full bg-sun px-[7px] py-0.5 align-middle font-display text-[10px] font-bold tracking-[0.1em] text-ink">
                  {v.badge}
                </span>
              )}
            </span>
          </button>
        ))}
      </Reveal>

      {/* --- feature panel ---------------------------------------------- */}
      <div
        ref={featureRef}
        id="business-feature"
        role="tabpanel"
        aria-label={vertical.name}
        className="mt-9 grid overflow-hidden rounded-lg border border-line bg-white lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
      >
        <div
          data-media
          className="relative min-h-[240px] overflow-hidden lg:min-h-[380px]"
        >
          {vertical.clip ? (
            <video
              ref={videoRef}
              key={vertical.clip}
              muted
              loop
              playsInline
              preload="none"
              poster={/^(?:\/|https?:\/\/)/.test(vertical.clip) ? (/^(?:\/|https?:\/\/)/.test(vertical.photo) ? vertical.photo : `/assets/web/${vertical.photo}.jpg`) : `/assets/optimized/${vertical.clip}-poster.jpg`}
              aria-hidden="true"
              // Scaled to crop the generator watermark in the corner.
              className="absolute inset-0 size-full scale-[1.06] object-cover"
            >
              {/^(?:\/|https?:\/\/)/.test(vertical.clip) ? <source src={vertical.clip} type={/\.webm(?:\?|$)/.test(vertical.clip) ? 'video/webm' : 'video/mp4'} /> : <>
                <source src={`/assets/optimized/${vertical.clip}.webm`} type="video/webm" />
                <source src={`/assets/optimized/${vertical.clip}.mp4`} type="video/mp4" />
              </>}
            </video>
          ) : (
            <Picture
              name={vertical.photo}
              alt={vertical.name}
              className="absolute inset-0 size-full"
              sizes="(max-width: 1024px) 100vw, 55vw"
            />
          )}
        </div>

        <div className="flex flex-col gap-3.5 p-[clamp(28px,4vw,48px)]">
          <p
            data-copy
            className="font-display text-[13px] font-semibold tracking-[0.16em] text-sub uppercase"
          >
            {vertical.name}
          </p>

          <h3
            data-copy
            className="text-[clamp(26px,2.6vw,34px)] leading-[1.15] font-normal text-ink"
          >
            {vertical.title[0]}
            <b className="font-bold">{vertical.title[1]}</b>
          </h3>

          <p data-copy className="text-sub">
            {vertical.description}
          </p>

          <ul className="mt-1.5 mb-2.5 grid gap-x-5 sm:grid-cols-2">
            {vertical.capabilities.map((c) => (
              <li
                key={c}
                data-capability
                className="border-b border-line py-2.5 text-[15px] font-medium"
              >
                {c}
              </li>
            ))}
          </ul>

          <div data-copy className="mt-auto flex flex-col items-start gap-4">
            <Button asChild className="rounded-full px-6 py-6 text-[15px]">
              <a
                href={`${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(
                  cmsTemplate("home.businesses", "template_Hi_Solvix_I_would_like", "Hi Solvix, I would like to know more about {0}.", [vertical.name]),
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {cmsValue("home.businesses", "text_Enquire_now", "Enquire now")}</a>
            </Button>

            {vertical.tool && (
              <MoreLink href={vertical.tool.href}>{vertical.tool.label}</MoreLink>
            )}
          </div>
        </div>
      </div>
    </Section>
  )
}

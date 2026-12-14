import { cmsValue } from '@/lib/cms'
import { Link } from 'react-router-dom'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { BatteryCharging, CircuitBoard, Sun, Wind, Zap } from 'lucide-react'
import { PricingTable } from '@/components/common/PricingTable'
import { Section } from '@/components/common/Section'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PREMIUM_FEATURES, PREMIUM_PLANS, formatPrice, getYEARLY_SAVING } from '@/data/pricing'
import { ScrollTrigger, gsap } from '@/lib/gsap'

function getPlans() {
  const saving = getYEARLY_SAVING()
  const features = cmsValue("site.pricing", "premiumFeatures", PREMIUM_FEATURES)
  return cmsValue("site.pricing", "premiumPlans", PREMIUM_PLANS).map((plan) => {
    const yearly = plan.id === 'yearly'
    return {
      id: plan.id,
      name: plan.name,
      description: plan.description,
      priceLabel: formatPrice(plan.price),
      period: plan.period,
      features,
      cta: cmsValue("account.pricingPlans", "text_Upgrade_Now", "Upgrade Now"),
      href: cmsValue("account.pricingPlans", "to_paneldesigner", "/panel-designer"),
      featured: yearly,
      tag: yearly ? `${cmsValue("account.pricingPlans", "text_Save", "Save ")}${formatPrice(saving)}` : undefined,
    }
  })
}

export function PricingSection() {
  const sceneRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add({
      reduced: '(prefers-reduced-motion: reduce)',
      mobile: '(max-width: 767px)',
      desktop: '(min-width: 768px)',
    }, ({ conditions }) => {
      if (conditions?.reduced || !frameRef.current) return

      // Paused tween rather than a scrub: a scrub is keyed to the card's top
      // edge, so it is already finished by the time the card is really on
      // screen and it only replays backwards as the card leaves the bottom.
      // Playing it on entry instead means it reads the same whether the
      // section is approached from below or from above.
      const rise = gsap.fromTo(frameRef.current, {
        rotationX: conditions?.mobile ? 12 : 26,
        scale: conditions?.mobile ? 0.94 : 0.84,
        y: conditions?.mobile ? 18 : 40,
        transformOrigin: '50% 0%',
      }, {
        rotationX: 0,
        scale: 1,
        y: 0,
        duration: conditions?.mobile ? 0.8 : 1.1,
        ease: 'power3.out',
        paused: true,
      })

      ScrollTrigger.create({
        trigger: sceneRef.current,
        // Entering from the bottom on the way down, and from the top on the
        // way back up; the card is off screen at both reset points.
        start: 'top 85%',
        end: 'bottom top',
        invalidateOnRefresh: true,
        onEnter: () => rise.play(),
        onEnterBack: () => rise.play(),
        onLeave: () => rise.pause(0),
        onLeaveBack: () => rise.pause(0),
      })
    })
    return () => media.revert()
  }, { scope: sceneRef })

  return <Section id="pricing" variant="soft" className="overflow-hidden">
    <div ref={sceneRef} data-pricing-scene className="[perspective:1250px] [perspective-origin:50%_0%]">
    <div ref={frameRef} data-pricing-frame className="relative isolate rounded-[24px] border border-line bg-white px-4 pt-12 pb-6 sm:px-8 sm:pt-16 sm:pb-8 lg:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute top-0 right-0 -z-10 h-56 w-56 rounded-bl-full opacity-50 [background-image:radial-gradient(#CAD6E8_1px,transparent_1px)] [background-size:7px_7px]" />
      <div className="mx-auto max-w-3xl text-center">
        <Badge variant="outline" className="gap-2 rounded-full border-line bg-white px-3 py-1.5 font-normal"><Zap className="size-3.5 text-blue" aria-hidden="true" />{cmsValue("home.pricing", "text_Solvix_Premium", "Solvix Premium")}</Badge>
        <h2 className="mt-6 font-display text-[clamp(30px,3.5vw,46px)] leading-[1.15] font-semibold tracking-tight text-ink">{cmsValue("home.pricing", "text_Better_tools_for_your_next", "Better tools for your next big project.")}</h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-sub">{cmsValue("home.pricing", "text_From_renewable_energy_planning_to", "From renewable energy planning to electrical panel design. Start free, then choose the plan that fits the way you work.")}</p>
        <div className="mt-7 mb-10 flex flex-wrap justify-center gap-3 sm:mb-12">
          <Button asChild variant="outline" className="h-11 rounded-lg bg-white px-5"><Link to={cmsValue("home.pricing", "to_login", "/login")}>{cmsValue("home.pricing", "text_Start_free_trial", "Start free trial")}</Link></Button>
          <Button asChild className="h-11 rounded-lg bg-ink px-5 text-white hover:bg-navy"><a href={cmsValue("home.pricing", "href_premiumplans", "#premium-plans")}>{cmsValue("home.pricing", "text_Explore_plans", "Explore plans")}</a></Button>
        </div>
      </div>
      <div id="premium-plans" className="scroll-mt-24 border-t border-line pt-5">
        <PricingTable plans={getPlans()} />
        <div className="mt-5 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-sub">
          <Zap className="mt-0.5 size-3.5 shrink-0 text-blue" aria-hidden="true" />
          <p>{cmsValue("account.pricingPlans", "text_Start_with_20_free_credits", "Start with 20 free credits. Premium features and checkout are coming soon. No payment or automatic subscription is activated today.")}</p>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-line pt-7 text-sub sm:gap-x-12" aria-label={cmsValue("home.pricing", "aria_label_Engineering_disciplines", "Engineering disciplines")}>
        {[{ icon: Sun, label: cmsValue("home.pricing", "label_Solar_energy", "Solar energy") }, { icon: Wind, label: cmsValue("home.pricing", "label_Wind_power", "Wind power") }, { icon: BatteryCharging, label: cmsValue("home.pricing", "label_Energy_storage", "Energy storage") }, { icon: CircuitBoard, label: cmsValue("home.pricing", "label_Electrical_panels", "Electrical panels") }].map(({ icon: Icon, label }) => <span key={label} className="flex items-center gap-2 font-display text-sm font-semibold"><Icon className="size-5 text-ink" aria-hidden="true" />{label}</span>)}
      </div>
    </div>
    </div>
  </Section>
}

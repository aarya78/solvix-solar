import { Link } from 'react-router-dom'
import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { BatteryCharging, CircuitBoard, Sun, Wind, Zap } from 'lucide-react'
import { PricingPlans } from '@/components/account/PricingPlans'
import { Section } from '@/components/common/Section'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollTrigger, gsap } from '@/lib/gsap'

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
        <Badge variant="outline" className="gap-2 rounded-full border-line bg-white px-3 py-1.5 font-normal"><Zap className="size-3.5 text-blue" aria-hidden="true" />Solvix Premium</Badge>
        <h2 className="mt-6 font-display text-[clamp(30px,3.5vw,46px)] leading-[1.15] font-semibold tracking-tight text-ink">Better tools for your next big project.</h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-sub">From renewable energy planning to electrical panel design. Start free, then choose the plan that fits the way you work.</p>
        <div className="mt-7 mb-10 flex flex-wrap justify-center gap-3 sm:mb-12">
          <Button asChild variant="outline" className="h-11 rounded-lg bg-white px-5"><Link to="/login">Start free trial</Link></Button>
          <Button asChild className="h-11 rounded-lg bg-ink px-5 text-white hover:bg-navy"><a href="#premium-plans">Explore plans</a></Button>
        </div>
      </div>
      <div id="premium-plans" className="scroll-mt-24 border-t border-line pt-5"><PricingPlans /></div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-t border-line pt-7 text-sub sm:gap-x-12" aria-label="Engineering disciplines">
        {[{ icon: Sun, label: 'Solar energy' }, { icon: Wind, label: 'Wind power' }, { icon: BatteryCharging, label: 'Energy storage' }, { icon: CircuitBoard, label: 'Electrical panels' }].map(({ icon: Icon, label }) => <span key={label} className="flex items-center gap-2 font-display text-sm font-semibold"><Icon className="size-5 text-ink" aria-hidden="true" />{label}</span>)}
      </div>
    </div>
    </div>
  </Section>
}

import { cmsValue } from '@/lib/cms'
import { Fragment, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { Card, CardContent } from '@/components/ui/card'
import { gsap } from '@/lib/gsap'

const QUOTE = '“Every rooftop in India can be a power plant. Our job is to make that simple, reliable and worth it.”'
function getQUOTE_WORDS() { return cmsValue("home.about", "quote", QUOTE).split(' ')
}

const PARAGRAPHS = [
  'India is in the middle of the fastest energy transition in its history. Homes, farms, factories and public institutions are choosing to make their own clean power, and they need a partner who understands both the engineering and the paperwork.',
  "Solvix was started to be that partner. We design every system around the customer's real consumption, build it with quality components and stand behind it for its full life. Our research on battery cooling and solar panel performance feeds straight back into the plants we build.",
]

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)
  const messageRef = useRef<HTMLDivElement>(null)
  const letterRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scene = sceneRef.current!
      const stage = stageRef.current!
      const intro = introRef.current!
      const quote = quoteRef.current!
      const message = messageRef.current!
      const parts = gsap.utils.toArray<HTMLElement>('[data-founder-letter-part]', message)

      // Only the short heading/quote stay sticky; the full letter can always scroll normally.
      gsap.set(scene, { height: 'calc(350svh - 76px)' })
      gsap.set(stage, { position: 'sticky', top: 76, height: 'calc(100svh - 76px)', paddingTop: 0, paddingBottom: 0 })
      gsap.set([intro, quote], {
        position: 'absolute', inset: 0, margin: 0, padding: 'clamp(24px, 4vw, 64px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      })
      gsap.set(intro, { opacity: 0, y: 24, filter: 'blur(10px)' })
      gsap.set(quote, { opacity: 0, y: 36, filter: 'blur(12px)', color: '#FFFFFF' })
      gsap.set(quote.querySelector('blockquote'), { backgroundColor: 'transparent', padding: 0 })
      gsap.set(parts, { opacity: 0, y: 20 })

      const story = gsap.timeline({
        scrollTrigger: {
          id: 'founder-story', trigger: scene, start: 'top 80%', end: 'bottom bottom',
          scrub: 0.7, invalidateOnRefresh: true,
        },
      })
      story.to(intro, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6 })
        .to('[data-founder-flood]', { clipPath: 'circle(150% at 50% 100%)', duration: 1.95, ease: 'none' }, 0.9)
        .to(intro, {
          scale: () => Math.max(0.28, 20 / parseFloat(getComputedStyle(intro.querySelector('h2')!).fontSize)),
          y: () => -stage.clientHeight * 0.36, duration: 0.7,
        }, 1.15)
        .to(intro, { color: '#FFFFFF', duration: 0.3 }, 1.65)
        .to(quote, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6 }, 1.65)
        .fromTo('[data-founder-word]', { opacity: 0.08, y: 12 }, {
          opacity: 1, y: 0, duration: 0.3, stagger: 0.025, ease: 'power1.out',
        }, 1.65)
        .to('[data-founder-night]', { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, ease: 'power1.inOut' }, 2.85)
        .to(quote, { duration: 0.7 })

      gsap.timeline({
        scrollTrigger: { trigger: letterRef.current, start: 'top 85%', end: 'bottom 80%', scrub: 0.5, invalidateOnRefresh: true },
      })
        .to(parts[0]!, { opacity: 1, y: 0, duration: 0.6 })
        .to(parts[1]!, { opacity: 1, y: 0, duration: 0.6 }, 0.35)
        .to(parts[2]!, { opacity: 1, y: 0, duration: 0.45 }, 0.8)
    })
    return () => media.revert()
  }, { scope: sectionRef })

  return (
    <section ref={sectionRef} id="about" aria-labelledby="founder-title" className="relative isolate scroll-mt-[76px] overflow-clip bg-[#EEF5FC] text-ink">
      <div ref={sceneRef} data-founder-scene className="relative">
      <div ref={stageRef} data-founder-stage className="relative isolate overflow-hidden px-6 py-16 sm:px-10 sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(ellipse_at_50%_100%,rgba(242,160,7,0.32),transparent_65%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -inset-10 -z-10 blur-[20px]">
          <div data-founder-flood className="absolute inset-0 bg-blue [clip-path:circle(0%_at_50%_100%)]" />
        </div>
        <div data-founder-night aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-ink [clip-path:inset(0%_0%_100%_0%)]" />
        <div ref={introRef} data-founder-intro className="text-center text-ink">
          <h2 id="founder-title" className="font-display text-[clamp(40px,7vw,96px)] leading-[1.08] font-semibold tracking-[-0.045em] text-current">{cmsValue("home.about", "text_Founders_Message", "Founder's Message")}</h2>
        </div>
        <div ref={quoteRef} data-founder-quote className="mt-10 text-ink lg:mt-14">
          <blockquote className="mx-auto max-w-[1060px] rounded-2xl bg-blue px-5 py-8 text-center font-display text-[clamp(26px,3.6vw,54px)] leading-[1.22] font-medium tracking-[-0.025em] text-white lg:rounded-none lg:bg-transparent lg:p-0 lg:text-current">
            {getQUOTE_WORDS().map((word, index) => <Fragment key={index}><span data-founder-word className="inline-block">{word}</span>{index < getQUOTE_WORDS().length - 1 ? ' ' : ''}</Fragment>)}
          </blockquote>
        </div>
      </div>
      </div>
        <div ref={messageRef} data-founder-message className="relative bg-ink px-6 py-12 sm:px-10 sm:py-16">
          <Card ref={letterRef} data-founder-letter className="mx-auto w-full max-w-[1120px] gap-0 overflow-hidden rounded-2xl border-[#D6E3F1] border-t-sun bg-[#F8FBFF] py-0 shadow-[0_20px_60px_-35px_rgba(10,27,51,0.35)] border-t-4">
            <CardContent className="grid gap-7 p-6 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:p-10">
              <p data-founder-letter-part className="font-display text-[clamp(18px,1.65vw,23px)] leading-[1.65] font-medium text-ink">{cmsValue("home.about", "paragraphs", PARAGRAPHS)[0]}</p>
              <div className="flex flex-col justify-between gap-7">
                <p data-founder-letter-part className="text-base leading-[1.8] text-[#415670] sm:text-[17px]">{cmsValue("home.about", "paragraphs", PARAGRAPHS)[1]}</p>
                <p data-founder-letter-part className="flex items-center gap-3 font-display text-sm font-semibold text-ink sm:text-base"><span aria-hidden="true" className="h-px w-8 shrink-0 bg-sun" />{cmsValue("home.about", "text_Founder_Solvix_Group", "— Founder, Solvix Group")}</p>
              </div>
            </CardContent>
          </Card>
        </div>
    </section>
  )
}

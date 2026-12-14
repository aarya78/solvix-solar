import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

export type PricingTablePlan = {
  id: string
  name: string
  description: string
  priceLabel: string
  period: string
  features: readonly string[]
  cta: string
  href: string
  featured?: boolean
  tag?: string
}

type Box = { l: number; t: number; r: number; b: number }
type Edge = keyof Box

const DURATION = 0.7
const STRETCH = 0.5
const RADIUS = 20
const CARD = 'flex flex-col gap-6 rounded-[20px] p-7 sm:p-8'

export function PricingTable({ plans }: { plans: PricingTablePlan[] }) {
  const boardRef = useRef<HTMLDivElement>(null)
  const highlightRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const rest = Math.max(0, plans.findIndex((plan) => plan.featured))
  const active = useRef(rest)
  const box = useRef<Box>({ l: 0, t: 0, r: 0, b: 0 })

  const paint = () => {
    const board = boardRef.current
    const highlight = highlightRef.current
    const overlay = overlayRef.current
    if (!board || !highlight || !overlay) return
    const { l, t, r, b } = box.current
    highlight.style.left = `${l}px`
    highlight.style.top = `${t}px`
    highlight.style.width = `${r - l}px`
    highlight.style.height = `${b - t}px`
    overlay.style.clipPath = `inset(${t}px ${board.offsetWidth - r}px ${board.offsetHeight - b}px ${l}px round ${RADIUS}px)`
  }

  const measure = (i: number): Box | null => {
    const el = cardRefs.current[i]
    if (!el) return null
    return { l: el.offsetLeft, t: el.offsetTop, r: el.offsetLeft + el.offsetWidth, b: el.offsetTop + el.offsetHeight }
  }

  const moveTo = (i: number) => {
    const target = measure(i)
    if (!target) return
    active.current = i
    const cur = box.current
    gsap.killTweensOf(cur)
    if (prefersReducedMotion()) {
      Object.assign(cur, target)
      paint()
      return
    }

    // The leading edge sets off first; the trailing edge follows after the stretch delay.
    const dx = (target.l + target.r - cur.l - cur.r) / 2
    const dy = (target.t + target.b - cur.t - cur.b) / 2
    const lead = (d: number, a: Edge, z: Edge): [Edge, Edge] => (d >= 0 ? [z, a] : [a, z])
    const [leadX, trailX] = lead(dx, 'l', 'r')
    const [leadY, trailY] = lead(dy, 't', 'b')
    const trailDelay = STRETCH * DURATION * 0.5
    const glide = (edge: Edge, delay: number) =>
      gsap.to(cur, {
        [edge]: target[edge],
        duration: DURATION,
        delay,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: paint,
      })
    glide(leadX, 0)
    glide(leadY, 0)
    glide(trailX, trailDelay)
    glide(trailY, trailDelay)
  }

  useLayoutEffect(() => {
    const board = boardRef.current
    if (!board) return
    const current = box.current
    const settle = () => {
      const target = measure(active.current)
      if (!target) return
      gsap.killTweensOf(current)
      Object.assign(current, target)
      paint()
    }
    settle()
    const observer = new ResizeObserver(settle)
    observer.observe(board)
    return () => {
      observer.disconnect()
      gsap.killTweensOf(current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={boardRef}
      className="relative"
      onPointerLeave={() => moveTo(rest)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) moveTo(rest)
      }}
    >
      <div ref={highlightRef} aria-hidden="true" className="pointer-events-none absolute bg-ink" style={{ borderRadius: RADIUS }} />

      <div className="grid gap-5 lg:grid-cols-2">
        {plans.map((plan, i) => (
          <div
            key={plan.id}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            onPointerEnter={() => moveTo(i)}
            onFocus={() => moveTo(i)}
            className={CARD}
          >
            <PlanBody plan={plan} />
          </div>
        ))}
      </div>

      <div ref={overlayRef} aria-hidden="true" className="pointer-events-none absolute inset-0 grid gap-5 lg:grid-cols-2">
        {plans.map((plan) => (
          <div key={plan.id} className={CARD}>
            <PlanBody plan={plan} dark />
          </div>
        ))}
      </div>
    </div>
  )
}

function PlanBody({ plan, dark = false }: { plan: PricingTablePlan; dark?: boolean }) {
  const ink = dark ? 'text-white' : 'text-ink'
  const sub = dark ? 'text-white/70' : 'text-sub'
  const cta = `flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium ${
    plan.featured ? 'bg-sun text-ink' : dark ? 'border border-white/40 text-white' : 'border border-ink/25 text-ink'
  }`

  return (
    <>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`font-display text-xl font-semibold ${ink}`}>{plan.name}</h3>
          {plan.tag && <span className={`rounded-full bg-sun/25 px-2.5 py-0.5 text-xs font-medium ${ink}`}>{plan.tag}</span>}
        </div>
        <p className={`mt-2 max-w-64 text-sm leading-relaxed ${sub}`}>{plan.description}</p>
      </div>
      <p className={`font-display text-5xl leading-none font-bold tracking-tight ${ink}`}>
        {plan.priceLabel}
        <span className={`ml-1.5 text-sm font-normal ${sub}`}>/ {plan.period}</span>
      </p>
      <ul className={`grid gap-3 text-sm leading-relaxed ${ink}`}>
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-sun text-ink">
              <Check className="size-3" strokeWidth={3} aria-hidden="true" />
            </span>
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-2">
        {dark ? <span className={cta}>{plan.cta}</span> : <Link to={plan.href} className={cta}>{plan.cta}</Link>}
      </div>
    </>
  )
}

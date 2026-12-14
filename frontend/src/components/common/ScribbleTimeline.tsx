import { useGSAP } from '@gsap/react'
import { useRef } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'

type Milestone = { year: string; label: string }

const W = 1000
const H = 160
const TURNS = 4
const AMP = 44
const ADVANCE = W / (TURNS * 2 * Math.PI)
const LOOP = ADVANCE * 1.35

/** A looping trochoid across the full width, normalised to fit the viewBox. */
function buildPath() {
  const steps = TURNS * 96
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const v = (i / steps) * TURNS * 2 * Math.PI
    return { x: ADVANCE * v - LOOP * Math.sin(v), y: H / 2 - AMP * Math.cos(v) }
  })
  const minX = Math.min(...pts.map((p) => p.x))
  const maxX = Math.max(...pts.map((p) => p.x))
  return pts
    .map((p, i) => {
      const x = ((p.x - minX) / (maxX - minX)) * W
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${p.y.toFixed(1)}`
    })
    .join(' ')
}

const PATH = buildPath()

const COATS = [
  { color: '#7FB4FF', width: 26 },
  { color: '#F59E0B', width: 16 },
  { color: '#FFE7A8', width: 6 },
]

export function ScribbleTimeline({ milestones }: { milestones: Milestone[] }) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const coats = gsap.utils.toArray<SVGPathElement>('[data-coat]', ref.current)
      const items = gsap.utils.toArray<HTMLElement>('[data-milestone]', ref.current)

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 80%',
          end: 'bottom 45%',
          scrub: 0.9,
        },
      })

      coats.forEach((coat, i) => {
        const length = coat.getTotalLength()
        gsap.set(coat, { strokeDasharray: length, strokeDashoffset: length })
        tl.to(coat, { strokeDashoffset: 0, duration: 1, ease: 'none' }, i * 0.05)
      })

      items.forEach((item, i) => {
        tl.from(item, { opacity: 0, y: 14, duration: 0.12, ease: 'power2.out' }, 0.12 + i * 0.22)
      })
    },
    { scope: ref },
  )

  return (
    <div ref={ref} className="relative mb-11">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="pointer-events-none hidden w-full lg:block"
        aria-hidden="true"
      >
        {COATS.map((coat) => (
          <path
            key={coat.color}
            data-coat
            d={PATH}
            fill="none"
            stroke={coat.color}
            strokeWidth={coat.width}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ mixBlendMode: 'screen' }}
          />
        ))}
      </svg>

      <ol className="grid grid-cols-2 gap-y-5 lg:mt-2 lg:grid-cols-4">
        {milestones.map((m) => (
          <li key={m.year + m.label} data-milestone className="relative pt-5.5 pr-5">
            <span className="absolute top-0 left-0 size-[9px] rounded-full bg-sun" aria-hidden="true" />
            <b className="block font-display text-3xl font-bold text-white">{m.year}</b>
            <span className="text-[14.5px] text-[#B5C3D8]">{m.label}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

import { cmsValue } from '@/lib/cms'
import type { ReactNode } from 'react'
import { MoreLink } from '@/components/common/MoreLink'
import { Picture } from '@/components/common/Picture'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'

type Impact = {
  tag: string
  kicker: string
  stat: ReactNode
  description: string
  link: { label: string; href: string }
  photo: string
  alt: string
}

function getIMPACTS(): Impact[] {
  const cards = cmsValue("home.impact", 'cards', [
  {
    "tag": "Clean Energy",
    "kicker": "Rooftop & commercial solar",
    "description": "Residential and commercial solar plants across Chhattisgarh, built as EPC partner under PM Surya Ghar, PM Suryoday and CSPDCL.",
    "link": {
      "label": "See what solar can save you",
      "href": "/tools"
    },
    "photo": "scene_solar",
    "alt": "Ground-mounted solar plant at sunrise",
    "stats": {
      "strong": "250+",
      "after": " households",
      "secondPrefix": "and ",
      "secondStrong": "~1 MW",
      "secondAfter": " installed"
    }
  },
  {
    "tag": "Research",
    "kicker": "Peer-reviewed engineering",
    "description": "On cooling lithium-ion batteries and solar PV panels — the two biggest levers on plant life in Indian heat.",
    "link": {
      "label": "Read our research",
      "href": "#research"
    },
    "photo": "scene_bess",
    "alt": "Battery energy storage containers",
    "stats": {
      "strong": "2",
      "after": " published",
      "secondPrefix": "research papers",
      "secondStrong": "",
      "secondAfter": ""
    }
  },
  {
    "tag": "Industry",
    "kicker": "Trusted by business",
    "description": "Panels, power equipment, lighting and software for manufacturers, hotels and businesses across the region.",
    "link": {
      "label": "See our clients",
      "href": "#clients"
    },
    "photo": "scene_industrial",
    "alt": "Engineers reviewing a factory rooftop solar installation",
    "stats": {
      "strong": "11+",
      "after": " corporate",
      "secondPrefix": "clients served",
      "secondStrong": "",
      "secondAfter": ""
    }
  }
])
  return cards.map(card => ({ ...card, stat: <><b className="font-bold">{card.stats.strong}</b> {card.stats.after}<br />{card.stats.secondPrefix}{card.stats.secondStrong && <b className="font-bold">{card.stats.secondStrong}</b>}{card.stats.secondAfter && <> {card.stats.secondAfter}</>}</> }))
}

export function ImpactSection() {
  return (
    <Section id="impact">
      <SectionHeading eyebrow={cmsValue("home.impact", "eyebrow_Impact", "Impact")} title={[cmsValue("home.impact", "text_For_a", "For a "), cmsValue("home.impact", "text_sustainable_tomorrow", "sustainable tomorrow.")]} />

      <div className="grid gap-[clamp(48px,6vw,88px)]">
        {getIMPACTS().map((item, i) => (
          <Reveal
            key={item.tag}
            className="grid items-center gap-[clamp(28px,5vw,72px)] md:grid-cols-2"
            stagger={0.15}
            x={-120}
            y={0}
          >
            {/* Alternate sides so the eye zig-zags down the column. */}
            <div
              className={`aspect-[16/10] overflow-hidden rounded-lg ${i % 2 === 1 ? 'md:order-2' : ''}`}
            >
              <Picture
                name={item.photo}
                alt={item.alt}
                sizes="(max-width: 768px) 100vw, 46vw"
              />
            </div>

            <div>
              <span className="font-display text-[13px] font-semibold tracking-[0.16em] text-blue uppercase">
                {item.tag}
              </span>
              <p className="mt-1.5 mb-4.5 text-[15px] text-sub">{item.kicker}</p>
              <p className="text-[clamp(36px,4.6vw,64px)] leading-[1.05] font-light text-ink">
                {item.stat}
              </p>
              <p className="my-4.5 max-w-[48ch] text-sub">{item.description}</p>
              <MoreLink href={item.link.href}>{item.link.label}</MoreLink>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

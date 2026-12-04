import { cmsValue } from '@/lib/cms'
import { Lightbulb, Sun, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { MoreLink } from '@/components/common/MoreLink'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'

type ServiceCard = {
  id: string
  title: string
  icon: LucideIcon
  items: string[]
  cta: string
}

function getSERVICES(): ServiceCard[] {
  const cards = cmsValue("home.services", 'cards', [
  {
    "id": "solar",
    "title": "Solar Service",
    "items": [
      "Panel cleaning & washing",
      "Inverter repair & replacement",
      "Generation drop diagnosis",
      "Wiring, MC4 & earthing checks",
      "Net-meter & DISCOM support",
      "Annual Maintenance Contract"
    ],
    "cta": "Book solar service"
  },
  {
    "id": "electrical",
    "title": "Electrical Service",
    "items": [
      "Panel repair & breakdown support",
      "APFC tuning & capacitor replacement",
      "Industrial & commercial wiring",
      "Earthing & lightning protection",
      "DG set, UPS & stabilizer servicing",
      "Preventive maintenance & AMC"
    ],
    "cta": "Book electrical service"
  },
  {
    "id": "electronics",
    "title": "Electronics Service",
    "items": [
      "LED & street light repair",
      "High mast & flood light maintenance",
      "Solar street light battery replacement",
      "Driver & power supply repair",
      "Smart home device setup",
      "Lighting AMC for campuses"
    ],
    "cta": "Book electronics service"
  }
])
  return cards.map(card => ({ ...card, icon: ({ solar:Sun, electrical:Zap, electronics:Lightbulb } as Record<string,LucideIcon>)[card.id] ?? Zap }))
}

export function ServicesSection() {
  return (
    <Section id="services" variant="soft">
      <SectionHeading
        eyebrow={cmsValue("home.services", "eyebrow_Service_Maintenance", "Service & Maintenance")}
        title={[cmsValue("home.services", "text_We_keep_it", "We keep it "), cmsValue("home.services", "running", "running.")]}
        lede={cmsValue("home.services", "lede_Repair_servicing_and_annual_maintenance", "Repair, servicing and annual maintenance contracts — for systems we installed and systems we didn't.")}
      />

      <Reveal className="grid gap-5 md:grid-cols-3" stagger={0.1}>
        {getSERVICES().map(({ id, title, icon: Icon, items, cta }) => (
          <article
            key={id}
            className="flex flex-col gap-3 rounded-lg border border-line bg-white px-7.5 py-8.5 transition-[box-shadow,border-color] duration-250 hover:border-transparent hover:shadow-[0_18px_40px_rgba(10,27,51,0.08)]"
          >
            <span className="grid size-12 place-items-center rounded-full bg-[#EEF4FC]">
              <Icon className="size-6 text-blue" strokeWidth={1.8} aria-hidden="true" />
            </span>

            <h3 className="text-[23px] font-semibold text-ink">{title}</h3>

            <ul className="mt-1 mb-3.5 grid gap-2.5">
              {items.map((item) => (
                <li key={item} className="relative pl-4.5 text-[15.5px] text-[#33435C]">
                  <span
                    className="absolute top-[0.65em] left-0 size-[7px] rounded-full bg-sun"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <MoreLink
              href={cmsValue("home.services", "href_servicerequest", "#service-request")}
              className="mt-auto"
              // Read by the service-request form to preselect the right service.
              data-service={id}
            >
              {cta}
            </MoreLink>
          </article>
        ))}
      </Reveal>
    </Section>
  )
}

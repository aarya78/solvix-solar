import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'

type Deliverable = { src: string; category: string; caption: string }

/**
 * Real photographs from Solvix project sites. These are the original camera
 * files, not the upscaled stock set, so they stay as plain <img>.
 */
const DELIVERABLES: Deliverable[] = [
  { src: 'solar2', category: 'Solar · 16 kW on-grid', caption: 'Balod, Chhattisgarh' },
  { src: 'solar1', category: 'Solar', caption: 'Residential rooftop' },
  { src: 'el_mast', category: 'Electronics', caption: 'High mast lighting' },
  { src: 'el_street', category: 'Electronics', caption: 'LED street lighting' },
  { src: 'el_night', category: 'Solar lighting', caption: 'Solar light installation' },
  { src: 'el_solarmast', category: 'Solar lighting', caption: 'Solar high mast' },
  { src: 'cx_panel', category: 'Electrical capex', caption: 'PCC panel' },
  { src: 'cx_wiring', category: 'Electrical capex', caption: 'MCC panel wiring' },
  { src: 'cx_apfc', category: 'Electrical capex', caption: 'APFC panel' },
  { src: 'cx_open', category: 'Electrical capex', caption: 'Distribution panel on site' },
  { src: 'dl_dg', category: 'Equipment', caption: '125 kVA DG set' },
  { src: 'dl_worker', category: 'Workshop', caption: 'Transformer coil winding' },
]

export function ProjectsSection() {
  return (
    <Section id="projects" variant="soft">
      <SectionHeading
        eyebrow="Our Deliverables"
        title={['Real work, ', 'delivered on site.']}
        lede="Photos from our own project sites across Chhattisgarh — solar plants, panels, lighting and power equipment."
      />

      <Reveal
        className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4"
        stagger={0.04}
      >
        {DELIVERABLES.map((d) => (
          <figure
            key={d.src}
            className="group m-0 overflow-hidden rounded-lg border border-line bg-white"
          >
            <div className="overflow-hidden">
              <img
                src={`/assets/${d.src}.jpg`}
                alt={d.caption}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover transition-transform duration-[600ms] group-hover:scale-[1.06]"
              />
            </div>
            <figcaption className="px-3.5 pt-3 pb-3.5">
              <small className="block font-display text-[11px] font-semibold tracking-[0.14em] text-blue uppercase">
                {d.category}
              </small>
              <span className="font-display text-[15px] font-semibold text-ink">
                {d.caption}
              </span>
            </figcaption>
          </figure>
        ))}
      </Reveal>
    </Section>
  )
}

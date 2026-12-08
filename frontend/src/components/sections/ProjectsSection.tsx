import { cmsValue } from '@/lib/cms'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import Masonry, { type MasonryItem } from '@/components/Masonry'

type Deliverable = { src: string; category: string; caption: string }

/**
 * Real photographs from Solvix project sites. These are the original camera
 * files, not the upscaled stock set.
 */
function getDELIVERABLES(): Deliverable[] { return [
  { src: 'solar2', category: "Solar · 16 kW on-grid", caption: "Balod, Chhattisgarh" },
  { src: 'solar1', category: "Solar", caption: "Residential rooftop" },
  { src: 'el_mast', category: "Electronics", caption: "High mast lighting" },
  { src: 'el_street', category: "Electronics", caption: "LED street lighting" },
  { src: 'el_night', category: "Solar lighting", caption: "Solar light installation" },
  { src: 'el_solarmast', category: "Solar lighting", caption: "Solar high mast" },
  { src: 'cx_panel', category: "Electrical capex", caption: "PCC panel" },
  { src: 'cx_wiring', category: "Electrical capex", caption: "MCC panel wiring" },
  { src: 'cx_apfc', category: "Electrical capex", caption: "APFC panel" },
  { src: 'cx_open', category: "Electrical capex", caption: "Distribution panel on site" },
  { src: 'dl_dg', category: "Equipment", caption: "125 kVA DG set" },
  { src: 'dl_worker', category: "Workshop", caption: "Transformer coil winding" },
]
}

export function ProjectsSection() {
  const items: MasonryItem[] = cmsValue("home.projects", "deliverables", getDELIVERABLES()).map((d) => ({
    id: d.src,
    img: /^(?:\/|https?:\/\/)/.test(d.src) ? d.src : `/assets/${d.src}.jpg`,
    title: d.category,
    description: d.caption,
    alt: d.caption,
  }))

  return (
    <Section id="projects" variant="soft">
      <SectionHeading
        eyebrow={cmsValue("home.projects", "eyebrow_Our_Deliverables", "Our Deliverables")}
        title={[cmsValue("home.projects", "text_Real_work", "Real work, "), cmsValue("home.projects", "text_delivered_on_site", "delivered on site.")]}
        lede={cmsValue("home.projects", "lede_Photos_from_our_own_project", "Photos from our own project sites across Chhattisgarh — solar plants, panels, lighting and power equipment.")}
      />

      <Masonry
        items={items}
        columns="auto"
        columnWidth={260}
        gap={14}
        radius={12}
        captions="hover"
        hoverEffect="zoom"
        className="w-full"
      />
    </Section>
  )
}

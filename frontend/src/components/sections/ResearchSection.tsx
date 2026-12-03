import { cmsValue } from '@/lib/cms'
﻿import { ArrowUpRight } from 'lucide-react'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'

type Paper = {
  journal: string
  date: string
  title: string
  meta: string
  url?: string
}

function getPAPERS(): Paper[] { return [
  {
    journal: 'IJRAR',
    date: 'October 2026',
    title: "Cooling Techniques for Lithium-ion Batteries in Renewable Energy Systems",
    meta: 'Vol. 13, Issue 4 · pp. 806–813 · Paper ID IJRAR26D1315 · UGC Approved Journal No. 43602',
    url: 'http://www.ijrar.org/viewfull.php?&p_id=IJRAR26D1315',
  },
  {
    journal: 'Dogo Rangsang Research Journal',
    date: 'April 2023',
    title:
      "Sustainable Passive Cooling Techniques for Power Improvement and Temperature Reduction of PV Panels — An Experimental Comparative Approach",
    meta: 'Vol. 13, Issue 4, No. 05 · UGC CARE Group I · ISSN 2347-7180',
  },
]
}

export function ResearchSection() {
  return (
    <Section id="research">
      <SectionHeading
        eyebrow={cmsValue("home.research", "eyebrow_Research_Publications", "Research & Publications")}
        title={[cmsValue("home.research", "text_Engineering", "Engineering "), cmsValue("home.research", "text_backed_by_research", "backed by research.")]}
      />

      <Reveal className="border-t border-line" stagger={0.12}>
        {cmsValue("home.research", "papers", getPAPERS()).map((paper) => (
          <article
            key={paper.title}
            className="grid items-baseline gap-2 border-b border-line py-7.5 md:grid-cols-[200px_minmax(0,1fr)_auto] md:gap-7"
          >
            <div className="text-sm text-sub">
              <b className="block font-display text-[13px] font-semibold tracking-[0.12em] text-blue uppercase">
                {paper.journal}
              </b>
              {paper.date}
            </div>

            <div>
              <h3 className="text-[clamp(19px,1.8vw,24px)] leading-[1.35] font-medium text-ink">
                {paper.title}
              </h3>
              <p className="mt-2 text-[15px] text-sub">{paper.meta}</p>
            </div>

            {paper.url ? (
              <a
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 self-start border-b-[1.5px] border-ink pb-[3px] font-display text-[15px] font-semibold text-ink no-underline transition-colors hover:border-blue hover:text-blue md:self-auto"
              >
                {cmsValue("home.research", "text_Read", "Read")}<ArrowUpRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <span />
            )}
          </article>
        ))}
      </Reveal>
    </Section>
  )
}

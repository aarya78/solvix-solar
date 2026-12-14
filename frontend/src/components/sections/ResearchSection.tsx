import { cmsValue } from '@/lib/cms'
import { SideStackCards, type StackCard } from '@/components/common/SideStackCards'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'

type Paper = {
  journal: string
  date: string
  title: string
  meta: string
  src?: string
}

function getPAPERS(): Paper[] { return [
  {
    journal: 'IJRAR',
    date: 'October 2026',
    title: "Cooling Techniques for Lithium-ion Batteries in Renewable Energy Systems",
    meta: 'Vol. 13, Issue 4 · pp. 806–813 · Paper ID IJRAR26D1315 · UGC Approved Journal No. 43602',
    src: '/assets/article_lithium_ion_battery_cooling%20(1).html',
  },
  {
    journal: 'Dogo Rangsang Research Journal',
    date: 'April 2023',
    title:
      "Sustainable Passive Cooling Techniques for Power Improvement and Temperature Reduction of PV Panels — An Experimental Comparative Approach",
    meta: 'Vol. 13, Issue 4, No. 05 · UGC CARE Group I · ISSN 2347-7180',
    src: '/assets/article_pv_panel_passive_cooling%20(1).html',
  },
]
}

const ARTICLE_PAGES: Record<string, string> = {
  IJRAR: '/assets/article_lithium_ion_battery_cooling%20(1).html',
  'Dogo Rangsang Research Journal': '/assets/article_pv_panel_passive_cooling%20(1).html',
}

const PALETTE = [
  { color: '#0a1b33', ink: '#ffffff' },
  { color: '#f2a007', ink: '#0a1b33' },
  { color: '#ffffff', ink: '#0a1b33' },
  { color: '#dce6f3', ink: '#0a1b33' },
]

export function ResearchSection() {
  const cards: StackCard[] = cmsValue("home.research", "papers", getPAPERS()).map((paper, i) => ({
    tag: paper.journal,
    title: paper.title,
    text: paper.date,
    points: paper.meta.split(' · '),
    // CMS entries carry no `src`, so fall back to the bundled article page for the journal.
    src: paper.src ?? ARTICLE_PAGES[paper.journal],
    ...PALETTE[i % PALETTE.length]!,
  }))

  return (
    <Section id="research">
      <SectionHeading
        title={[cmsValue("home.research", "text_Engineering", "Engineering "), cmsValue("home.research", "text_backed_by_research", "backed by research.")]}
      />

      <SideStackCards cards={cards} />
    </Section>
  )
}

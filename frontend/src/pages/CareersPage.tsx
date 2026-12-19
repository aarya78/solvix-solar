import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { JobApplicationDialog } from '@/components/careers/JobApplicationDialog'
import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Button } from '@/components/ui/button'
import { CAREER_ROLES } from '@/data/careers'
import { CONTACT } from '@/data/navigation'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

const mailto = (subject: string) => `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`

export default function CareersPage() {
  useSmoothScroll()
  const [applying, setApplying] = useState<string | null>(null)
  return <>
    <Header />
    <main id="top">
      <h1 className="sr-only">Solar jobs and engineering careers at Solvix Group, Bhilai</h1>
      <Section id="roles" variant="soft">
        <SectionHeading
          title={['Find your ', 'role', ' at Solvix.']}
        />
        <Reveal className="border-t border-line" stagger={0.08}>
          {CAREER_ROLES.map((role) => (
            <article
              key={role.title}
              className="grid items-baseline gap-2 border-b border-line py-7 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_120px_auto] md:gap-7"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">{role.title}</h3>
                <p className="mt-1 text-sm text-sub">{role.team}</p>
              </div>
              <p className="text-[15px] text-sub">{role.location}</p>
              <p className="text-[15px] text-sub">{role.type}</p>
              <button
                type="button"
                onClick={() => setApplying(role.title)}
                className="group inline-flex cursor-pointer items-center gap-2 self-start border-b-[1.5px] border-ink pb-[3px] font-display text-[15px] font-semibold text-ink transition-colors hover:border-blue hover:text-blue md:self-auto"
              >
                Apply
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </button>
            </article>
          ))}
        </Reveal>
      </Section>

      <Section variant="dark">
        <SectionHeading
          dark
          title={['Tell us what you ', 'can build.', '']}
          lede={`Send your CV to ${CONTACT.email}. We keep strong applications on file for new openings.`}
          action={
            <Button asChild className="h-12 rounded-lg bg-white px-6 text-navy-900 hover:bg-white/90">
              <a href={mailto('Career at Solvix')}>Send your CV</a>
            </Button>
          }
        />
      </Section>
    </main>
    <Footer />
    <AskSolvix />
    {applying && <JobApplicationDialog role={applying} onOpenChange={(open) => { if (!open) setApplying(null) }} />}
  </>
}

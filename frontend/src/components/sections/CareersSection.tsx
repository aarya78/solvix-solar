import { MoreLink } from '@/components/common/MoreLink'
import { Picture } from '@/components/common/Picture'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { CONTACT } from '@/data/navigation'

const TILES = [
  {
    title: 'Job Opportunities',
    hint: 'Engineers, technicians, sales',
    href: `mailto:${CONTACT.email}?subject=${encodeURIComponent('Job application')}`,
    photo: 'scene_bess',
  },
  {
    title: 'Our Values',
    hint: 'Integrity, engineering, innovation',
    href: '#about',
    photo: 'scene_solar',
  },
  {
    title: 'Life at Solvix',
    hint: 'On rooftops and in panel shops',
    href: '#projects',
    photo: 'team_install',
  },
  {
    title: 'Internships',
    hint: 'For engineering students',
    href: `mailto:${CONTACT.email}?subject=${encodeURIComponent('Internship application')}`,
    photo: 'scene_wind',
  },
]

export function CareersSection() {
  return (
    <Section id="careers" variant="soft">
      <SectionHeading
        eyebrow="Join Us"
        title={["Build India's ", 'clean-energy future', ' with us.']}
        action={
          <MoreLink
            href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Career at Solvix')}`}
          >
            Send your CV
          </MoreLink>
        }
      />

      <Reveal className="grid grid-cols-2 gap-4 lg:grid-cols-4" stagger={0.08}>
        {TILES.map((tile) => (
          <a
            key={tile.title}
            href={tile.href}
            className="group relative flex aspect-[3/4] items-end overflow-hidden rounded-lg text-white no-underline"
          >
            <Picture
              name={tile.photo}
              alt=""
              className="absolute inset-0 size-full"
              sizes="(max-width: 1024px) 50vw, 25vw"
              imgClassName="transition-transform duration-[700ms] group-hover:scale-[1.06]"
            />
            <span
              className="absolute inset-0 z-1 bg-[linear-gradient(180deg,rgba(10,27,51,0)_38%,rgba(10,27,51,0.9)_100%)]"
              aria-hidden="true"
            />
            <span className="relative z-2 p-5.5 font-display text-xl font-semibold">
              {tile.title}
              <small className="block font-sans text-sm font-normal text-[#D6E0EE]">
                {tile.hint}
              </small>
            </span>
          </a>
        ))}
      </Reveal>

      <p className="mt-4.5 text-[13px] text-sub">
        Send your CV to{' '}
        <a href={`mailto:${CONTACT.email}`} className="font-semibold">
          {CONTACT.email}
        </a>
      </p>
    </Section>
  )
}

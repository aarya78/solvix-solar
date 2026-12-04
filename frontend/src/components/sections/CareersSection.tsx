import { cmsBlock, cmsValue } from '@/lib/cms'
import { MoreLink } from '@/components/common/MoreLink'
import { Picture } from '@/components/common/Picture'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { CONTACT } from '@/data/navigation'

const TILES = [
  { title:'Job Opportunities', hint:'Engineers, technicians, sales', href:'', emailSubject:'Job application', photo:'scene_bess', alt:'' },
  { title:'Our Values', hint:'Integrity, engineering, innovation', href:'#about', emailSubject:'', photo:'scene_solar', alt:'' },
  { title:'Life at Solvix', hint:'On rooftops and in panel shops', href:'#projects', emailSubject:'', photo:'team_install', alt:'' },
  { title:'Internships', hint:'For engineering students', href:'', emailSubject:'Internship application', photo:'scene_wind', alt:'' },
]

export function CareersSection() {
  return (
    <Section id="careers" variant="soft">
      <SectionHeading
        eyebrow={cmsValue("home.careers", "eyebrow_Join_Us", "Join Us")}
        title={[cmsValue("home.careers", "text_Build_Indias", "Build India's "), cmsValue("home.careers", "text_cleanenergy_future", "clean-energy future"), cmsValue("home.careers", "text_with_us", " with us.")]}
        action={
          <MoreLink
            href={`mailto:${cmsBlock("contact.details", CONTACT).email}?subject=${encodeURIComponent(cmsValue("home.careers", "text_Career_at_Solvix", "Career at Solvix"))}`}
          >
            {cmsValue("home.careers", "text_Send_your_CV", "Send your CV")}</MoreLink>
        }
      />

      <Reveal className="grid grid-cols-2 gap-4 lg:grid-cols-4" stagger={0.08}>
        {cmsValue('home.careers','tiles',TILES).map((tile) => (
          <a
            key={tile.title}
            href={tile.href || `mailto:${cmsBlock('contact.details',CONTACT).email}?subject=${encodeURIComponent(tile.emailSubject)}`}
            className="group relative flex aspect-[3/4] items-end overflow-hidden rounded-lg text-white no-underline"
          >
            <Picture
              name={tile.photo}
              alt={tile.alt}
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
        {cmsValue("home.careers", "text_Send_your_CV_to", "Send your CV to")}{' '}
        <a href={`mailto:${cmsBlock("contact.details", CONTACT).email}`} className="font-semibold">
          {cmsBlock("contact.details", CONTACT).email}
        </a>
      </p>
    </Section>
  )
}

import { cmsValue } from '@/lib/cms'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'

export function ClientsSection() {
  return (
    <Section id="clients">
      <SectionHeading
        eyebrow={cmsValue("home.clients", "eyebrow_Customers_Served", "Customers Served")}
        title={[cmsValue("home.clients", "text_Trusted_by_businesses", "Trusted by businesses "), cmsValue("home.clients", "text_that_matter", "that matter.")]}
      />

      <Reveal>
        <div className="rounded-lg border border-line bg-white p-[clamp(16px,4vw,48px)]">
          <img
            src={cmsValue("home.clients", "src_assetsclientspng", "/assets/clients.png")}
            alt={cmsValue("home.clients", "alt_Client_logos_ABIS_IB_Group", "Client logos: ABIS, IB Group, Avinash, Aparna Carbons, ASH, Hotel Central Park, Shakambari Aromatics, Shreem, Golden Arm India, URC, Blue Earth Group")}
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
        </div>
      </Reveal>
    </Section>
  )
}

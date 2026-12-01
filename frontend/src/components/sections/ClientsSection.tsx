import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'

export function ClientsSection() {
  return (
    <Section id="clients">
      <SectionHeading
        eyebrow="Customers Served"
        title={['Trusted by businesses ', 'that matter.']}
      />

      <Reveal>
        <div className="rounded-lg border border-line bg-white p-[clamp(16px,4vw,48px)]">
          <img
            src="/assets/clients.png"
            alt="Client logos: ABIS, IB Group, Avinash, Aparna Carbons, ASH, Hotel Central Park, Shakambari Aromatics, Shreem, Golden Arm India, URC, Blue Earth Group"
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
        </div>
      </Reveal>
    </Section>
  )
}

import { Link } from 'react-router-dom'
import { Section } from '@/components/common/Section'
import { CONTACT } from '@/data/navigation'

// Page copy for /services. Every service named here is one the site already lists
// (the home "Service & Maintenance" cards and the service-request form). Do not add
// inspection, commissioning, monitoring or asset-management wording until Solvix
// confirms those as services.
const SOLAR_SCOPE = [
  ['Panel cleaning and washing', 'Removes dust and dirt that cut generation.'],
  ['Inverter repair and replacement', 'Fault finding, repair or replacement of the inverter.'],
  ['Generation drop diagnosis', 'Tracing why a plant produces less than it should.'],
  ['Wiring, MC4 and earthing checks', 'Checks on the connections and earthing that keep a plant safe.'],
  ['Net-meter and DISCOM support', 'Help with the metering and utility side of a plant.'],
  ['Annual Maintenance Contract', 'Planned maintenance visits under a yearly contract.'],
] as const

export function ServicesIntro() {
  return (
    <Section className="!pb-0 !pt-[clamp(112px,12vw,148px)]">
      <div className="max-w-[820px]">
        <h1 className="font-display text-[clamp(28px,3.8vw,46px)] font-semibold leading-[1.1] tracking-tight text-ink">
          Solar O&amp;M services and plant maintenance in Bhilai
        </h1>
        <p className="mt-5 text-[17px] leading-relaxed text-body">
          Solvix Group repairs, services and maintains solar panels and plants from our base in Bhilai,
          Chhattisgarh, for systems we installed and systems we didn&rsquo;t. We also service electrical
          panels and LED, solar street and high-mast lighting. Tell us what needs attention in the
          request form below.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#service-request" className="inline-flex min-h-11 items-center rounded-lg bg-blue px-5 font-display text-[15px] font-semibold text-white">
            Request a service visit
          </a>
          <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-line px-5 font-display text-[15px] font-semibold text-ink">
            Chat on WhatsApp
          </a>
        </div>
      </div>

      <h2 className="mt-14 font-display text-[clamp(22px,2.6vw,30px)] font-semibold text-ink">
        What our solar panel maintenance covers
      </h2>
      <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SOLAR_SCOPE.map(([title, text]) => (
          <li key={title} className="rounded-lg border border-line bg-white p-5">
            <h3 className="font-display text-[17px] font-semibold text-ink">{title}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-body">{text}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 font-display text-[clamp(22px,2.6vw,30px)] font-semibold text-ink">
        How a service request works
      </h2>
      <ol className="mt-5 grid max-w-[820px] list-decimal gap-3 pl-5 text-[16px] leading-relaxed text-body">
        <li>Choose Solar, Electrical, Electronics &amp; Lighting, Battery or Wind service and answer a few quick questions.</li>
        <li>Pick how urgent it is: normal (within 3 days), urgent (within 24 hours) or emergency (system down).</li>
        <li>We save your request with a reference number, then you can share photos or follow up on WhatsApp or by phone.</li>
      </ol>
      <p className="mt-5 max-w-[820px] text-[16px] leading-relaxed text-body">
        Looking for a new solar installation instead? See{' '}
        <Link to="/" className="font-semibold text-blue underline">our solar EPC work</Link>{' '}
        or <Link to="/contact" className="font-semibold text-blue underline">contact our Bhilai team</Link>.
      </p>
    </Section>
  )
}

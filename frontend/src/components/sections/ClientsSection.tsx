import { cmsValue } from '@/lib/cms'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'
import { useIsMobile } from '@/hooks/use-mobile'
import LogoLoop, { type LogoLoopItem } from '@/components/LogoLoop'

const CLIENT_LOGO_FILES = [
  'client-1.png',
  'client-2.png',
  'client-11.png',
  'clients-3.png',
  'clients-4.png',
  'clients-5.png',
  'clients-6.png',
  'clients-7.png',
  'clients-8.png',
  'clients-9.png',
  'clients-10.png',
]

export function ClientsSection() {
  const compact = useIsMobile()
  const logos: LogoLoopItem[] = CLIENT_LOGO_FILES.map((file) => ({
    src: `/assets/clients/${file}`,
    alt: 'Solvix client logo',
  }))

  return (
    <section id="clients" className="flex h-dvh min-h-[560px] w-full scroll-mt-[76px] flex-col overflow-hidden bg-paper">
      <div className="wrap shrink-0 pt-28">
        <SectionHeading
          title={[cmsValue("home.clients", "text_Trusted_by_businesses", "Trusted by businesses "), cmsValue("home.clients", "text_that_matter", "that matter.")]}
        />
      </div>

      <Reveal delay={0.8} y={0} className="flex min-h-0 w-full flex-1 items-center">
        <LogoLoop
          logos={logos}
          speed={80}
          direction="left"
          logoHeight={compact ? 64 : 96}
          gap={compact ? 44 : 72}
          pauseOnHover
          fadeOut
          fadeOutWidth={0.1}
          scaleOnHover
          ariaLabel="Customers served"
          className="w-full"
        />
      </Reveal>
    </section>
  )
}

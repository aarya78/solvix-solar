import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ServicesIntro } from '@/components/sections/ServicesIntro'
import { ServiceRequestSection } from '@/components/sections/ServiceRequestSection'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

export default function ServicesPage() {
  useSmoothScroll()
  return <>
    <Header />
    <main id="top">
      <ServicesIntro />
      <ServiceRequestSection />
    </main>
    <Footer />
    <AskSolvix />
  </>
}

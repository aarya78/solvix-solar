import { cmsValue } from '@/lib/cms'
import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ServiceRequestSection } from '@/components/sections/ServiceRequestSection'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

export default function ServicesPage() {
  useSmoothScroll()
  return <>
    <Header />
    <main id="top">
      <h1 className="sr-only">{cmsValue("home.serviceRequest", "eyebrow_Request_a_Service", "Request a Service")}</h1>
      <ServiceRequestSection />
    </main>
    <Footer />
    <AskSolvix />
  </>
}

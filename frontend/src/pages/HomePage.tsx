import { cmsValue } from '@/lib/cms'
import { Navigate, useLocation } from 'react-router-dom'
import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { AboutSection } from '@/components/sections/AboutSection'
import { BusinessesSection } from '@/components/sections/BusinessesSection'
import { CareersSection } from '@/components/sections/CareersSection'
import { ClientsSection } from '@/components/sections/ClientsSection'
import { FilmSection } from '@/components/sections/FilmSection'
import { FutureSection } from '@/components/sections/FutureSection'
import { HeroSection } from '@/components/sections/HeroSection'
import { ImpactSection } from '@/components/sections/ImpactSection'
import { InvestorsSection } from '@/components/sections/InvestorsSection'
import { ProjectsSection } from '@/components/sections/ProjectsSection'
import { PricingSection } from '@/components/sections/PricingSection'
import { ResearchSection } from '@/components/sections/ResearchSection'
import { ServiceRequestSection } from '@/components/sections/ServiceRequestSection'
import { ServicesSection } from '@/components/sections/ServicesSection'
import { UpdatesSection } from '@/components/sections/UpdatesSection'
import { useAccount } from '@/hooks/useAccount'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import { isPremium } from '@/lib/access'

export default function HomePage() {
  useSmoothScroll()
  const account = useAccount()
  const { hash } = useLocation()
  // Premium accounts already have everything the pricing section sells, so it
  // is dropped from the page for them rather than hidden with CSS.
  const user = account.data?.user
  const showPricing = !user || !isPremium(user)
  if (hash === '#calculator') return <Navigate to={cmsValue("home.page", "to_tools", "/tools")} replace />
  if (hash === '#contact') return <Navigate to={cmsValue("home.page", "to_contact", "/contact")} replace />
  if (hash === '#panel-designer') return <Navigate to={cmsValue("home.page", "to_toolstabpaneldesigner", "/tools?tab=panel-designer")} replace />

  return (
    <>
      <Header />

      <main id="top">
        <HeroSection />
        <AboutSection />
        <FilmSection />
        <BusinessesSection />
        <ImpactSection />
        <FutureSection />
        <ServicesSection />
        <ServiceRequestSection />
        {showPricing && <PricingSection />}

        <ProjectsSection />
        <ResearchSection />
        <UpdatesSection />
        <ClientsSection />
        <CareersSection />
        <InvestorsSection />
      </main>

      <Footer />
      <AskSolvix />
    </>
  )
}

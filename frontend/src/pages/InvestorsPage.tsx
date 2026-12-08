import { cmsValue } from '@/lib/cms'
import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { InvestorsSection } from '@/components/sections/InvestorsSection'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

export default function InvestorsPage() {
  useSmoothScroll()
  return <>
    <Header />
    <main id="top">
      <h1 className="sr-only">{cmsValue("home.investors", "eyebrow_Investors_Partnerships", "Investors & Partnerships")}</h1>
      <InvestorsSection />
    </main>
    <Footer />
    <AskSolvix />
  </>
}

import { cmsValue } from '@/lib/cms'
import { AskSolvix } from '@/components/layout/AskSolvix'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ContactSection } from '@/components/sections/ContactSection'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

export default function ContactPage() {
  useSmoothScroll()
  return <>
    <Header />
    <main id="top">
      <h1 className="sr-only">{cmsValue("contact.page", "text_Contact_Solvix", "Contact Solvix")}</h1>
      <ContactSection />
    </main>
    <Footer />
    <AskSolvix />
  </>
}

import { cmsValue } from '@/lib/cms'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { animate } from 'motion'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import { ConsentBanner } from './components/layout/ConsentBanner'
import { PageViewTracker } from './components/layout/PageViewTracker'
import { ArcRevealHero } from './components/ui/arc-preloader-hero'

const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const CareersPage = lazy(() => import('./pages/CareersPage'))
const InvestorsPage = lazy(() => import('./pages/InvestorsPage'))
const ServicesPage = lazy(() => import('./pages/ServicesPage'))
const NewsPage = lazy(() => import('./pages/NewsPage'))
const ArticlePage = lazy(() => import('./pages/ArticlePage'))

const LoginPage = lazy(() => import('./pages/LoginPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const PanelDesignerPage = lazy(() => import('./pages/PanelDesignerPage'))
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'))
const ToolsPage = lazy(() => import('./pages/ToolsPage'))
const AdminApp = lazy(() => import('./admin/AdminApp'))

/** Each new page opens at the top, unless the link points at a section. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

/** A navy curtain rises over the page, the new route renders underneath, and the curtain drops away. */
const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const

const PAGE_TITLES: Record<string, string> = {
  '/': 'Home',
  '/news': 'Recent Updates',
  '/services': 'Services',
  '/investors': 'Investors & Partners',
  '/careers': 'Careers',
  '/contact': 'Contact',
  '/privacy': 'Privacy Policy',
  '/tools': 'Tools',
  '/panel-designer': 'Panel Designer',
  '/subscription': 'Subscription',
  '/account': 'Account',
  '/login': 'Sign in',
}

function pageTitle(pathname: string) {
  return PAGE_TITLES[pathname] ?? (pathname.startsWith('/news/') ? 'Recent Updates' : 'Solvix Group')
}

const INTRO_GREETINGS = [
  { text: 'Welcome.' },
  { text: 'to' },
  { text: 'Solvix Group.' },
]

/** Set once the welcome intro has played to the end, so it never replays in this browser. */
const INTRO_SEEN_KEY = 'solvix_intro_seen'

function hasSeenIntro() {
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === 'true'
  } catch {
    // Storage blocked (private mode, policy): show the intro, as a first visit would.
    return false
  }
}

export default function App() {
  const location = useLocation()
  const [shown, setShown] = useState(location)
  // The intro and the route curtain are for the public site only, never the admin panel.
  // Decided before the first render, so a returning visitor never sees the intro flash.
  const [introOpen, setIntroOpen] = useState(() => !location.pathname.startsWith('/admin') && !hasSeenIntro())
  // Called by the intro only after its reveal animation has finished, never earlier, so a
  // visitor who leaves mid-intro sees it again next time. Setting the flag twice is harmless.
  const finishIntro = useCallback(() => {
    try {
      window.localStorage.setItem(INTRO_SEEN_KEY, 'true')
    } catch {
      /* storage blocked: the intro may show again next visit */
    }
    // Unmount after the intro's own fade-out, otherwise the page cuts in abruptly.
    window.setTimeout(() => setIntroOpen(false), 250)
  }, [])

  // Keep the page from scrolling underneath the intro. Wheel input is stopped before the
  // smooth scroller sees it; the lock is released as soon as the intro unmounts.
  useEffect(() => {
    if (!introOpen) return
    const html = document.documentElement
    const previous = html.style.overflow
    html.style.overflow = 'hidden'
    const stop = (event: Event) => {
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    window.addEventListener('wheel', stop, { passive: false, capture: true })
    window.addEventListener('touchmove', stop, { passive: false, capture: true })
    return () => {
      html.style.overflow = previous
      window.removeEventListener('wheel', stop, { capture: true })
      window.removeEventListener('touchmove', stop, { capture: true })
    }
  }, [introOpen])
  const [phase, setPhase] = useState<'idle' | 'reveal'>('idle')
  const curtainRef = useRef<HTMLDivElement>(null)
  const [title, setTitle] = useState('')
  const [titleVisible, setTitleVisible] = useState(false)

  useEffect(() => {
    if (location === shown) return
    const curtain = curtainRef.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const inAdmin = location.pathname.startsWith('/admin') || shown.pathname.startsWith('/admin')
    if (!curtain || reduced || inAdmin || location.pathname === shown.pathname) {
      setShown(location)
      return
    }
    setTitle(pageTitle(location.pathname))
    let cancelled = false
    ;(async () => {
      await animate(curtain, { transform: ['translateY(100%)', 'translateY(0%)'] }, { duration: 0.5, ease: CURTAIN_EASE })
      if (cancelled) return
      setTitleVisible(true)
      await new Promise((resolve) => window.setTimeout(resolve, 1200))
      if (cancelled) return
      setShown(location)
      setPhase('reveal')
    })()
    return () => { cancelled = true }
  }, [location, shown])

  useEffect(() => {
    if (phase !== 'reveal' || !curtainRef.current) return
    ;(async () => {
      setTitleVisible(false)
      await animate(curtainRef.current!, { transform: ['translateY(0%)', 'translateY(-100%)'] }, { duration: 0.6, ease: CURTAIN_EASE })
      setPhase('idle')
    })()
  }, [phase])

  return (
    <>
    {introOpen && (
      <ArcRevealHero
        greetings={INTRO_GREETINGS}
        onComplete={finishIntro}
        className="fixed inset-0 z-[300] min-h-0 bg-transparent [--background:var(--ink)] [--foreground:var(--paper)]"
        introClassName="bg-white"
        greetingClassName="font-display font-semibold text-ink"
      />
    )}
    <ScrollToTop />
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] flex items-center justify-center bg-ink px-6 text-center"
      style={{ transform: 'translateY(100%)' }}
    >
      <span
        className={`font-display text-4xl font-semibold text-white transition-opacity duration-500 sm:text-6xl ${titleVisible ? 'opacity-100' : 'opacity-0'}`}
      >
        {title}
      </span>
    </div>
    <Routes location={shown}>
      <Route path="/" element={<HomePage />} />
      <Route path="/news" element={<Suspense fallback={<div className="p-8">Loading updates…</div>}><NewsPage /></Suspense>} />
      <Route path="/news/:slug" element={<Suspense fallback={<div className="p-8">Loading article…</div>}><ArticlePage /></Suspense>} />
      <Route path="/services" element={<Suspense fallback={<div className="p-8">Loading services…</div>}><ServicesPage /></Suspense>} />
      <Route path="/investors" element={<Suspense fallback={<div className="p-8">Loading investors…</div>}><InvestorsPage /></Suspense>} />
      <Route path="/privacy" element={<Suspense fallback={<div className="p-8">Loading privacy policy…</div>}><PrivacyPage /></Suspense>} />
      <Route path="/careers" element={<Suspense fallback={<div className="p-8">Loading careers.</div>}><CareersPage /></Suspense>} />
      <Route path="/contact" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_contact", "Loading contact…")}</div>}><ContactPage /></Suspense>} />
      <Route path="/login" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_signin", "Loading sign-in…")}</div>}><LoginPage /></Suspense>} />
      <Route path="/account" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_account", "Loading account…")}</div>}><AccountPage /></Suspense>} />
      <Route path="/subscription" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_plan", "Loading plan…")}</div>}><SubscriptionPage /></Suspense>} />
      <Route path="/panel-designer" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_panel_designer", "Loading panel designer…")}</div>}><PanelDesignerPage /></Suspense>} />
      <Route path="/tools" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_tools", "Loading tools…")}</div>}><ToolsPage /></Suspense>} />
      <Route path="/admin/*" element={<Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading admin…</div>}><AdminApp /></Suspense>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    <ConsentBanner />
    <PageViewTracker />
    </>
  )
}

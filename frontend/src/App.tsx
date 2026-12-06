import { cmsValue } from '@/lib/cms'
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import { ConsentBanner } from './components/layout/ConsentBanner'
import { PageViewTracker } from './components/layout/PageViewTracker'

const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))

const LoginPage = lazy(() => import('./pages/LoginPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const PanelDesignerPage = lazy(() => import('./pages/PanelDesignerPage'))
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'))
const ToolsPage = lazy(() => import('./pages/ToolsPage'))
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/privacy" element={<Suspense fallback={<div className="p-8">Loading privacy policy…</div>}><PrivacyPage /></Suspense>} />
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

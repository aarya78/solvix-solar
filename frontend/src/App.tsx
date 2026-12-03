import { cmsValue } from '@/lib/cms'
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

const AdminPage = lazy(() => import('./pages/AdminPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const PanelDesignerPage = lazy(() => import('./pages/PanelDesignerPage'))
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'))
const ToolsPage = lazy(() => import('./pages/ToolsPage'))

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/contact" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_contact", "Loading contact…")}</div>}><ContactPage /></Suspense>} />
      <Route path="/login" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_signin", "Loading sign-in…")}</div>}><LoginPage /></Suspense>} />
      <Route path="/account" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_account", "Loading account…")}</div>}><AccountPage /></Suspense>} />
      <Route path="/subscription" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_plan", "Loading plan…")}</div>}><SubscriptionPage /></Suspense>} />
      <Route path="/panel-designer" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_panel_designer", "Loading panel designer…")}</div>}><PanelDesignerPage /></Suspense>} />
      <Route path="/tools" element={<Suspense fallback={<div className="p-8">{cmsValue("site.app", "text_Loading_tools", "Loading tools…")}</div>}><ToolsPage /></Suspense>} />
      <Route path="/admin/*" element={<Suspense fallback={<div className="p-8 text-sm text-sub">{cmsValue("site.app", "text_Loading_workspace", "Loading workspace…")}</div>}><AdminPage /></Suspense>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

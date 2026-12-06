import type { LucideIcon } from 'lucide-react'
import { BarChart3, Calculator, Eye, FileText, Inbox, LayoutDashboard, Layers, MessageSquare, Newspaper, ShieldCheck, Users } from 'lucide-react'
import type { Role } from './api'
import { kindLabels } from './format'

export type NavItem = {
  title: string
  to: string
  icon: LucideIcon
  /** Match nested routes too (e.g. /admin/content/:key stays active under Sections). */
  exact?: boolean
  adminOnly?: boolean
}

export type NavGroup = { label: string; items: NavItem[] }

export const navGroups: NavGroup[] = [
  {
    label: 'Users',
    items: [
      { title: 'Registered', to: '/admin/users/registered', icon: Users },
      { title: 'Enquiries', to: '/admin/users/leads', icon: MessageSquare },
      { title: 'Visitors', to: '/admin/users/visitors', icon: Eye },
    ],
  },
  {
    label: 'Dashboard and reports',
    items: [
      { title: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true },
      { title: 'Reports', to: '/admin/reports', icon: BarChart3 },
      { title: 'Request inbox', to: '/admin/requests', icon: Inbox },
    ],
  },
  {
    label: 'Website editor',
    items: [
      { title: 'Sections', to: '/admin/content', icon: FileText },
      { title: 'News', to: '/admin/news', icon: Newspaper },
    ],
  },
  {
    label: 'Calculator',
    items: [
      { title: 'Values', to: '/admin/calculator/values', icon: Calculator },
      { title: 'Activity', to: '/admin/calculator', icon: BarChart3, exact: true },
      { title: 'Panel designs', to: '/admin/panels', icon: Layers },
    ],
  },
  {
    label: 'Administration',
    items: [{ title: 'Team', to: '/admin/team', icon: ShieldCheck, adminOnly: true }],
  },
]

export function visibleGroups(role: Role): NavGroup[] {
  return navGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => !item.adminOnly || role === 'admin') }))
    .filter((group) => group.items.length > 0)
}

const segmentLabels: Record<string, string> = {
  admin: 'Dashboard',
  users: 'Users',
  registered: 'Registered',
  leads: 'Enquiries',
  visitors: 'Visitors',
  reports: 'Reports',
  requests: 'Request inbox',
  submissions: 'Requests',
  content: 'Sections',
  news: 'News',
  calculator: 'Calculator',
  values: 'Values',
  panels: 'Panel designs',
  team: 'Team',
  audit: 'Audit log',
  customers: 'Registered',
  ...kindLabels,
}

export type Crumb = { label: string; href?: string }

const groupSegments = new Set(['users'])

/** Breadcrumb trail for an /admin path. Group labels are not links because they have no page of their own. */
export function breadcrumbsFor(pathname: string): Crumb[] {
  const segments = pathname.replace(/\/+$/, '').split('/').filter(Boolean).slice(1)
  if (segments.length === 0) return [{ label: 'Dashboard' }]
  const crumbs: Crumb[] = [{ label: 'Dashboard', href: '/admin' }]
  let path = '/admin'
  segments.forEach((segment, index) => {
    path += `/${segment}`
    const label = segmentLabels[segment] ?? decodeURIComponent(segment)
    const last = index === segments.length - 1
    crumbs.push({ label, href: last || groupSegments.has(segment) ? undefined : path })
  })
  return crumbs
}

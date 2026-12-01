import { Calculator, FileJson, Inbox, LayoutDashboard, Newspaper, Users, Zap } from 'lucide-react'

export const adminNavigation = [
  {
    title: 'Workspace',
    items: [
      { title: 'Overview', path: '/admin', icon: LayoutDashboard },
      { title: 'Request inbox', path: '/admin/requests', icon: Inbox },
    ],
  },
  {
    title: 'Website & tools',
    items: [
      { title: 'Content library', path: '/admin/content', icon: FileJson },
      { title: 'News cache', path: '/admin/news', icon: Newspaper },
      { title: 'Calculator activity', path: '/admin/calculator', icon: Calculator },
      { title: 'Panel designs', path: '/admin/panels', icon: Zap },
    ],
  },
  {
    title: 'Administration',
    adminOnly: true,
    items: [{ title: 'Team & access', path: '/admin/team', icon: Users }],
  },
]

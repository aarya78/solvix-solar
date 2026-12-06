import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import type { AdminUser } from './api'

const items = [
  { to: '/admin', label: 'Overview', end: true, adminOnly: false },
  { to: '/admin/submissions/service', label: 'Requests', match: '/admin/submissions', adminOnly: false },
  { to: '/admin/customers', label: 'Customers', adminOnly: false },
  { to: '/admin/content', label: 'Content', adminOnly: false },
  { to: '/admin/users', label: 'Users', adminOnly: true },
  { to: '/admin/audit', label: 'Audit log', adminOnly: true },
]

export function AdminLayout({ user, onSignOut, children }: { user: AdminUser; onSignOut: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const visible = items.filter((item) => !item.adminOnly || user.role === 'admin')

  const nav = (
    <nav aria-label="Admin" className="flex flex-col gap-1">
      {visible.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={() => setOpen(false)}
          className={({ isActive }) => {
            const active = isActive || (item.match !== undefined && location.pathname.startsWith(item.match))
            return `rounded-md px-3 py-2 text-sm font-medium ${active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'}`
          }}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-svh bg-muted/30 text-foreground md:grid md:grid-cols-[220px_1fr]">
      <aside className="hidden border-r bg-background p-4 md:block">
        <p className="mb-6 px-3 font-semibold">Solvix admin</p>
        {nav}
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b bg-background px-4 py-3">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden" aria-label="Open admin menu">
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-4">
                <SheetHeader>
                  <SheetTitle>Solvix admin</SheetTitle>
                </SheetHeader>
                <div className="mt-4">{nav}</div>
              </SheetContent>
            </Sheet>
            <p className="font-semibold md:hidden">Solvix admin</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-sm sm:block">
              <p className="font-medium">{user.displayName || user.email}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
            <Button variant="outline" size="sm" onClick={onSignOut}>
              <LogOut className="size-4" aria-hidden />
              <span>Sign out</span>
            </Button>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}

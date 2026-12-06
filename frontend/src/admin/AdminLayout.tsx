import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
} from '@/components/ui/sidebar'
import type { AdminUser } from './api'
import { breadcrumbsFor, visibleGroups } from './navigation'

function AdminSidebar({ user, onSignOut }: { user: AdminUser; onSignOut: () => void }) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Solvix admin">
              <Link to="/admin">
                <span className="font-semibold">Solvix admin</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {visibleGroups(user.role).map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <NavLink to={item.to} end={item.exact}>
                      <item.icon aria-hidden />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center justify-between gap-2 px-2 group-data-[collapsible=icon]:hidden">
          <div className="min-w-0 text-sm">
            <p className="truncate font-medium">{user.displayName || user.email}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
        </div>
        <Button variant="outline" size="sm" onClick={onSignOut} className="w-full group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0">
          <LogOut className="size-4" aria-hidden />
          <span className="group-data-[collapsible=icon]:sr-only">Sign out</span>
        </Button>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

export function AdminLayout({ user, onSignOut, children }: { user: AdminUser; onSignOut: () => void; children: ReactNode }) {
  const { pathname } = useLocation()
  const crumbs = breadcrumbsFor(pathname)
  return (
    <SidebarProvider>
      <AdminSidebar user={user} onSignOut={onSignOut} />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ml-1" aria-label="Toggle navigation" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1
                return (
                  <BreadcrumbItem key={`${crumb.label}-${index}`} className={last ? '' : 'hidden sm:inline-flex'}>
                    {last || !crumb.href ? (
                      last ? <BreadcrumbPage>{crumb.label}</BreadcrumbPage> : <span>{crumb.label}</span>
                    ) : (
                      <BreadcrumbLink asChild><Link to={crumb.href}>{crumb.label}</Link></BreadcrumbLink>
                    )}
                    {last ? null : <BreadcrumbSeparator className="hidden sm:block" />}
                  </BreadcrumbItem>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}

'use client'

import { LogOut, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { Spinner } from '@/components/ui/spinner'
import { adminNavigation } from '@/data/adminNavigation'
import type { AdminUser } from '@/lib/admin-api'

export function AppSidebar({
  user,
  onSignOut,
  signingOut,
}: {
  user: AdminUser
  onSignOut: () => void
  signingOut: boolean
}) {
  const { setOpenMobile } = useSidebar()
  const { pathname } = useLocation()
  const closeMobile = () => setOpenMobile(false)

  return (
    <Sidebar aria-label="Admin navigation" collapsible="offcanvas">
      <SidebarHeader className="relative h-20 shrink-0 justify-center border-b border-sidebar-border p-0">
        <Link to="/admin" onClick={closeMobile} className="flex items-center gap-3 px-6">
          <img
            src="/assets/logo.png"
            alt=""
            className="size-9 rounded-md bg-white object-contain p-0.5"
          />
          <span className="font-display text-lg font-bold tracking-[0.12em] text-white">
            SOLVIX
            <span className="block text-[9px] font-medium tracking-[0.24em] text-slate-400">
              GROUP WORKSPACE
            </span>
          </span>
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close navigation"
          onClick={closeMobile}
          className="absolute top-5 right-2 text-white hover:bg-sidebar-accent hover:text-white md:hidden"
        >
          <X className="size-4" />
        </Button>
      </SidebarHeader>

      <SidebarContent className="px-3 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <nav aria-label="Workspace pages" className="space-y-6">
          {adminNavigation
            .filter((group) => !group.adminOnly || user.role === 'admin')
            .map((group) => (
              <SidebarGroup key={group.title} className="p-0">
                <SidebarGroupLabel className="mb-2 px-3 text-[11px] text-slate-400">
                  {group.title}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map(({ title, path, icon: Icon }) => (
                      <SidebarMenuItem key={path}>
                        <SidebarMenuButton
                          asChild
                          isActive={pathname.replace(/\/$/, '') === path}
                          className="h-10 gap-3 rounded-lg px-3 text-[13px] font-medium data-[active=true]:shadow-[inset_3px_0_0_#F2A007]"
                        >
                          <NavLink to={path} end={path === '/admin'} onClick={closeMobile}>
                            <Icon className="size-4" />
                            <span>{title}</span>
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="shrink-0 gap-0 p-0">
        <div className="flex items-center gap-3 border-t border-sidebar-border p-4">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue text-xs font-semibold text-white">
            {(user.displayName ?? user.email).slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {user.displayName ?? user.email}
            </p>
            <p className="text-[10px] capitalize text-slate-400">{user.role}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Sign out"
            disabled={signingOut}
            onClick={onSignOut}
            className="size-8 text-slate-400 hover:bg-sidebar-accent hover:text-white"
          >
            {signingOut ? <Spinner /> : <LogOut className="size-4" />}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

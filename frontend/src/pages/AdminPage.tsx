'use client'

import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Handshake,
  LockKeyhole,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import OverviewPanel from '@/components/admin/OverviewPanel'
import RequestInbox from '@/components/admin/RequestInbox'
import ContentPanel from '@/components/admin/ContentPanel'
import ResourcePanel from '@/components/admin/ResourcePanel'
import { ErrorState } from '@/components/admin/shared'
import { AppSidebar } from '@/components/app-sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { adminNavigation } from '@/data/adminNavigation'
import { adminApi } from '@/lib/admin-api'
import { ApiError } from '@/lib/api'

function LoginPanel() {
  const queryClient = useQueryClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useMutation({
    mutationFn: () => adminApi.login(email.trim(), password),
    onSuccess: (session) => {
      setPassword('')
      queryClient.removeQueries({ queryKey: ['admin'] })
      queryClient.setQueryData(['admin-session'], session)
      toast.success(`Welcome back, ${session.user.displayName ?? 'team'}`)
    },
  })
  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!login.isPending) login.mutate()
  }
  return (
    <main className="grid min-h-dvh bg-soft lg:grid-cols-[1fr_1.05fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex xl:p-16">
        <div
          className="absolute -right-40 -bottom-48 size-[600px] rounded-full border border-white/8"
          aria-hidden="true"
        >
          <div className="absolute inset-16 rounded-full border border-white/8" />
          <div className="absolute inset-32 rounded-full border border-white/8" />
          <div className="absolute inset-48 rounded-full border border-sun/30" />
        </div>
        <div className="relative flex items-center gap-3">
          <img
            src="/assets/logo.png"
            alt=""
            className="size-11 rounded-lg bg-white object-contain p-1"
          />
          <span className="font-display text-xl font-bold tracking-[0.14em]">
            SOLVIX
            <span className="mt-1 block text-[10px] font-normal tracking-[0.3em] text-slate-300">
              GROUP WORKSPACE
            </span>
          </span>
        </div>
        <div className="relative my-16 max-w-lg">
          <span className="mb-6 inline-flex items-center gap-2 text-sm text-amber-ink">
            <Activity className="size-4" />
            From first enquiry to follow-through
          </span>
          <h1 className="font-display text-4xl leading-tight font-semibold xl:text-5xl">
            Good energy.
            <br />
            Better coordination.
          </h1>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-slate-300">
            A shared workspace for the people building Solvix. Keep service requests moving and
            important conversations in view.
          </p>
          <div className="mt-10 flex flex-wrap gap-5 text-xs text-slate-300">
            <span className="flex items-center gap-2">
              <Wrench className="size-4 text-amber-ink" />
              Service
            </span>
            <span className="flex items-center gap-2">
              <MessageSquare className="size-4 text-amber-ink" />
              Enquiries
            </span>
            <span className="flex items-center gap-2">
              <Handshake className="size-4 text-amber-ink" />
              Partnerships
            </span>
          </div>
        </div>
        <p className="relative text-xs text-slate-400">Solvix Group · Bhilai, Chhattisgarh</p>
      </section>
      <section className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link
            to="/"
            className="mb-12 inline-flex items-center gap-2 text-sm text-sub hover:text-blue"
          >
            <ArrowLeft className="size-4" />
            Back to website
          </Link>
          <span className="mb-6 flex size-12 items-center justify-center rounded-xl border bg-white text-blue">
            <LockKeyhole className="size-5" />
          </span>
          <h2 className="font-display text-3xl font-bold text-ink">Sign in to your workspace</h2>
          <p className="mt-3 text-sm text-sub">Use your Solvix administrator or editor account.</p>
          <form className="mt-8 space-y-5" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="admin-email">Work email</Label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@solvixgroup.in"
                required
                maxLength={200}
                disabled={login.isPending}
                className="h-11 bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                maxLength={256}
                disabled={login.isPending}
                className="h-11 bg-white"
              />
            </div>
            {login.isError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-destructive"
              >
                {login.error.message}
              </p>
            )}
            <Button type="submit" className="h-11 w-full" disabled={login.isPending}>
              {login.isPending && <Spinner />}Sign in
              <ArrowUpRight className="ml-auto size-4" />
            </Button>
          </form>
          <div className="mt-7 flex gap-2 text-xs leading-relaxed text-sub">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <p>
              Private workspace. Accounts are provisioned by your administrator. There is no public
              registration or demo password.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default function AdminPage() {
  const queryClient = useQueryClient()
  const location = useLocation()
  const session = useQuery({
    queryKey: ['admin-session'],
    queryFn: async () => {
      try {
        return await adminApi.session()
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          adminApi.clearSession()
          queryClient.removeQueries({ queryKey: ['admin'] })
          return null
        }
        throw error
      }
    },
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  })
  useEffect(() => {
    function expired() {
      adminApi.clearSession()
      queryClient.setQueryData(['admin-session'], null)
      queryClient.removeQueries({ queryKey: ['admin'] })
    }
    window.addEventListener('svx:admin-expired', expired)
    const title = document.title
    document.title = 'Solvix Workspace — Admin'
    return () => {
      window.removeEventListener('svx:admin-expired', expired)
      document.title = title
      queryClient.removeQueries({ queryKey: ['admin'] })
    }
  }, [queryClient])
  const logout = useMutation({
    mutationFn: adminApi.logout,
    onSuccess: () => {
      queryClient.setQueryData(['admin-session'], null)
      queryClient.removeQueries({ queryKey: ['admin'] })
      toast.success('Signed out')
    },
    onError: (error) => toast.error(error.message),
  })
  if (session.isPending)
    return (
      <main className="grid min-h-dvh place-content-center gap-3 bg-soft text-center">
        <Spinner className="mx-auto size-6 text-blue" />
        <p className="text-sm text-sub">Checking your session…</p>
      </main>
    )
  if (session.isError)
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <ErrorState error={session.error} retry={() => void session.refetch()} />
      </main>
    )
  if (!session.data) return <LoginPanel />
  const user = session.data.user
  const currentTitle =
    adminNavigation
      .flatMap((group) => group.items)
      .find((item) => item.path === location.pathname.replace(/\/$/, ''))?.title ?? 'Workspace'
  return (
    <SidebarProvider
      className="bg-[#F5F7FA] text-sm"
      style={{ '--sidebar-width': '15rem' } as CSSProperties}
    >
      <AppSidebar user={user} signingOut={logout.isPending} onSignOut={() => logout.mutate()} />
      <SidebarInset className="min-w-0 bg-transparent">
        <header className="flex h-20 items-center gap-3 border-b bg-white px-5 sm:px-8">
          <SidebarTrigger className="size-9 shrink-0" />
          <p className="min-w-0 truncate text-xs text-sub">
            Workspace <span className="mx-2 text-slate-300">/</span>
            <span className="font-medium text-ink">{currentTitle}</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Refresh workspace"
              onClick={() => void queryClient.invalidateQueries({ queryKey: ['admin'] })}
            >
              <RefreshCw className="size-4" />
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link to="/" target="_blank" rel="noopener noreferrer">
                View website
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </header>
        <div className="mx-auto w-full max-w-[1600px] p-5 sm:p-8 xl:p-10">
          <Routes>
            <Route index element={<OverviewPanel />} />
            <Route path="requests" element={<RequestInbox />} />
            <Route path="content" element={<ContentPanel canEdit={user.role === 'admin'} />} />
            <Route
              path="news"
              element={<ResourcePanel key="news" kind="news" canEdit={user.role === 'admin'} />}
            />
            <Route
              path="calculator"
              element={
                <ResourcePanel key="calculator" kind="calculator" canEdit={user.role === 'admin'} />
              }
            />
            <Route path="panels" element={<ResourcePanel key="panels" kind="panels" canEdit={user.role === 'admin'} />} />
            <Route
              path="team"
              element={
                user.role === 'admin' ? (
                  <ResourcePanel kind="team" />
                ) : (
                  <Navigate to="/admin" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
          <footer className="mt-10 flex flex-wrap justify-between gap-2 border-t pt-4 text-[10px] text-sub">
            <span>Solvix Group · Operations workspace</span>
            <span>Database-backed records · No demo data</span>
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

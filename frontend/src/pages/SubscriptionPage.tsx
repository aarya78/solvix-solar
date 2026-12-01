import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PricingPlans } from '@/components/account/PricingPlans'
import { Card, CardContent } from '@/components/ui/card'
import { useAccount, useLogout, trialEnded } from '@/hooks/useAccount'
import { AccountMenu } from '@/components/account/AccountMenu'

export default function SubscriptionPage() {
  const account = useAccount()
  const logout = useLogout()
  const user = account.data?.user
  return <main className="min-h-screen bg-soft px-5 py-10"><div className="mx-auto max-w-6xl">
    <div className="flex items-center justify-between gap-3"><Button variant="ghost" asChild><Link to="/">Back to Solvix</Link></Button><AccountMenu /></div>
    <h1 className="mt-8 font-display text-4xl font-bold text-ink">Your Solvix plan</h1>
    {account.isPending ? <p role="status" className="mt-5">Loading your plan…</p> : account.isError ? <div className="mt-5"><p role="alert">Unable to load your plan.</p><Button onClick={() => void account.refetch()}>Retry</Button></div> : <>
      <p className="mt-3 break-all text-sub">{user ? user.email : 'Register to start your free trial. No card required.'}</p>
      {user && trialEnded(user) && <p role="status" className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-ink">{user.credits < 5 ? 'Your free trial credits have ended.' : 'Your free trial has ended.'} Subscribe to get Premium.</p>}
      <Card className="mt-6 mb-8 border-line shadow-none"><CardContent className="flex flex-wrap items-center justify-between gap-4"><div><p className="font-display text-lg font-semibold text-ink">{user ? `${user.credits} free trial credits left` : 'Start with 20 free credits'}</p><p className="mt-1 text-sm text-sub">5 credits per submitted calculation, shared across both tools.</p>{user?.trialEndsAt && <p className="mt-1 text-sm text-sub">Trial ends {new Date(user.trialEndsAt).toLocaleDateString('en-IN')}.</p>}</div><Button variant="outline" asChild><Link to={user ? '/tools' : '/login'}>{user ? 'Open tools' : 'Start free trial'}</Link></Button></CardContent></Card>
      <PricingPlans checkoutPreview />
      {user && <Button variant="ghost" className="mt-6" disabled={logout.isPending} onClick={() => logout.mutate()}>{logout.isPending ? 'Signing out…' : 'Sign out'}</Button>}
      {logout.isError && <p role="alert" className="mt-3 text-destructive">Could not sign out. Please try again.</p>}
    </>}
  </div></main>
}

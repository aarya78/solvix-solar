import { cmsValue, cmsTemplate } from '@/lib/cms'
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
    <div className="flex items-center justify-between gap-3"><Button variant="ghost" asChild><Link to={cmsValue("subscription.page", "to_copy", "/")}>{cmsValue("subscription.page", "text_Back_to_Solvix", "Back to Solvix")}</Link></Button><AccountMenu /></div>
    <h1 className="mt-8 font-display text-4xl font-bold text-ink">{cmsValue("subscription.page", "text_Your_Solvix_plan", "Your Solvix plan")}</h1>
    {account.isPending ? <p role="status" className="mt-5">{cmsValue("subscription.page", "text_Loading_your_plan", "Loading your plan…")}</p> : account.isError ? <div className="mt-5"><p role="alert">{cmsValue("subscription.page", "text_Unable_to_load_your_plan", "Unable to load your plan.")}</p><Button onClick={() => void account.refetch()}>{cmsValue("subscription.page", "text_Retry", "Retry")}</Button></div> : <>
      <p className="mt-3 break-all text-sub">{user ? user.email : cmsValue("subscription.page", "text_Register_to_start_your_free", "Register to start your free trial. No card required.")}</p>
      {user && trialEnded(user) && <p role="status" className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-ink">{user.credits < 5 ? cmsValue("subscription.page", "text_Your_free_trial_credits_have", "Your free trial credits have ended.") : cmsValue("subscription.page", "text_Your_free_trial_has_ended", "Your free trial has ended.")} {cmsValue("subscription.page", "text_Subscribe_to_get_Premium", " Subscribe to get Premium.")}</p>}
      <Card className="mt-6 mb-8 border-line shadow-none"><CardContent className="flex flex-wrap items-center justify-between gap-4"><div><p className="font-display text-lg font-semibold text-ink">{user ? cmsTemplate("subscription.page", "template_0_free_trial_credits_left", "{0} free trial credits left", [user.credits]) : cmsValue("subscription.page", "text_Start_with_20_free_credits", "Start with 20 free credits")}</p><p className="mt-1 text-sm text-sub">{cmsValue("subscription.page", "text_5_credits_per_submitted_calculation", "5 credits per submitted calculation, shared across both tools.")}</p>{user?.trialEndsAt && <p className="mt-1 text-sm text-sub">{cmsValue("subscription.page", "text_Trial_ends", "Trial ends ")}{new Date(user.trialEndsAt).toLocaleDateString('en-IN')}{cmsValue("subscription.page", "text_copy", ".")}</p>}</div><Button variant="outline" asChild><Link to={user ? '/tools' : '/login'}>{user ? cmsValue("subscription.page", "text_Open_tools", "Open tools") : cmsValue("subscription.page", "text_Start_free_trial", "Start free trial")}</Link></Button></CardContent></Card>
      <PricingPlans checkoutPreview />
      {user && <Button variant="ghost" className="mt-6" disabled={logout.isPending} onClick={() => logout.mutate()}>{logout.isPending ? cmsValue("subscription.page", "text_Signing_out", "Signing out…") : cmsValue("subscription.page", "text_Sign_out", "Sign out")}</Button>}
      {logout.isError && <p role="alert" className="mt-3 text-destructive">{cmsValue("subscription.page", "text_Could_not_sign_out_Please", "Could not sign out. Please try again.")}</p>}
    </>}
  </div></main>
}

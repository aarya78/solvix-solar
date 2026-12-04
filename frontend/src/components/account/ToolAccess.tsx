import { cmsValue, cmsTemplate } from '@/lib/cms'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LockKeyhole, Coins } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useAccount, trialEnded } from '@/hooks/useAccount'

export function ToolAccess({ children }: { children: ReactNode }) {
  const account = useAccount()
  if (account.isPending) return <Skeleton className="mb-6 h-40 w-full rounded-xl" aria-label={cmsValue("account.toolAccess", "aria_label_Loading_your_trial", "Loading your trial")} />
  if (account.isError) return <Card className="mb-6"><CardContent><p role="alert">{cmsValue("account.toolAccess", "text_Your_trial_status_couldnt_be", "Your trial status couldn’t be loaded.")}</p><Button variant="outline" className="mt-3" onClick={() => void account.refetch()}>{cmsValue("account.toolAccess", "text_Retry", "Retry")}</Button></CardContent></Card>
  if (!account.data) return (
    <Card className="mx-auto mb-8 max-w-[900px] border-line shadow-none">
      <CardHeader>
        <LockKeyhole className="mb-2 size-7 text-blue" aria-hidden="true" />
        <CardTitle className="font-display text-2xl text-ink">{cmsValue("account.toolAccess", "text_Your_next_project_starts_with", "Your next project starts with 20 free credits.")}</CardTitle>
        <CardDescription>{cmsValue("account.toolAccess", "text_Log_in_or_register_to", "Log in or register to use Solar, Wind & Storage Calculator and Panel Designer Basic. Each submitted calculation uses 5 credits, shared across all tools.")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-4">
        <Button asChild><Link to={cmsValue("account.toolAccess", "to_login", "/login")}>{cmsValue("account.toolAccess", "text_Start_free_trial", "Start free trial")}</Link></Button>
        <Button variant="outline" asChild><Link to={cmsValue("account.toolAccess", "to_paneldesigner", "/panel-designer")}>{cmsValue("account.toolAccess", "text_Upgrade_Now", "Upgrade Now")}</Link></Button>
        <span className="text-sm text-sub">{cmsValue("account.toolAccess", "text_4_submissions_No_card_required", "4 submissions. No card required.")}</span>
      </CardContent>
    </Card>
  )
  const { user } = account.data
  const ended = trialEnded(user)
  return <>
    <Card className="mb-6 gap-3 border-line bg-white shadow-none">
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2"><Coins className="size-4 text-blue" aria-hidden="true" /><Badge variant="secondary">{user.credits} {cmsValue("account.toolAccess", "text_20_credits", " / 20 credits")}</Badge><span className="break-all text-sm text-sub">{user.email}</span></div>
          <Progress value={user.credits / 20 * 100} className="h-1.5 max-w-64" aria-label={cmsTemplate("account.toolAccess", "template_0_trial_credits_remaining", "{0} trial credits remaining", [user.credits])} />
          <p role="status" className="text-sm text-sub">{ended ? (user.credits < 5 ? cmsValue("account.toolAccess", "text_Your_free_trial_credits_have", "Your free trial credits have ended. Subscribe to get Premium.") : cmsValue("account.toolAccess", "text_Your_free_trial_has_ended", "Your free trial has ended. Subscribe to get Premium.")) : cmsTemplate("account.toolAccess", "template_5_credits_per_submission0", "5 credits per submission.{0}", [user.trialEndsAt ? ` Trial ends ${new Date(user.trialEndsAt).toLocaleDateString('en-IN')}.` : ''])}</p>
        </div>
        <Button asChild variant={ended ? 'default' : 'outline'}><Link to={cmsValue("account.toolAccess", "to_subscription", "/subscription")}>{ended ? cmsValue("account.toolAccess", "text_View_upgrade_plans", "View upgrade plans") : cmsValue("account.toolAccess", "text_View_Premium", "View Premium")}</Link></Button>
      </CardContent>
    </Card>
    {children}
  </>
}

import { cmsValue } from '@/lib/cms'
import { Button } from '@/components/ui/button'
import { useAccount, trialEnded } from '@/hooks/useAccount'

export function SubmitCalculation({ busy, error, canRetry, onSubmit }: { busy: boolean; error: string; canRetry: boolean; onSubmit: () => void }) {
  const { data } = useAccount()
  return <div className="my-5 space-y-2">
    <Button type="button" onClick={onSubmit} disabled={busy || !data || (trialEnded(data.user) && !canRetry)}>
      {busy ? cmsValue("account.submitCalculation", "text_Submitting", "Submitting…") : cmsValue("account.submitCalculation", "text_Submit_5_credits", "Submit · 5 credits")}
    </Button>
    <p className="text-sm text-sub">{cmsValue("account.submitCalculation", "text_Only_submitted_calculations_use_credits", "Only submitted calculations use credits. Editing inputs is free.")}</p>
    <p className="text-xs text-sub">{cmsValue("account.submitCalculation", "text_Submitted_inputs_and_results_are", "Submitted inputs and results are processed and stored privately with your account.")}</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>
}

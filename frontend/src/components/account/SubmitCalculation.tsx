import { Button } from '@/components/ui/button'
import { useAccount, trialEnded } from '@/hooks/useAccount'

export function SubmitCalculation({ busy, error, canRetry, onSubmit }: { busy: boolean; error: string; canRetry: boolean; onSubmit: () => void }) {
  const { data } = useAccount()
  return <div className="my-5 space-y-2">
    <Button type="button" onClick={onSubmit} disabled={busy || !data || (trialEnded(data.user) && !canRetry)}>
      {busy ? 'Submitting…' : 'Submit · 5 credits'}
    </Button>
    <p className="text-sm text-sub">Only submitted calculations use credits. Editing inputs is free.</p>
    <p className="text-xs text-sub">Submitted inputs and results are processed and stored privately with your account.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>
}

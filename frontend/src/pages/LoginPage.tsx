import { useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Check, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { accountKey, accountRequest, useAccount, type CustomerSession } from '@/hooks/useAccount'

export default function LoginPage() {
  const account = useAccount()
  const queryClient = useQueryClient()
  const [params, setParams] = useSearchParams()
  const registering = params.get('mode') === 'register'
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const credentials = { email: String(form.get('email')), password: String(form.get('password')) }
    setError(''); setBusy(true)
    try {
      const session = await accountRequest<CustomerSession>(registering ? '/register' : '/login', registering
        ? { ...credentials, name: String(form.get('name')), mobile: String(form.get('mobile')) }
        : credentials)
      queryClient.setQueryData(accountKey, session)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not access your account. Please try again.')
    } finally { setBusy(false) }
  }
  if (account.data?.user) return <Navigate to={params.get('tool') === 'panel-designer' ? '/tools?tab=panel-designer' : '/tools'} replace />
  return <main className="min-h-screen bg-soft px-5 py-8 sm:py-14">
    <div className="mx-auto max-w-5xl">
      <Button variant="ghost" asChild><Link to="/">Back to Solvix</Link></Button>
      <div className="mt-10 grid items-center gap-10 md:grid-cols-[1fr_1.05fr]">
        <section className="text-ink">
          <img src="/assets/logo.png" alt="Solvix Group" className="mb-8 h-16 w-auto" />
          <h1 className="max-w-md font-display text-4xl leading-tight font-bold sm:text-5xl">Plan the plant.<br />Price the panel.</h1>
          <p className="mt-5 max-w-md text-lg text-sub">One account for your Solvix engineering tools. Start with 20 credits and explore your next project.</p>
          <ul className="mt-7 space-y-3 text-sm">{['Solar, Wind & Storage Calculator', 'Solvix Panel Designer Basic', '20 credits = 4 submitted calculations'].map((text) => <li key={text} className="flex items-center gap-3"><Check className="size-4 text-blue" aria-hidden="true" />{text}</li>)}</ul>
        </section>
        <Card className="border-line shadow-none">
          <CardHeader>
            <Badge variant="secondary" className="mb-3 w-fit">Free trial</Badge>
            <CardTitle className="font-display text-2xl text-ink">{registering ? 'Create your account' : 'Log in to Solvix'}</CardTitle>
            <CardDescription>{registering ? 'Register with your name, email, mobile number and password. No payment card needed.' : 'Enter your email and password to continue.'}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {params.get('updated') === '1' && <p role="status" className="text-sm text-blue">Account updated. Log in with your updated details. All previous sessions have been signed out.</p>}
            {account.isError ? <><p role="alert" className="text-sm text-destructive">Account service is unavailable.</p><Button variant="outline" onClick={() => void account.refetch()}>Retry</Button></> : account.isPending ? <p role="status">Checking your account…</p> : <>
              <form key={registering ? 'register' : 'login'} onSubmit={submit} className="space-y-4" aria-busy={busy}>
                <fieldset disabled={busy} className="space-y-4">
                  {registering && <div className="space-y-2"><Label htmlFor="account-name">Name</Label><Input id="account-name" name="name" autoComplete="name" maxLength={160} required /></div>}
                  <div className="space-y-2"><Label htmlFor="account-email">Email</Label><Input id="account-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
                  {registering && <div className="space-y-2"><Label htmlFor="account-mobile">Mobile number</Label><Input id="account-mobile" name="mobile" type="tel" autoComplete="tel" maxLength={32} placeholder="+91 98765 43210" required /><p className="text-xs text-sub">8–15 digits, including your country code if applicable.</p></div>}
                  <div className="space-y-2"><Label htmlFor="account-password">Password</Label><Input id="account-password" name="password" type="password" autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 12 : 1} maxLength={256} required />{registering && <p className="text-xs text-sub">Use at least 12 characters.</p>}</div>
                  {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                  <Button type="submit" className="h-12 w-full">{busy ? 'Please wait…' : registering ? 'Register' : 'Log in'}</Button>
                </fieldset>
              </form>
              <p className="text-sm text-sub">{registering ? 'Already have an account?' : 'New to Solvix?'}{' '}<Button type="button" variant="link" className="h-auto p-0" disabled={busy} onClick={() => {
                setError('')
                const next = new URLSearchParams(params)
                if (registering) next.delete('mode'); else next.set('mode', 'register')
                setParams(next)
              }}>{registering ? 'Log in' : 'Register'}</Button></p>
            </>}
            <div className="flex gap-2 border-t border-line pt-4 text-sm text-sub"><ShieldCheck className="size-5 shrink-0 text-blue" aria-hidden="true" /><p>Your password is securely hashed. Logging in again won’t restart your trial.</p></div>
          </CardContent>
          <CardFooter className="flex-col items-start gap-2 text-sm text-sub"><p>Premium: ₹1,299/month or ₹14,999/year. Checkout coming soon.</p><Button variant="link" className="h-auto p-0" asChild><Link to="/subscription">View subscription</Link></Button></CardFooter>
        </Card>
      </div>
    </div>
  </main>
}

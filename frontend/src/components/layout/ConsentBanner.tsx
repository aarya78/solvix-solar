import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { changeConsent, consentSettingsEvent, getConsent, type Consent } from '@/lib/tracking'

/** Accept and reject share one size, variant and position, so refusing takes no more effort than accepting. */
const choiceClass = 'min-w-28 flex-1 sm:min-w-36 sm:flex-none'

export function ConsentBanner() {
  const { pathname } = useLocation()
  const [consent, setConsent] = useState<Consent | 'unknown'>('unknown')
  const [settings, setSettings] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let active = true
    void getConsent().then((decision) => { if (active) setConsent(decision) })
    const open = () => setSettings(true)
    window.addEventListener(consentSettingsEvent, open)
    return () => {
      active = false
      window.removeEventListener(consentSettingsEvent, open)
    }
  }, [])

  if (pathname.startsWith('/admin') || consent === 'unknown') return null
  if (consent !== null && !settings) return null

  async function choose(action: 'accept' | 'reject' | 'withdraw') {
    setPending(true)
    setError('')
    try {
      const next = await changeConsent(action)
      setConsent(next)
      setSettings(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save your choice.')
    } finally {
      setPending(false)
    }
  }

  const decided = consent === 'accepted'

  return (
    <section
      aria-label="Privacy choices"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E3E8EF] bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] text-[#041C46] sm:p-4 shadow-[0_-8px_24px_rgba(10,27,51,0.08)]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl text-[13px] leading-snug sm:text-sm sm:leading-relaxed">
          {decided ? (
            <p>You have accepted anonymous visit analytics. You can withdraw at any time, which also deletes the visit records we hold for this browser.</p>
          ) : (
            <p>
              We use first-party analytics to understand which pages are useful: page visited, referring site, campaign tags and device type. No IP addresses,
              fingerprinting or keystrokes. Choose accept or reject. Either is equally easy. See our{' '}
              <Link to="/privacy" className="font-medium text-[#0B5ED7] underline-offset-4 hover:underline">privacy policy</Link>.
            </p>
          )}
          {error ? <p role="alert" className="mt-2 text-[#c62828]">{error}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {decided ? (
            <Button variant="outline" disabled={pending} className={choiceClass} onClick={() => void choose('withdraw')}>
              Withdraw consent
            </Button>
          ) : (
            <>
              <Button variant="outline" disabled={pending} className={choiceClass} onClick={() => void choose('reject')}>
                Reject
              </Button>
              <Button variant="outline" disabled={pending} className={choiceClass} onClick={() => void choose('accept')}>
                Accept
              </Button>
            </>
          )}
          {settings ? (
            <Button variant="ghost" disabled={pending} onClick={() => setSettings(false)}>Close</Button>
          ) : null}
        </div>
      </div>
    </section>
  )
}

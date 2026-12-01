"use client"

import { Download } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { FormDatePicker, FormFields, FormSelect, formControlClassName as fieldClass } from '@/components/forms/FormControls'
import { Picture } from '@/components/common/Picture'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { CONTACT } from '@/data/navigation'
import { api, type SubmissionReceipt } from '@/lib/api'
import { cn } from '@/lib/utils'

const WHY = [
  {
    stat: '250+ households · ~1 MW',
    text: 'Rooftop and commercial solar delivered as EPC partner across Chhattisgarh',
  },
  {
    stat: '11+ corporate clients',
    text: 'Manufacturers, hotels and businesses served with solar, panels and lighting',
  },
  {
    stat: 'Five verticals, one team',
    text: 'Solar, energy storage, wind, electrical capex and electronics under Solvix Group',
  },
  {
    stat: 'Research-led',
    text: 'Two published papers on battery and solar panel cooling shape our engineering',
  },
  {
    stat: 'Government scheme partner',
    text: 'PM Surya Ghar, PM Suryoday and CSPDCL programmes',
  },
]

const GROWTH = [
  'Battery storage & mobile BESS',
  'Solar–wind hybrid parks',
  'Smart monitoring for industry',
  'DC-ready solar housing',
  'EV charging on solar',
  'Agrivoltaics & PM-KUSUM',
]

const WAYS = [
  { title: 'Investment', text: 'Equity or project finance for solar, BESS and hybrid plants' },
  { title: 'Strategic partnership', text: 'Joint bids, EPC subcontracting, technology tie-ups' },
  { title: 'Dealership & channel', text: 'Become a Solvix partner in your district' },
  { title: 'Government & PSU', text: 'DPRs, tenders, public lighting and rural solar programmes' },
]

const PARTY_TYPES = [
  'Investor (angel / VC / family office)',
  'Strategic partner / company',
  'Dealer / channel partner',
  'Government / PSU',
  'Supplier / manufacturer (OEM)',
  'Research / academic institution',
  'Media',
  'Other',
]

const AREAS = [
  'Solvix Group overall',
  'Solar EPC',
  'Battery storage (BESS)',
  'Wind & hybrid',
  'Electrical capex',
  'Electronics & lighting',
  'Technologies & consultancy',
]

const TICKETS = [
  'Prefer to discuss',
  'Up to ₹50 lakh',
  '₹50 lakh – ₹2 crore',
  '₹2 crore – ₹10 crore',
  '₹10 crore +',
]

const MODES = [
  'Video call',
  'In person at our Bhilai office',
  'Phone call',
  'Site visit to a project',
]

const TIMES = ['Morning (10 am – 1 pm)', 'Afternoon (2 pm – 5 pm)', 'Evening (5 pm – 7 pm)']

export function InvestorsSection() {
  const [partyType, setPartyType] = useState(PARTY_TYPES[0]!)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState<{ ref: string; wa: string; mail: string } | null>(null)

  // The investment-size question only makes sense for investors.
  const showTicket = /Investor/.test(partyType)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending) return
    setSent(null)
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()

    const name = get('name')
    const phone = get('phone')
    if (!name || !phone) {
      setError('Please enter your name and phone number.')
      toast.error('Please enter your name and phone number.')
      return
    }
    setError('')

    setPending(true)
    let receipt: SubmissionReceipt
    try {
      receipt = await api.post<SubmissionReceipt>('/api/investor-requests', {
        name,
        organisation: get('organisation'),
        phone,
        email: get('email'),
        partyType,
        areaOfInterest: get('area'),
        ticketSize: showTicket ? get('ticket') : null,
        meetingMode: get('mode'),
        preferredDate: get('date'),
        preferredTime: get('time'),
        message: get('message'),
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not save your meeting request. Please try again.'
      setError(message)
      toast.error('Meeting request not saved', { description: message })
      return
    } finally {
      setPending(false)
    }
    const { ref } = receipt
    const L = [`*Meeting request ${ref}*`, `Name: ${name}`]
    if (get('organisation')) L.push(`Organisation: ${get('organisation')}`)
    L.push(`Phone: ${phone}`)
    if (get('email')) L.push(`Email: ${get('email')}`)
    L.push(`Type: ${partyType}`, `Interest: ${get('area')}`)
    if (showTicket) L.push(`Investment size: ${get('ticket')}`)
    L.push(
      `Meeting: ${get('mode')}${get('date') ? `, ${get('date')}` : ''}, ${get('time')}`,
    )
    if (get('message')) L.push(`Message: ${get('message')}`)

    const text = L.join('\n')
    const wa = `${CONTACT.whatsappUrl}?text=${encodeURIComponent(text)}`
    const mail = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
      `Meeting request ${ref} – ${name}`,
    )}&body=${encodeURIComponent(text.replace(/\*/g, ''))}`

    setSent({ ref, wa, mail })
    toast.success('Meeting request saved', { description: `Reference ${ref}. We'll contact you to confirm an appointment.` })
  }

  return (
    <section
      id="investors"
      className="section-y relative scroll-mt-[76px] overflow-hidden bg-ink text-[#C9D5E6]"
    >
      <Picture
        name="bg_dark_grid"
        alt=""
        className="pointer-events-none absolute inset-0 size-full opacity-50"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--ink)_0%,rgba(10,27,51,0.9)_50%,rgba(10,27,51,0.95)_100%)]"
        aria-hidden="true"
      />

      <div className="wrap relative">
        <SectionHeading
          eyebrow="Investors & Partnerships"
          title={['Grow with us. ', "Let's meet."]}
          lede="For investors, strategic partners, dealers, government and PSU teams, suppliers and research institutions who want to build India's clean-energy future with Solvix."
          dark
        />

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <Reveal stagger={0.1}>
            <p className="mb-4 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase">
              Why Solvix
            </p>
            <ul className="grid">
              {WHY.map((w) => (
                <li key={w.stat} className="border-b border-white/12 py-3.5">
                  <b className="block font-display text-lg font-semibold text-white">{w.stat}</b>
                  <span className="text-[14.5px] text-[#B5C3D8]">{w.text}</span>
                </li>
              ))}
            </ul>

            <p className="mt-7.5 mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase">
              Growth areas
            </p>
            <div className="flex flex-wrap gap-2">
              {GROWTH.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-white/25 px-3.5 py-1.5 text-[13.5px] text-[#DCE6F3]"
                >
                  {g}
                </span>
              ))}
            </div>

            <p className="mt-7.5 mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase">
              Ways to work with us
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {WAYS.map((w) => (
                <div
                  key={w.title}
                  className="rounded-lg border border-white/10 bg-white/5 p-4"
                >
                  <b className="block font-display text-base font-semibold text-white">
                    {w.title}
                  </b>
                  <span className="text-[13.5px] text-[#B5C3D8]">{w.text}</span>
                </div>
              ))}
            </div>

            <a
              href="/assets/solvix-company-profile.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6.5 inline-flex items-center gap-2.5 border-b-[1.5px] border-amber-ink pb-[3px] font-display font-semibold text-amber-ink no-underline transition-colors hover:border-white hover:text-white"
            >
              <Download className="size-4.5" aria-hidden="true" />
              Company profile (PDF)
            </a>
          </Reveal>

          <Reveal className="min-w-0">
            <form
              onSubmit={onSubmit}
              noValidate
              className="rounded-lg border border-line bg-white p-8 text-body"
              aria-busy={pending}
            >
              <FormFields disabled={pending}>
              <h3 className="mb-1.5 text-2xl font-semibold text-ink">Request a meeting</h3>
              <p className="mb-5 text-[13px] text-sub">
                Our founder&apos;s office replies within two working days.
              </p>

              <div className="grid gap-x-4 sm:grid-cols-2">
                <Field id="name" label="Full name *" autoComplete="name" />
                <Field id="organisation" label="Organisation" autoComplete="organization" />
                <Field id="phone" label="Phone / WhatsApp *" inputMode="tel" autoComplete="tel" />
                <Field id="email" label="Email" type="email" autoComplete="email" />

                <div className="mb-4.5 flex flex-col gap-2">
                  <Label htmlFor="iv-type" className="font-display text-[15px] font-semibold text-ink">
                    I am a
                  </Label>
                  <FormSelect
                    id="iv-type"
                    value={partyType}
                    onValueChange={setPartyType}
                    options={PARTY_TYPES}
                  />
                </div>

                <SelectField id="area" label="Area of interest" options={AREAS} />
                {showTicket && (
                  <SelectField id="ticket" label="Indicative investment size" options={TICKETS} />
                )}
                <SelectField id="mode" label="Meeting preference" options={MODES} />
                <Field id="date" label="Preferred date" type="date" />
                <SelectField id="time" label="Preferred time" options={TIMES} />
              </div>

              <div className="mb-4.5 flex flex-col gap-2">
                <Label htmlFor="iv-message" className="font-display text-[15px] font-semibold text-ink">
                  What would you like to discuss?
                </Label>
                <Textarea
                  id="iv-message"
                  name="message"
                  placeholder="A few lines about your interest, timeline or proposal…"
                  className={cn(fieldClass, 'h-auto min-h-24 resize-y')}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4.5">
                <Button type="submit" disabled={pending} className="rounded-full px-6 py-6 text-[15px]">
                  {pending && <Spinner aria-hidden="true" />}
                  {pending ? 'Saving…' : 'Request meeting'}
                </Button>
                <a
                  href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(
                    'Meeting request – Solvix Group',
                  )}`}
                  className="font-display text-[15px] font-semibold"
                >
                  or email {CONTACT.email}
                </a>
              </div>

              {error && <p role="alert" className="mt-3 text-[13px] font-semibold text-destructive">{error}</p>}

              {sent && (
                <div
                  role="status"
                  className="mt-5 rounded-lg border-[1.5px] border-[#2E9D5B] bg-[#EFFAF3] px-5 py-4.5 text-[#14532D]"
                >
                  <b className="font-display">Reference {sent.ref}</b>
                  <br />
                  Your meeting request has been saved (not yet a confirmed appointment). You can also{' '}
                  <a href={sent.mail} className="font-semibold underline">
                    send it by email
                  </a>
                  , or{' '}
                  <a
                    href={sent.wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline"
                  >
                    follow up on WhatsApp
                  </a>
                  .
                </div>
              )}
              </FormFields>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Field({
  id,
  label,
  type,
  ...rest
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="mb-4.5 flex flex-col gap-2">
      <Label htmlFor={`iv-${id}`} className="font-display text-[15px] font-semibold text-ink">
        {label}
      </Label>
      {type === 'date' ? <FormDatePicker id={`iv-${id}`} name={id} /> : (
        <Input id={`iv-${id}`} name={id} type={type} className={fieldClass} {...rest} />
      )}
    </div>
  )
}

function SelectField({ id, label, options }: { id: string; label: string; options: string[] }) {
  return (
    <div className="mb-4.5 flex flex-col gap-2">
      <Label htmlFor={`iv-${id}`} className="font-display text-[15px] font-semibold text-ink">
        {label}
      </Label>
      <FormSelect id={`iv-${id}`} name={id} options={options} />
    </div>
  )
}

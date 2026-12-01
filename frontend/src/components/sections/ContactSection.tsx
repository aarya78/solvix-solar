"use client"

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { FormFields, FormSelect, formControlClassName as fieldClass } from '@/components/forms/FormControls'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { CONTACT } from '@/data/navigation'
import { api, type SubmissionReceipt } from '@/lib/api'
import { cn } from '@/lib/utils'

const INTERESTS = [
  'Rooftop solar for home',
  'Solar for business / industry',
  'Solar / electrical / electronics service',
  'Electrical panels',
  'LED / solar lighting',
  'Wind / hybrid system',
  'Technical consultancy',
  'Tyre-recovered carbon, oil or steel (GreenCarb)',
  'Material handling & automation',
  'Software, dashboards & IT',
]

export function ContactSection() {
  const [note, setNote] = useState('Your enquiry is saved securely. WhatsApp follow-up is optional.')
  const [isError, setIsError] = useState(false)
  const [pending, setPending] = useState(false)
  const [followUp, setFollowUp] = useState('')

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending) return
    setFollowUp('')
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()

    const name = get('name')
    if (!name || !get('phone')) {
      setIsError(true)
      setNote('Please enter your name and phone number.')
      toast.error('Please enter your name and phone number.')
      return
    }
    setIsError(false)

    const phone = get('phone')
    const interest = get('interest')
    const message = get('message')
    setPending(true)
    try {
      const receipt = await api.post<SubmissionReceipt>('/api/enquiries', {
        name,
        phone,
        interest,
        message,
      })
      const text = `Enquiry ${receipt.ref}\nHi Solvix, I'm ${name} (${phone}). Interested in: ${interest}. ${message}`
      setFollowUp(`${CONTACT.whatsappUrl}?text=${encodeURIComponent(text)}`)
      setNote(`Your enquiry has been saved. Reference ${receipt.ref}.`)
      toast.success('Enquiry saved', { description: `Reference ${receipt.ref}` })
    } catch (err) {
      setIsError(true)
      const error = err instanceof Error ? err.message : 'Could not save your enquiry. Please try again.'
      setNote(error)
      toast.error('Enquiry not saved', { description: error })
    } finally {
      setPending(false)
    }
  }

  return (
    <Section id="contact" variant="soft">
      <SectionHeading eyebrow="Contact Us" title={["Let's power ", 'your tomorrow.']} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Reveal className="min-w-0">
          <dl className="grid gap-6 rounded-lg border border-line bg-white p-8">
            <div>
              <dt className="font-display text-[12.5px] font-semibold tracking-[0.16em] text-sub uppercase">
                Call / WhatsApp
              </dt>
              <dd className="mt-1.5 font-display text-[clamp(26px,3vw,36px)] font-bold text-ink">
                <a href={`tel:${CONTACT.phonePrimary.replace(/\s/g, '')}`} className="text-ink no-underline">
                  {CONTACT.phonePrimary}
                </a>
                <br />
                <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-ink no-underline">
                  {CONTACT.phoneSecondary}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-display text-[12.5px] font-semibold tracking-[0.16em] text-sub uppercase">
                Email
              </dt>
              <dd className="mt-1.5 text-[17px] text-ink">
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </dd>
            </div>
            <div>
              <dt className="font-display text-[12.5px] font-semibold tracking-[0.16em] text-sub uppercase">
                Office
              </dt>
              <dd className="mt-1.5 text-[17px] text-ink">
                {CONTACT.address[0]}
                <br />
                {CONTACT.address[1]}
              </dd>
            </div>
          </dl>
        </Reveal>

        <Reveal className="min-w-0">
          <form
            onSubmit={onSubmit}
            noValidate
            className="rounded-lg border border-line bg-white p-8"
            aria-busy={pending}
          >
            <FormFields disabled={pending}>
            <div className="mb-4.5 flex flex-col gap-2">
              <Label htmlFor="c-name" className="font-display text-[15px] font-semibold text-ink">
                Your name *
              </Label>
              <Input id="c-name" name="name" autoComplete="name" className={fieldClass} />
            </div>

            <div className="mb-4.5 flex flex-col gap-2">
              <Label htmlFor="c-phone" className="font-display text-[15px] font-semibold text-ink">
                Phone *
              </Label>
              <Input
                id="c-phone"
                name="phone"
                inputMode="tel"
                autoComplete="tel"
                className={fieldClass}
              />
            </div>

            <div className="mb-4.5 flex flex-col gap-2">
              <Label htmlFor="c-interest" className="font-display text-[15px] font-semibold text-ink">
                I&apos;m interested in
              </Label>
              <FormSelect id="c-interest" name="interest" options={INTERESTS} />
            </div>

            <div className="mb-4.5 flex flex-col gap-2">
              <Label htmlFor="c-message" className="font-display text-[15px] font-semibold text-ink">
                Message
              </Label>
              <Textarea
                id="c-message"
                name="message"
                placeholder="City, roof size, monthly bill…"
                className={cn(fieldClass, 'h-auto min-h-25 resize-y')}
              />
            </div>

            <Button type="submit" disabled={pending} className="rounded-full px-6 py-6 text-[15px]">
              {pending && <Spinner aria-hidden="true" />}
              {pending ? 'Saving…' : 'Send enquiry'}
            </Button>

            <p
              className={cn(
                'mt-3 text-[13px]',
                isError ? 'font-semibold text-destructive' : 'text-sub',
              )}
              aria-live="polite"
            >
              {note}
            </p>
            {followUp && (
              <a href={followUp} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold underline">
                Follow up on WhatsApp
              </a>
            )}
            </FormFields>
          </form>
        </Reveal>
      </div>
    </Section>
  )
}

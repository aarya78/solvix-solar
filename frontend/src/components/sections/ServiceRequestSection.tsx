"use client"

import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { FormDatePicker, FormFields, FormSelect, formControlClassName as inputClass } from '@/components/forms/FormControls'
import { Reveal } from '@/components/common/Reveal'
import { Section } from '@/components/common/Section'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { CONTACT } from '@/data/navigation'
import {
  CUSTOMER_TYPE,
  SERVICE_FORMS,
  URGENCY,
  type ServiceKind,
} from '@/data/serviceRequest'
import { api, type SubmissionReceipt } from '@/lib/api'
import { cn } from '@/lib/utils'

const SERVICES: { id: ServiceKind; label: string }[] = [
  { id: 'solar', label: 'Solar' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'electronics', label: 'Electronics & Lighting' },
  { id: 'bess', label: 'Battery / BESS' },
  { id: 'wind', label: 'Wind / Hybrid' },
]

export function ServiceRequestSection() {
  const [service, setService] = useState<ServiceKind>('solar')
  const [details, setDetails] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState<{ ref: string; url: string } | null>(null)

  const form = SERVICE_FORMS[service]

  // The "Book solar service →" links in the Services section carry a
  // data-service attribute; clicking one should preselect that service here.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('[data-service]')
      const kind = link?.getAttribute('data-service') as ServiceKind | undefined
      if (kind && kind in SERVICE_FORMS) {
        setService(kind)
        setDetails({})
      }
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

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

    const submittedDetails = Object.fromEntries(form.fields.map((field) => [
      field.id, (details[field.id] ?? (field.kind === 'select' ? field.options[0] : '') ?? '').trim(),
    ]))
    setPending(true)
    let receipt: SubmissionReceipt
    try {
      receipt = await api.post<SubmissionReceipt>('/api/service-requests', {
        service,
        details: submittedDetails,
        name,
        phone,
        address: get('address'),
        preferredDate: get('visitDate'),
        urgency: get('urgency'),
        customerType: get('customerType'),
        message: get('message'),
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not save your request. Please try again.'
      setError(message)
      toast.error('Service request not saved', { description: message })
      return
    } finally {
      setPending(false)
    }
    const { ref } = receipt
    const lines = [`*Service request ${ref}*`, `Service: ${form.name}`]

    for (const field of form.fields) {
      const value = submittedDetails[field.id]
      if (value) lines.push(`${field.label.replace(/,.*$/, '')}: ${value}`)
    }

    lines.push(`Name: ${name}`, `Phone: ${phone}`)
    if (get('address')) lines.push(`Site: ${get('address')}`)
    if (get('visitDate')) lines.push(`Preferred date: ${get('visitDate')}`)
    lines.push(`Urgency: ${get('urgency')}`, `Customer: ${get('customerType')}`)
    if (get('message')) lines.push(`Problem: ${get('message')}`)

    const url = `${CONTACT.whatsappUrl}?text=${encodeURIComponent(lines.join('\n'))}`

    setSent({ ref, url })
    toast.success('Service request saved', { description: `Reference ${ref}` })
  }

  return (
    <Section id="service-request">
      <SectionHeading
        eyebrow="Request a Service"
        title={['Tell us what needs fixing. ', "We'll take it from there."]}
        lede="Pick your service and answer a few quick questions. We'll save your request with a reference number. You can then share photos or follow up on WhatsApp."
      />

      <Reveal>
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-lg border border-line bg-white p-8"
          aria-busy={pending}
        >
          <FormFields disabled={pending}>
          {/* service picker */}
          <div className="mb-6.5 flex flex-col gap-2.5">
            <span id="svc-label" className="font-display text-[15px] font-semibold text-ink">
              Service needed
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="svc-label">
              {SERVICES.map((s) => (
                <Button
                  key={s.id}
                  type="button"
                  variant="outline"
                  aria-pressed={service === s.id}
                  onClick={() => {
                    setService(s.id)
                    setDetails({})
                  }}
                  className={cn(
                    'h-auto min-w-[130px] flex-1 cursor-pointer rounded-full border-[1.5px] p-3 font-display text-[15px] font-semibold transition-colors',
                    service === s.id
                      ? 'border-blue bg-[#EEF4FC] text-blue'
                      : 'border-line bg-white text-body hover:border-ink',
                  )}
                >
                  {s.label}
                </Button>
              ))}
            </div>
          </div>

          {/* conditional fields for the chosen service */}
          <div className="mb-5.5 grid gap-x-4.5 rounded-lg bg-[#F5F8FC] p-5 md:grid-cols-3">
            {form.fields.map((field) => (
              <div key={field.id} className="mb-5.5 flex flex-col gap-2.5">
                <Label
                  htmlFor={`sr-${field.id}`}
                  className="font-display text-[15px] font-semibold text-ink"
                >
                  {field.label}
                </Label>
                {field.kind === 'select' ? (
                  <FormSelect
                    id={`sr-${field.id}`}
                    value={details[field.id] ?? field.options[0]}
                    onValueChange={(value) =>
                      setDetails((d) => ({ ...d, [field.id]: value }))
                    }
                    options={field.options}
                  />
                ) : (
                  <Input
                    id={`sr-${field.id}`}
                    value={details[field.id] ?? ''}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      setDetails((d) => ({ ...d, [field.id]: e.target.value }))
                    }
                    className={inputClass}
                  />
                )}
              </div>
            ))}
          </div>

          {/* contact details */}
          <div className="grid gap-x-4.5 md:grid-cols-3">
            <Field id="name" label="Your name *" autoComplete="name" />
            <Field id="phone" label="Phone / WhatsApp *" autoComplete="tel" inputMode="tel" />
            <Field id="address" label="Site address / city" autoComplete="street-address" />
            <Field id="visitDate" label="Preferred visit date" type="date" />
            <SelectField id="urgency" label="Urgency" options={URGENCY} />
            <SelectField id="customerType" label="Customer type" options={CUSTOMER_TYPE} />
          </div>

          <div className="mb-5.5 flex flex-col gap-2.5">
            <Label htmlFor="sr-message" className="font-display text-[15px] font-semibold text-ink">
              Describe the problem
            </Label>
            <Textarea
              id="sr-message"
              name="message"
              placeholder="What happened, since when, any error code shown…"
              className={cn(inputClass, 'h-auto min-h-24 resize-y')}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4.5">
            <Button type="submit" disabled={pending} className="rounded-full px-6 py-6 text-[15px]">
              {pending && <Spinner aria-hidden="true" />}
              {pending ? 'Saving…' : 'Submit service request'}
            </Button>
            <span aria-live="polite" className={cn('text-[13px]', error ? 'font-semibold text-destructive' : 'text-sub')}>
              {error || 'You can send photos of the problem in the same WhatsApp chat.'}
            </span>
          </div>

          {sent && (
            <div
              role="status"
              className="mt-5 rounded-lg border-[1.5px] border-[#2E9D5B] bg-[#EFFAF3] px-5 py-4.5 text-[#14532D]"
            >
              <b className="font-display">Reference {sent.ref}</b>
              <br />
              Your request has been saved. To share photos or follow up,{' '}
              <a
                href={sent.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
              >
                open WhatsApp
              </a>{' '}
              or call {CONTACT.phoneSecondary} and quote your reference.
            </div>
          )}
          </FormFields>
        </form>
      </Reveal>
    </Section>
  )
}

/* ---------- small field helpers ---------- */

function Field({
  id,
  label,
  type,
  ...rest
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="mb-5.5 flex flex-col gap-2.5">
      <Label htmlFor={`sr-${id}`} className="font-display text-[15px] font-semibold text-ink">
        {label}
      </Label>
      {type === 'date' ? <FormDatePicker id={`sr-${id}`} name={id} /> : (
        <Input id={`sr-${id}`} name={id} type={type} className={inputClass} {...rest} />
      )}
    </div>
  )
}

function SelectField({
  id,
  label,
  options,
}: {
  id: string
  label: string
  options: string[]
}) {
  return (
    <div className="mb-5.5 flex flex-col gap-2.5">
      <Label htmlFor={`sr-${id}`} className="font-display text-[15px] font-semibold text-ink">
        {label}
      </Label>
      <FormSelect id={`sr-${id}`} name={id} options={options} />
    </div>
  )
}

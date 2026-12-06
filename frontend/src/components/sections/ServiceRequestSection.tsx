"use client"

import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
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
  getSERVICE_FORMS,
  URGENCY,
  type ServiceKind,
} from '@/data/serviceRequest'
import { api, type SubmissionReceipt } from '@/lib/api'
import { cn } from '@/lib/utils'

function getSERVICES(): { id: ServiceKind; label: string }[] { return [
  { id: 'solar', label: cmsValue("home.serviceRequest", "label_Solar", "Solar") },
  { id: 'electrical', label: cmsValue("home.serviceRequest", "label_Electrical", "Electrical") },
  { id: 'electronics', label: cmsValue("home.serviceRequest", "label_Electronics_Lighting", "Electronics & Lighting") },
  { id: 'bess', label: cmsValue("home.serviceRequest", "label_Battery_BESS", "Battery / BESS") },
  { id: 'wind', label: cmsValue("home.serviceRequest", "label_Wind_Hybrid", "Wind / Hybrid") },
]
}

export function ServiceRequestSection() {
  const [service, setService] = useState<ServiceKind>('solar')
  const [details, setDetails] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [sent, setSent] = useState<{ ref: string; url: string } | null>(null)

  const form = getSERVICE_FORMS()[service]

  // The "Book solar service →" links in the Services section carry a
  // data-service attribute; clicking one should preselect that service here.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('[data-service]')
      const kind = link?.getAttribute('data-service') as ServiceKind | undefined
      if (kind && kind in getSERVICE_FORMS()) {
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
      setError(cmsValue("home.serviceRequest", "text_Please_enter_your_name_and", "Please enter your name and phone number."))
      toast.error(cmsValue("home.serviceRequest", "text_Please_enter_your_name_and", "Please enter your name and phone number."))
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
        email: get('email'),
        preferredDate: get('visitDate'),
        urgency: get('urgency'),
        customerType: get('customerType'),
        message: get('message'),
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : cmsValue("home.serviceRequest", "saveError", "Could not save your request. Please try again.")
      setError(message)
      toast.error(cmsValue("home.serviceRequest", "text_Service_request_not_saved", "Service request not saved"), { description: message })
      return
    } finally {
      setPending(false)
    }
    const { ref } = receipt
    const lines = [cmsTemplate("home.serviceRequest", "template_Service_request_0", "*Service request {0}*", [ref]), cmsTemplate("home.serviceRequest", "template_Service_0", "Service: {0}", [form.name])]

    for (const field of form.fields) {
      const value = submittedDetails[field.id]
      if (value) lines.push(`${field.label.replace(/,.*$/, '')}: ${value}`)
    }

    lines.push(cmsTemplate("home.serviceRequest", "template_Name_0", "Name: {0}", [name]), cmsTemplate("home.serviceRequest", "template_Phone_0", "Phone: {0}", [phone]))
    if (get('address')) lines.push(cmsTemplate("home.serviceRequest", "template_Site_0", "Site: {0}", [get('address')]))
    if (get('visitDate')) lines.push(cmsTemplate("home.serviceRequest", "template_Preferred_date_0", "Preferred date: {0}", [get('visitDate')]))
    lines.push(cmsTemplate("home.serviceRequest", "template_Urgency_0", "Urgency: {0}", [get('urgency')]), cmsTemplate("home.serviceRequest", "template_Customer_0", "Customer: {0}", [get('customerType')]))
    if (get('message')) lines.push(cmsTemplate("home.serviceRequest", "template_Problem_0", "Problem: {0}", [get('message')]))

    const url = `${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(lines.join('\n'))}`

    setSent({ ref, url })
    toast.success(cmsValue("home.serviceRequest", "text_Service_request_saved", "Service request saved"), { description: cmsTemplate("home.serviceRequest", "template_Reference_0", "Reference {0}", [ref]) })
  }

  return (
    <Section id="service-request">
      <SectionHeading
        eyebrow={cmsValue("home.serviceRequest", "eyebrow_Request_a_Service", "Request a Service")}
        title={[cmsValue("home.serviceRequest", "text_Tell_us_what_needs_fixing", "Tell us what needs fixing. "), cmsValue("home.serviceRequest", "text_Well_take_it_from_there", "We'll take it from there.")]}
        lede={cmsValue("home.serviceRequest", "lede_Pick_your_service_and_answer", "Pick your service and answer a few quick questions. We'll save your request with a reference number. You can then share photos or follow up on WhatsApp.")}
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
              {cmsValue("home.serviceRequest", "text_Service_needed", "Service needed")}</span>
            <div className="flex flex-wrap gap-2" role="group" aria-labelledby="svc-label">
              {getSERVICES().map((s) => (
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
            <Field id="name" label={cmsValue("home.serviceRequest", "label_Your_name", "Your name *")} autoComplete="name" />
            <Field id="phone" label={cmsValue("home.serviceRequest", "label_Phone_WhatsApp", "Phone / WhatsApp *")} autoComplete="tel" inputMode="tel" />
            <Field id="email" label="Email (optional)" autoComplete="email" type="email" />
            <Field id="address" label={cmsValue("home.serviceRequest", "label_Site_address_city", "Site address / city")} autoComplete="street-address" />
            <Field id="visitDate" label={cmsValue("home.serviceRequest", "label_Preferred_visit_date", "Preferred visit date")} type="date" />
            <SelectField id="urgency" label={cmsValue("home.serviceRequest", "label_Urgency", "Urgency")} options={URGENCY} />
            <SelectField id="customerType" label={cmsValue("home.serviceRequest", "label_Customer_type", "Customer type")} options={CUSTOMER_TYPE} />
          </div>

          <div className="mb-5.5 flex flex-col gap-2.5">
            <Label htmlFor="sr-message" className="font-display text-[15px] font-semibold text-ink">
              {cmsValue("home.serviceRequest", "text_Describe_the_problem", "Describe the problem")}</Label>
            <Textarea
              id="sr-message"
              name="message"
              placeholder={cmsValue("home.serviceRequest", "placeholder_What_happened_since_when_any", "What happened, since when, any error code shown…")}
              className={cn(inputClass, "h-auto min-h-24 resize-y")}
            />
          </div>

          <div className="flex flex-wrap items-center gap-4.5">
            <Button type="submit" disabled={pending} className="rounded-full px-6 py-6 text-[15px]">
              {pending && <Spinner aria-hidden="true" />}
              {pending ? cmsValue("home.serviceRequest", "text_Saving", "Saving…") : cmsValue("home.serviceRequest", "text_Submit_service_request", "Submit service request")}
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
              <b className="font-display">{cmsValue("home.serviceRequest", "text_Reference", "Reference ")}{sent.ref}</b>
              <br />
              {cmsValue("home.serviceRequest", "text_Your_request_has_been_saved", "Your request has been saved. To share photos or follow up,")}{' '}
              <a
                href={sent.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
              >
                {cmsValue("home.serviceRequest", "text_open_WhatsApp", "open WhatsApp")}</a>{' '}
              {cmsValue("home.serviceRequest", "text_or_call", "or call ")}{cmsBlock("contact.details", CONTACT).phoneSecondary} {cmsValue("home.serviceRequest", "text_and_quote_your_reference", " and quote your reference.")}</div>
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

"use client"

import { cmsBlock, cmsValue, cmsTemplate } from '@/lib/cms'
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

function getWHY() { return [
  {
    stat: '250+ households · ~1 MW',
    text: "Rooftop and commercial solar delivered as EPC partner across Chhattisgarh",
  },
  {
    stat: '11+ corporate clients',
    text: "Manufacturers, hotels and businesses served with solar, panels and lighting",
  },
  {
    stat: 'Five verticals, one team',
    text: "Solar, energy storage, wind, electrical capex and electronics under Solvix Group",
  },
  {
    stat: 'Research-led',
    text: "Two published papers on battery and solar panel cooling shape our engineering",
  },
  {
    stat: 'Government scheme partner',
    text: "PM Surya Ghar, PM Suryoday and CSPDCL programmes",
  },
]
}

const GROWTH = [
  'Battery storage & mobile BESS',
  'Solar–wind hybrid parks',
  'Smart monitoring for industry',
  'DC-ready solar housing',
  'EV charging on solar',
  'Agrivoltaics & PM-KUSUM',
]

function getWAYS() { return [
  { title: "Investment", text: "Equity or project finance for solar, BESS and hybrid plants" },
  { title: "Strategic partnership", text: "Joint bids, EPC subcontracting, technology tie-ups" },
  { title: "Dealership & channel", text: "Become a Solvix partner in your district" },
  { title: "Government & PSU", text: "DPRs, tenders, public lighting and rural solar programmes" },
]
}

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
      setError(cmsValue("home.investors", "text_Please_enter_your_name_and", "Please enter your name and phone number."))
      toast.error(cmsValue("home.investors", "text_Please_enter_your_name_and", "Please enter your name and phone number."))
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
      const message = err instanceof Error ? err.message : cmsValue("home.investors", "saveError", "Could not save your meeting request. Please try again.")
      setError(message)
      toast.error(cmsValue("home.investors", "text_Meeting_request_not_saved", "Meeting request not saved"), { description: message })
      return
    } finally {
      setPending(false)
    }
    const { ref } = receipt
    const L = [cmsTemplate("home.investors", "template_Meeting_request_0", "*Meeting request {0}*", [ref]), cmsTemplate("home.investors", "template_Name_0", "Name: {0}", [name])]
    if (get('organisation')) L.push(cmsTemplate("home.investors", "template_Organisation_0", "Organisation: {0}", [get('organisation')]))
    L.push(cmsTemplate("home.investors", "template_Phone_0", "Phone: {0}", [phone]))
    if (get('email')) L.push(cmsTemplate("home.investors", "template_Email_0", "Email: {0}", [get('email')]))
    L.push(cmsTemplate("home.investors", "template_Type_0", "Type: {0}", [partyType]), cmsTemplate("home.investors", "template_Interest_0", "Interest: {0}", [get('area')]))
    if (showTicket) L.push(cmsTemplate("home.investors", "template_Investment_size_0", "Investment size: {0}", [get('ticket')]))
    L.push(
      cmsTemplate("home.investors", "template_Meeting_01_2", "Meeting: {0}{1}, {2}", [get('mode'), get('date') ? `, ${get('date')}` : '', get('time')]),
    )
    if (get('message')) L.push(cmsTemplate("home.investors", "template_Message_0", "Message: {0}", [get('message')]))

    const text = L.join('\n')
    const wa = `${cmsBlock("contact.details", CONTACT).whatsappUrl}?text=${encodeURIComponent(text)}`
    const mail = `mailto:${cmsBlock("contact.details", CONTACT).email}?subject=${encodeURIComponent(
      cmsTemplate("home.investors", "template_Meeting_request_0_1", "Meeting request {0} – {1}", [ref, name]),
    )}&body=${encodeURIComponent(text.replace(/\*/g, ''))}`

    setSent({ ref, wa, mail })
    toast.success(cmsValue("home.investors", "text_Meeting_request_saved", "Meeting request saved"), { description: cmsTemplate("home.investors", "template_Reference_0_Well_contact_you", "Reference {0}. We'll contact you to confirm an appointment.", [ref]) })
  }

  return (
    <section
      id="investors"
      className="section-y relative scroll-mt-[76px] overflow-hidden bg-ink text-[#C9D5E6]"
    >
      <Picture
        name={cmsValue("home.investors", "image_bgdarkgrid", "bg_dark_grid")}
        alt={cmsValue("home.investors", "alt_copy", "")}
        className="pointer-events-none absolute inset-0 size-full opacity-50"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,var(--ink)_0%,rgba(10,27,51,0.9)_50%,rgba(10,27,51,0.95)_100%)]"
        aria-hidden="true"
      />

      <div className="wrap relative">
        <SectionHeading
          eyebrow={cmsValue("home.investors", "eyebrow_Investors_Partnerships", "Investors & Partnerships")}
          title={[cmsValue("home.investors", "text_Grow_with_us", "Grow with us. "), cmsValue("home.investors", "text_Lets_meet", "Let's meet.")]}
          lede={cmsValue("home.investors", "lede_For_investors_strategic_partners_dealers", "For investors, strategic partners, dealers, government and PSU teams, suppliers and research institutions who want to build India's clean-energy future with Solvix.")}
          dark
        />

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <Reveal stagger={0.1}>
            <p className="mb-4 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase">
              {cmsValue("home.investors", "text_Why_Solvix", "Why Solvix")}</p>
            <ul className="grid">
              {cmsValue("home.investors", "why", getWHY()).map((w) => (
                <li key={w.stat} className="border-b border-white/12 py-3.5">
                  <b className="block font-display text-lg font-semibold text-white">{w.stat}</b>
                  <span className="text-[14.5px] text-[#B5C3D8]">{w.text}</span>
                </li>
              ))}
            </ul>

            <p className="mt-7.5 mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase">
              {cmsValue("home.investors", "text_Growth_areas", "Growth areas")}</p>
            <div className="flex flex-wrap gap-2">
              {cmsValue("home.investors", "growth", GROWTH).map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-white/25 px-3.5 py-1.5 text-[13.5px] text-[#DCE6F3]"
                >
                  {g}
                </span>
              ))}
            </div>

            <p className="mt-7.5 mb-3.5 font-display text-[13px] font-semibold tracking-[0.16em] text-amber-ink uppercase">
              {cmsValue("home.investors", "text_Ways_to_work_with_us", "Ways to work with us")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {cmsValue("home.investors", "ways", getWAYS()).map((w) => (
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
              href={cmsValue("home.investors", "href_assetssolvixcompanyprofilepdf", "/assets/Solvix_Group_Company_Profile.pdf")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6.5 inline-flex items-center gap-2.5 border-b-[1.5px] border-amber-ink pb-[3px] font-display font-semibold text-amber-ink no-underline transition-colors hover:border-white hover:text-white"
            >
              <Download className="size-4.5" aria-hidden="true" />
              {cmsValue("home.investors", "text_Company_profile_PDF", "Company profile (PDF)")}</a>
          </Reveal>

          <Reveal className="min-w-0">
            <form
              onSubmit={onSubmit}
              noValidate
              className="rounded-lg border border-line bg-white p-8 text-body"
              aria-busy={pending}
            >
              <FormFields disabled={pending}>
              <h3 className="mb-1.5 text-2xl font-semibold text-ink">{cmsValue("home.investors", "text_Request_a_meeting", "Request a meeting")}</h3>
              <p className="mb-5 text-[13px] text-sub">
                {cmsValue("home.investors", "text_Our_founders_office_replies_within", "Our founder's office replies within two working days.")}</p>

              <div className="grid gap-x-4 sm:grid-cols-2">
                <Field id="name" label={cmsValue("home.investors", "label_Full_name", "Full name *")} autoComplete="name" />
                <Field id="organisation" label={cmsValue("home.investors", "label_Organisation", "Organisation")} autoComplete="organization" />
                <Field id="phone" label={cmsValue("home.investors", "label_Phone_WhatsApp", "Phone / WhatsApp *")} inputMode="tel" autoComplete="tel" />
                <Field id="email" label={cmsValue("home.investors", "label_Email", "Email")} type="email" autoComplete="email" />

                <div className="mb-4.5 flex flex-col gap-2">
                  <Label htmlFor="iv-type" className="font-display text-[15px] font-semibold text-ink">
                    {cmsValue("home.investors", "text_I_am_a", "I am a")}</Label>
                  <FormSelect
                    id="iv-type"
                    value={partyType}
                    onValueChange={setPartyType}
                    options={PARTY_TYPES}
                  />
                </div>

                <SelectField id="area" label={cmsValue("home.investors", "label_Area_of_interest", "Area of interest")} options={AREAS} />
                {showTicket && (
                  <SelectField id="ticket" label={cmsValue("home.investors", "label_Indicative_investment_size", "Indicative investment size")} options={TICKETS} />
                )}
                <SelectField id="mode" label={cmsValue("home.investors", "label_Meeting_preference", "Meeting preference")} options={MODES} />
                <Field id="date" label={cmsValue("home.investors", "label_Preferred_date", "Preferred date")} type="date" />
                <SelectField id="time" label={cmsValue("home.investors", "label_Preferred_time", "Preferred time")} options={TIMES} />
              </div>

              <div className="mb-4.5 flex flex-col gap-2">
                <Label htmlFor="iv-message" className="font-display text-[15px] font-semibold text-ink">
                  {cmsValue("home.investors", "text_What_would_you_like_to", "What would you like to discuss?")}</Label>
                <Textarea
                  id="iv-message"
                  name="message"
                  placeholder={cmsValue("home.investors", "placeholder_A_few_lines_about_your", "A few lines about your interest, timeline or proposal…")}
                  className={cn(fieldClass, "h-auto min-h-24 resize-y")}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4.5">
                <Button type="submit" disabled={pending} className="rounded-full px-6 py-6 text-[15px]">
                  {pending && <Spinner aria-hidden="true" />}
                  {pending ? cmsValue("home.investors", "text_Saving", "Saving…") : cmsValue("home.investors", "text_Request_meeting", "Request meeting")}
                </Button>
                <a
                  href={`mailto:${cmsBlock("contact.details", CONTACT).email}?subject=${encodeURIComponent(
                    cmsValue("home.investors", "text_Meeting_request_Solvix_Group", "Meeting request – Solvix Group"),
                  )}`}
                  className="font-display text-[15px] font-semibold"
                >
                  {cmsValue("home.investors", "text_or_email", "or email ")}{cmsBlock("contact.details", CONTACT).email}
                </a>
              </div>

              {error && <p role="alert" className="mt-3 text-[13px] font-semibold text-destructive">{error}</p>}

              {sent && (
                <div
                  role="status"
                  className="mt-5 rounded-lg border-[1.5px] border-[#2E9D5B] bg-[#EFFAF3] px-5 py-4.5 text-[#14532D]"
                >
                  <b className="font-display">{cmsValue("home.investors", "text_Reference", "Reference ")}{sent.ref}</b>
                  <br />
                  {cmsValue("home.investors", "text_Your_meeting_request_has_been", "Your meeting request has been saved (not yet a confirmed appointment). You can also")}{' '}
                  <a href={sent.mail} className="font-semibold underline">
                    {cmsValue("home.investors", "text_send_it_by_email", "send it by email")}</a>
                  {cmsValue("home.investors", "text_or", ", or")}{' '}
                  <a
                    href={sent.wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline"
                  >
                    {cmsValue("home.investors", "text_follow_up_on_WhatsApp", "follow up on WhatsApp")}</a>
                  {cmsValue("home.investors", "text_copy", ".")}</div>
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

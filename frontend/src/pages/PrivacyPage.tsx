import { Link } from 'react-router-dom'
import { consentSettingsEvent } from '@/lib/tracking'
import { Header } from '@/components/layout/Header'

const sections: { title: string; body: string[] }[] = [
  {
    title: '1. Who we are',
    body: [
      'Solvix Group, [registered name and address], is the data fiduciary for personal data collected through this website.',
      'Questions and requests about your data: [privacy contact email]. Grievance Officer: [name, contact details].',
    ],
  },
  {
    title: '2. What we collect',
    body: [
      'Account details if you register: name, email, mobile number and password (stored only as a salted hash).',
      'Requests you send through our forms: name, phone, email (optional), and the details you choose to give.',
      'Visit analytics, only if you accept: the page visited (no query strings), the referring website’s domain, campaign tags you arrive with (UTM), a coarse device type (mobile, tablet or desktop), and the time of the visit.',
      'We do not store IP addresses, device fingerprints, keystrokes, or contents of the pages you visit.',
    ],
  },
  {
    title: '3. Why we use it and on what basis',
    body: [
      'Responding to your requests, providing your account and tools: because you asked us to.',
      'Understanding which pages and campaigns are useful: only with your consent. You can refuse, and refusing does not affect the website or your requests.',
      'Keeping our service secure and preventing abuse: our legitimate interest in running the site safely.',
    ],
  },
  {
    title: '4. Consent and how to withdraw',
    body: [
      'Consent is given by choosing Accept in the banner. Rejecting is equally easy and is recorded so we do not ask again on every visit.',
      'You can withdraw at any time from the “Privacy & tracking” link in the footer. Withdrawing stops all visit analytics and deletes the visit records we hold for your browser.',
      'Withdrawing consent does not affect requests you have already sent, which we keep as described in section 6.',
    ],
  },
  {
    title: '5. Email linking',
    body: [
      'If you register, sign in, or send a request with an email address while you have accepted analytics, we link that email to your browser’s anonymous visitor ID so we can see your visit history with your requests.',
      'Emails you give in forms are recorded as unverified. We do not confirm them with a verification email yet.',
      'When you log out, your browser receives a new anonymous ID, so later visits are not linked to the session you ended.',
    ],
  },
  {
    title: '6. How long we keep it',
    body: [
      'Visit analytics and visitor links are deleted automatically after [12] months.',
      'Consent records are kept for the same period, so we can show what you chose.',
      'Requests and account details are kept for [period to be confirmed] and then deleted or anonymised, unless the law requires otherwise.',
    ],
  },
  {
    title: '7. Who we share it with',
    body: [
      'Our hosting and database providers, who process data only on our instructions. [List providers before publication.]',
      'Public bodies where the law requires it. We do not sell personal data.',
    ],
  },
  {
    title: '8. Your rights',
    body: [
      'You can ask us for a summary of the personal data we hold about you, ask us to correct it, ask us to delete it, and withdraw consent.',
      'If you are not satisfied with our response, you can raise a grievance with our Grievance Officer. You may then approach the Data Protection Board of India as the law allows.',
    ],
  },
  {
    title: '9. Children',
    body: [
      'Our website is not directed at children. We do not knowingly track visits by anyone under 18. [Confirm approach for verifiable parental consent under the DPDP Act before publication.]',
    ],
  },
  {
    title: '10. Security and changes',
    body: [
      'We protect personal data with access controls, encrypted connections, and audit logs. We will notify affected people and the Data Protection Board of India of a personal data breach as the law requires.',
      'We may update this policy. The version in force is shown here, and material changes will be announced on this page.',
    ],
  },
]

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[860px] px-5 pt-28 pb-12 text-[#0A1B33]">
      <Header />
      <div role="note" className="mb-8 rounded-xl border border-[#F2A007] bg-[#FFF4E5] p-4 text-sm text-[#7A4A00]">
        <p className="font-semibold">DRAFT for review. Not yet published.</p>
        <p className="mt-1">Items in [square brackets] must be completed. This draft is not legal advice and must be checked by counsel against the Digital Personal Data Protection Act, 2023 and its rules before publication.</p>
      </div>
      <h1 className="font-display text-[clamp(30px,4vw,44px)] font-semibold tracking-tight">Privacy policy</h1>
      <p className="mt-2 text-sm text-[#5B6B82]">Policy version draft-2026-12. Applies to solvixgroup website visitors, customers and people who send us requests.</p>

      <div className="mt-8 flex flex-col gap-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-xl font-semibold">{section.title}</h2>
            <div className="mt-3 flex flex-col gap-3 text-[15px] leading-relaxed text-[#2B3B52]">
              {section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-4 text-sm">
        <button
          type="button"
          className="font-medium text-[#1F6FD1] underline-offset-4 hover:underline"
          onClick={() => window.dispatchEvent(new Event(consentSettingsEvent))}
        >
          Privacy &amp; tracking settings
        </button>
        <Link to="/" className="font-medium text-[#1F6FD1] underline-offset-4 hover:underline">Back to home</Link>
      </div>
    </main>
  )
}

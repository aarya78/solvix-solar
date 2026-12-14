import { z } from 'zod'

const optionalText = (max: number) => z.string().trim().max(max).nullish()
const phone = z.string().trim().max(32).refine(
  (value) => /^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, '')),
  'Please enter a valid phone number (7–15 digits).',
)
const date = optionalText(10).refine((value) => {
  if (!value) return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value
}, 'Please enter a valid date in YYYY-MM-DD format.')

const optionalEmail = optionalText(200).refine((value) => !value || z.email().safeParse(value).success, 'Please enter a valid email address.')

const common = {
  name: z.string().trim().min(1, 'Please enter your name.').max(160),
  phone,
  message: optionalText(5000),
}

// Only the conditional fields belonging to the selected service may be stored.
const detailKeys = {
  solar: ['systemSize', 'inverter', 'issue'],
  electrical: ['equipment', 'issue', 'rating'],
  electronics: ['item', 'quantity', 'issue'],
  bess: ['capacity', 'chemistry', 'issue'],
  wind: ['systemSize', 'issue'],
}

export const serviceSubmission = z.object({
  ...common,
  service: z.enum(['solar', 'electrical', 'electronics', 'bess', 'wind']),
  details: z.record(z.string().max(40), z.string().trim().max(300)).default({}),
  address: optionalText(2000),
  email: optionalEmail,
  preferredDate: date,
  urgency: z.enum(['Normal (within 3 days)', 'Urgent (within 24 hours)', 'Emergency (system down)']).optional(),
  customerType: z.enum(['New customer', 'Existing Solvix customer', 'Existing AMC customer']).optional(),
}).superRefine((value, ctx) => {
  for (const key of Object.keys(value.details)) {
    if (!detailKeys[value.service].includes(key)) {
      ctx.addIssue({ code: 'custom', path: ['details', key], message: 'Unexpected field for this service.' })
    }
  }
})

const MAX_RESUME_BYTES = 3 * 1024 * 1024

export const jobSubmission = z.object({
  name: common.name,
  phone,
  address: z.string().trim().min(1, 'Please enter your address.').max(2000),
  resumeName: z.string().trim().min(1, 'Please attach your resume.').max(200),
  resumeType: z.enum(['pdf', 'doc', 'docx']),
  resumeData: z
    .string()
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, 'Please attach your resume again.')
    .refine((value) => Buffer.byteLength(value, 'base64') <= MAX_RESUME_BYTES, 'Resume must be 3 MB or smaller.'),
})

export type JobSubmission = z.infer<typeof jobSubmission>

export const investorSubmission = z.object({
  ...common,
  organisation: optionalText(200),
  email: optionalText(200).refine((v) => !v || z.email().safeParse(v).success, 'Please enter a valid email address.'),
  partyType: z.enum([
    'Investor (angel / VC / family office)', 'Strategic partner / company',
    'Dealer / channel partner', 'Government / PSU', 'Supplier / manufacturer (OEM)',
    'Research / academic institution', 'Media', 'Other',
  ]),
  areaOfInterest: z.enum([
    'Solvix Group overall', 'Solar EPC', 'Battery storage (BESS)', 'Wind & hybrid',
    'Electrical capex', 'Electronics & lighting', 'Technologies & consultancy',
  ]),
  ticketSize: z.enum(['Prefer to discuss', 'Up to ₹50 lakh', '₹50 lakh – ₹2 crore', '₹2 crore – ₹10 crore', '₹10 crore +']).nullish(),
  meetingMode: z.enum(['Video call', 'In person at our Bhilai office', 'Phone call', 'Site visit to a project']),
  preferredDate: date,
  preferredTime: z.enum(['Morning (10 am – 1 pm)', 'Afternoon (2 pm – 5 pm)', 'Evening (5 pm – 7 pm)']),
}).transform((value) => ({
  ...value,
  ticketSize: value.partyType.startsWith('Investor') ? value.ticketSize : null,
}))

export const enquirySubmission = z.object({
  ...common,
  email: optionalEmail,
  interest: z.enum([
    'Rooftop solar for home', 'Solar for business / industry',
    'Solar / electrical / electronics service', 'Electrical panels', 'LED / solar lighting',
    'Wind / hybrid system', 'Technical consultancy',
    'Tyre-recovered carbon, oil or steel (GreenCarb)', 'Material handling & automation',
    'Software, dashboards & IT',
  ]),
})

export type ServiceSubmission = z.infer<typeof serviceSubmission>
export type InvestorSubmission = z.infer<typeof investorSubmission>
export type EnquirySubmission = z.infer<typeof enquirySubmission>

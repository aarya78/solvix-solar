import 'dotenv/config'
import { z } from 'zod'

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    /** Enable only behind this many trusted reverse proxy hops. */
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(0),
    /** PostgreSQL connection string. */
    DATABASE_URL: z
      .string()
      .min(1, 'DATABASE_URL is required — see .env.example')
      .refine((v) => v.startsWith('postgres://') || v.startsWith('postgresql://'), {
        message: 'DATABASE_URL must be a postgres:// connection string',
      }),
    /** Comma-separated list of origins allowed to call the API. */
    CORS_ORIGINS: z.string().default('http://localhost:5173'),
    /** WhatsApp number that submissions are handed off to, digits only. */
    WHATSAPP_NUMBER: z.string().default('918349702904'),
    // Zero means the trial ends on credit exhaustion, until a duration is agreed.
    TRIAL_DAYS: z.coerce.number().int().min(0).max(365).default(0),
    CUSTOMER_JWT_SECRET: z.string().min(32).optional(),
    /** Visitor tracking records older than this are deleted by the cleanup job. */
    TRACKING_RETENTION_MONTHS: z.coerce.number().int().min(1).max(36).default(12),
    /** Receives the "scheduled today" reminder for each scheduled enquiry. */
    OWNER_EMAIL: z.union([z.email(), z.literal('')]).optional(),
    /** Resend API key for outgoing mail. Reminders wait until it is set. */
    RESEND_API_KEY: z.string().trim().optional(),
    /** Sender address; the domain must be verified in Resend. */
    MAIL_FROM: z.union([z.email(), z.literal('')]).optional(),
    /** Link to the admin site used in reminder emails, e.g. https://solvixgroup.in */
    PUBLIC_SITE_URL: z.union([z.url(), z.literal('')]).optional(),
    /** Supabase project URL, used to store uploaded resumes. */
    SUPABASE_URL: z.union([z.url(), z.literal('')]).optional(),
    /** Server-only key with access to the resumes bucket. Never expose to the browser. */
    SUPABASE_SERVICE_ROLE_KEY: z.string().trim().optional(),
    /** Private Storage bucket that holds uploaded resumes. */
    SUPABASE_RESUMES_BUCKET: z.string().trim().min(1).default('resumes'),
    /** Storage bucket for site images. */
    SUPABASE_IMAGES_BUCKET: z.string().trim().min(1).default('images'),
    /** Runs the reminder check inside the API every 5 minutes. Off by default; use the cron command otherwise. */
    REMINDERS_ENABLED: z.stringbool().default(false),
  })
  .refine((config) => config.NODE_ENV !== 'production' || !!config.CUSTOMER_JWT_SECRET, {
    path: ['CUSTOMER_JWT_SECRET'], message: 'Set a random JWT signing secret of at least 32 characters in production.',
  })

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment configuration:')
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`)
  }
  process.exit(1)
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  isProd: parsed.data.NODE_ENV === 'production',
}

import { z } from 'zod'

export const adminConfigSchema = z
  .object({
    ADMIN_EMAIL: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z
        .email()
        .max(200)
        .transform((value) => value.toLowerCase())
        .optional(),
    ),
    ADMIN_PASSWORD: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.string().min(12).max(256).optional(),
    ),
    ADMIN_NAME: z.string().trim().min(1).max(160).default('Solvix Admin'),
  })
  .refine((value) => !!value.ADMIN_EMAIL === !!value.ADMIN_PASSWORD, {
    message: 'Set both ADMIN_EMAIL and ADMIN_PASSWORD, or leave both blank.',
    path: ['ADMIN_PASSWORD'],
  })

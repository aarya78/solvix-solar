import { z } from 'zod'

export const newsInput = z
  .object({
    topic: z.string().trim().min(1, 'Choose a topic.').max(48),
    title: z.string().trim().min(1, 'Enter a headline.').max(500),
    url: z
      .string()
      .trim()
      .max(2048)
      .refine((value) => {
        try {
          return ['http:', 'https:'].includes(new URL(value).protocol)
        } catch {
          return false
        }
      }, 'Enter a valid http:// or https:// article URL.'),
    source: z.string().trim().max(120),
    summary: z.string().trim().max(10000),
    publishedAt: z.iso.datetime({ offset: true }).nullable(),
    active: z.boolean(),
    sortOrder: z.number().int().min(0).max(100000),
  })
  .strict()

export const calculatorInput = z
  .object({
    kind: z.enum(['solar', 'wind', 'battery']),
    inputs: z.record(z.string(), z.json()),
    results: z.record(z.string(), z.json()),
    sessionId: z.string().trim().max(64).nullable(),
  })
  .strict()

export const recordVersion = z.string().regex(/^[a-f0-9]{32}$/, 'Reload the record before editing.')
export type NewsInput = z.infer<typeof newsInput>
export type CalculatorInput = z.infer<typeof calculatorInput>
export type ResourceSaveResult = 'saved' | 'conflict' | 'duplicate'

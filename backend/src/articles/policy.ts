import { z } from 'zod'
import { safeUrl } from '../cms/catalog.js'

/** Same ids as the Recent Updates tabs on the home page (frontend NEWS_TOPICS). */
export const articleCategories = ['solar', 'wind', 'bess', 'schemes', 'electrical', 'lighting'] as const
export type ArticleCategory = (typeof articleCategories)[number]

const imageAddress = z.string().trim().min(1).max(500).refine((value) => safeUrl(value, true), 'Use a valid image address.')
const sourceAddress = z.string().trim().max(500).refine((value) => !value || safeUrl(value), 'Use a valid link.')

export const articleInput = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  description: z.string().trim().min(1, 'Enter a short description.').max(500),
  category: z.enum(articleCategories),
  imageUrl: imageAddress,
  sourceUrl: sourceAddress.optional(),
  published: z.boolean(),
}).strict()

export const articlePatch = articleInput.partial().strict()
  .refine((value) => Object.keys(value).length > 0, 'Nothing to change.')

export const publicListQuery = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
  category: z.enum(articleCategories).optional(),
})

export const recentQuery = z.object({
  perCategory: z.coerce.number().int().min(1).max(12).default(3),
})

export const adminListQuery = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  status: z.enum(['all', 'published', 'draft']).default('all'),
  category: z.enum(articleCategories).optional(),
})

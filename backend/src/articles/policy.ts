import { z } from 'zod'
import { safeUrl } from '../cms/catalog.js'

/** Same ids as the Recent Updates tabs on the home page (frontend NEWS_TOPICS). */
export const articleCategories = ['solar', 'wind', 'bess', 'schemes', 'electrical', 'lighting'] as const
export type ArticleCategory = (typeof articleCategories)[number]

const imageAddress = z.string().trim().min(1).max(500).refine((value) => safeUrl(value, true), 'Use a valid image address.')
const sourceAddress = z.string().trim().max(500).refine((value) => !value || safeUrl(value), 'Use a valid link.')

export const articleSlug = z.string().trim().min(3).max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.')
export const contentKinds = ['education', 'company-news'] as const

const keywordList = z.array(z.string().trim().min(1).max(100)).max(10)
const ctaLink = z.string().trim().max(300).refine((v) => /^\/(?!\/)/.test(v) || safeUrl(v), 'Use a site path like /contact or a full https link.')

export const articleFaq = z.object({ question: z.string().trim().min(1).max(200), answer: z.string().trim().min(1).max(1500) }).strict()
export const articleSource = z.object({
  title: z.string().trim().min(1).max(200),
  url: z.string().trim().max(500).refine((v) => /^https:\/\//.test(v) && safeUrl(v), 'Use a valid https link.'),
  verifiedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).strict()
export const articleCta = z.object({ label: z.string().trim().min(1).max(60), href: ctaLink }).strict()

export const articleInput = z.object({
  title: z.string().trim().min(1, 'Enter a title.').max(200),
  description: z.string().trim().min(1, 'Enter a short description.').max(500),
  category: z.enum(articleCategories),
  imageUrl: imageAddress,
  sourceUrl: sourceAddress.optional(),
  published: z.boolean(),
  // Full-article fields. All optional so legacy card-style articles remain valid.
  slug: articleSlug.optional(),
  body: z.string().max(60000).optional(),
  seoTitle: z.string().trim().max(70).optional(),
  seoDescription: z.string().trim().max(170).optional(),
  primaryKeyword: z.string().trim().max(100).optional(),
  secondaryKeywords: keywordList.optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
  faqs: z.array(articleFaq).max(12).optional(),
  sources: z.array(articleSource).max(15).optional(),
  imageAlt: z.string().trim().max(200).optional(),
  cta: articleCta.nullable().optional(),
  contentKind: z.enum(contentKinds).optional(),
}).strict()

/** A slugged article must be complete before it can be public. Returns the problems, if any. */
export function publishProblems(a: { slug?: string | null; body?: string | null; imageAlt?: string | null; seoTitle?: string | null; seoDescription?: string | null }) {
  if (!a.slug) return []
  const problems: string[] = []
  if (!a.body?.trim()) problems.push('Write the article body before publishing.')
  if (!a.imageAlt?.trim()) problems.push('Describe the featured image (alt text) before publishing.')
  if (!a.seoTitle?.trim()) problems.push('Add an SEO title before publishing.')
  if (!a.seoDescription?.trim()) problems.push('Add a meta description before publishing.')
  return problems
}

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

export const slugParam = articleSlug

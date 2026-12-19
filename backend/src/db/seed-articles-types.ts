import type { z } from 'zod'
import type { articleInput } from '../articles/policy.js'

type Input = z.input<typeof articleInput>

/**
 * One article for the seed script. Seeded articles are always drafts, so `published`
 * is not part of the data. Markdown body subset (see frontend markdown renderer):
 * `##`/`###` headings (never `#`), paragraphs, `-` bullet and `1.` numbered lists,
 * **bold**, *italic*, and [text](https://… or /path) links. No raw HTML, tables or images.
 */
export type SeedArticle = Omit<Input, 'published'> & Required<Pick<Input,
  'slug' | 'body' | 'seoTitle' | 'seoDescription' | 'primaryKeyword' | 'secondaryKeywords' | 'tags' | 'faqs' | 'sources' | 'imageAlt' | 'contentKind'>>

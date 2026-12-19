import { and, desc, eq, isNull } from 'drizzle-orm'
import { db as productionDb } from '../db/index.js'
import { cmsBlocks, newsItems, panelJobs } from '../db/schema.js'
import { panelData, type PublicPanelJob } from '../panels/validation.js'
import { safeUrl } from './catalog.js'
import { applySeoDefaults } from './seo-legacy.js'
import { createMediaStore, type MediaStore } from './media.js'

export interface PublicContentStore {
  media: MediaStore
  publishedContent(): Promise<{ key: string; value: unknown }[]>
  publishedNews(topic: string): Promise<{ title: string; link: string; date: string; source: string }[]>
  publishedPanels(): Promise<PublicPanelJob[]>
}

// Read-only projections of existing published data; no editing or account access.
export function createPublicContentStore(db: typeof productionDb = productionDb): PublicContentStore {
  return {
    media: createMediaStore(db),
    async publishedContent() {
      const rows = await db.select({ key: cmsBlocks.key, value: cmsBlocks.publishedValue }).from(cmsBlocks)
        .where(and(eq(cmsBlocks.published, true), isNull(cmsBlocks.deletedAt)))
      return applySeoDefaults(rows)
    },
    async publishedNews(topic) {
      const rows = await db.select({ title: newsItems.title, link: newsItems.url, publishedAt: newsItems.publishedAt, source: newsItems.source }).from(newsItems)
        .where(and(eq(newsItems.topic, topic), eq(newsItems.active, true))).orderBy(newsItems.sortOrder, desc(newsItems.publishedAt)).limit(50)
      return rows.filter(row => safeUrl(row.link) && /^https?:/.test(row.link))
        .map(row => ({ title: row.title, link: row.link, date: row.publishedAt?.toISOString() ?? '', source: row.source ?? '' }))
    },
    async publishedPanels() {
      const rows = await db.select({ publicId: panelJobs.publicId, name: panelJobs.name, data: panelJobs.data })
        .from(panelJobs).where(eq(panelJobs.published, true)).orderBy(desc(panelJobs.updatedAt)).limit(100)
      return rows.flatMap(row => {
        const parsed = panelData.safeParse(row.data)
        return parsed.success ? [{ ...row, data: parsed.data }] : []
      })
    },
  }
}

export const publicContentStore = createPublicContentStore()

import { eq } from 'drizzle-orm'
import { Router } from 'express'
import { z } from 'zod'
import { db as productionDb } from '../db/index.js'
import { cmsMedia } from '../db/schema.js'

export function createMediaStore(db: typeof productionDb = productionDb) {
  return {
    async read(id: string, variant: 'image' | 'thumbnail') {
      const [row] = await db
        .select({ data: cmsMedia[variant], digest: cmsMedia.digest, mime: cmsMedia.mime })
        .from(cmsMedia)
        .where(eq(cmsMedia.id, id))
      return row
    },
  }
}
export type MediaStore = ReturnType<typeof createMediaStore>

export function createPublicMediaRouter(store: MediaStore) {
  const router = Router()
  router.get('/:id/:file', async (req, res) => {
    const id = z.uuid().safeParse(req.params.id)
    const variant = ({ 'image.webp': 'image', 'thumbnail.webp': 'thumbnail' } as const)[
      String(req.params.file) as 'image.webp' | 'thumbnail.webp'
    ]
    if (!id.success || !variant) {
      res.status(404).end()
      return
    }
    const row = await store.read(id.data, variant)
    if (!row) {
      res.status(404).end()
      return
    }
    res.set({
      'Cache-Control': 'public, max-age=0, must-revalidate',
      ETag: `"${row.digest}-${variant}"`,
      'X-Content-Type-Options': 'nosniff',
    })
    res.type('image/webp').send(row.data)
  })
  return router
}

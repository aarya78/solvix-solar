import { createHash } from 'node:crypto'
import { Router } from 'express'
import type { PublicContentStore } from './store.js'
import { validateBlock, isPublicBlock } from './catalog.js'

export function createCmsRouter(store: Pick<PublicContentStore, 'publishedContent'>) {
  const router = Router()
  router.get('/', async (req, res) => {
    try {
      const rows = await store.publishedContent()
      const blocks: Record<string, unknown> = {}
      for (const row of rows.sort((a, b) => a.key.localeCompare(b.key))) {
        if(!isPublicBlock(row.key))continue
        const parsed = validateBlock(row.key, row.value)
        if (parsed.success) blocks[row.key] = parsed.data
      }
      const body = JSON.stringify({ blocks })
      const etag = `"${createHash('sha256').update(body).digest('hex')}"`
      // Revalidate every read: no stale process cache to invalidate across API instances.
      res.set({ 'Cache-Control': 'public, max-age=0, must-revalidate', ETag: etag })
      if (req.get('If-None-Match') === etag) {
        res.status(304).end()
        return
      }
      res.type('json').send(body)
    } catch {
      res
        .set('Cache-Control', 'no-store')
        .status(503)
        .json({ error: 'Content temporarily unavailable.' })
    }
  })
  return router
}

import { readFile } from 'node:fs/promises'
import { Router } from 'express'
import { fileURLToPath } from 'node:url'
import { isBlockKey, isPublicBlock, validateBlock, type BlockKey } from './catalog.js'
import { renderSiteHead } from './head.js'
import { seoPages } from './defaults.js'
import type { PublicContentStore } from './store.js'

export { renderSiteHead }
export const siteDist = fileURLToPath(new URL('../../../frontend/dist/', import.meta.url))
export function createSiteRouter(
  store: Pick<PublicContentStore, 'publishedContent'>,
  readShell = () => readFile(new URL('../../../frontend/dist/index.html', import.meta.url), 'utf8'),
) {
  const router = Router()
  router.get('/', async (req, res) => {
    const path = typeof req.query.path === 'string' ? req.query.path : '/'
    if (!/^\/(?!\/)[^?#\u0000-\u0020\\]{0,500}$/.test(path)) {
      res.status(400).send('Invalid page path')
      return
    }
    let shell: string
    try {
      shell = await readShell()
    } catch {
      res
        .status(503)
        .send(
          'Website build unavailable. Run the frontend production build before starting the API.',
        )
      return
    }
    const blocks: Partial<Record<BlockKey, unknown>> = {}
    try {
      for (const row of await store.publishedContent()) {
        if(!isPublicBlock(row.key))continue
        const parsed = validateBlock(row.key, row.value)
        if (parsed.success && isBlockKey(row.key)) blocks[row.key] = parsed.data
      }
    } catch {
      /* Database outage uses the same original fallback content. */
    }
    const known = Object.hasOwn(seoPages, path)
    res
      .set('Cache-Control', 'no-cache, max-age=0, must-revalidate')
      .status(known ? 200 : 404)
      .type('html')
      .send(renderSiteHead(shell, path, blocks))
  })
  return router
}

import { readFile } from 'node:fs/promises'
import { Router } from 'express'
import { fileURLToPath } from 'node:url'
import { isBlockKey, isPublicBlock, validateBlock, type BlockKey } from './catalog.js'
import { renderSiteHead } from './head.js'
import { articlePage } from '../articles/render.js'
import { slugParam } from '../articles/policy.js'
import { unlinkMissingArticles } from '../articles/markdown.js'
import type { ArticleStore } from '../articles/store.js'
import { resolveBlock } from './catalog.js'
import { seoPages } from './defaults.js'
import type { PublicContentStore } from './store.js'

export { renderSiteHead }
export const siteDist = fileURLToPath(new URL('../../../frontend/dist/', import.meta.url))
export function createSiteRouter(
  store: Pick<PublicContentStore, 'publishedContent'>,
  readShell = () => readFile(new URL('../../../frontend/dist/index.html', import.meta.url), 'utf8'),
  articles?: Pick<ArticleStore, 'getPublishedBySlug' | 'publishedForSitemap'>,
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
    res.set('Cache-Control', 'no-cache, max-age=0, must-revalidate').type('html')
    // /news/:slug. A published article gets its own head and crawler-readable body; drafts and
    // unknown slugs get a genuine 404.
    const articleMatch = path.match(/^\/news\/([^/]+)$/)
    if (articleMatch) {
      const slug = slugParam.safeParse(articleMatch[1])
      let article
      try { article = slug.success && articles ? await articles.getPublishedBySlug(slug.data) : undefined }
      catch { res.status(503).send('Article temporarily unavailable'); return }
      if (!article) { res.status(404).send(renderSiteHead(shell, path, blocks)); return }
      const settings = resolveBlock('site.settings', blocks['site.settings'])
      const live = new Set(((await articles?.publishedForSitemap()) ?? []).map((a) => a.slug))
      const visible = { ...article, body: article.body ? unlinkMissingArticles(article.body, live) : article.body }
      res.send(renderSiteHead(shell, path, blocks, { page: articlePage(visible, settings.origin, settings.name) }))
      return
    }
    // /news is noindex until at least one full article is published, then it indexes by itself.
    if (path === '/news' && articles) {
      try {
        if ((await articles.publishedForSitemap()).length) {
          const seo = resolveBlock('seo.news', blocks['seo.news'])
          res.send(renderSiteHead(shell, path, blocks, { page: { title: seo.title, description: seo.description, noIndex: false } }))
          return
        }
      } catch { /* keep the safe default (noindex) when the check fails */ }
    }
    res.status(Object.hasOwn(seoPages, path) ? 200 : 404).send(renderSiteHead(shell, path, blocks))
  })
  return router
}

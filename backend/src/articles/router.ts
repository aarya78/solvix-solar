import { Router } from 'express'
import { fail } from '../admin/http.js'
import { idParam } from '../admin/policy.js'
import type { AdminStore } from '../admin/store.js'
import { unlinkMissingArticles } from './markdown.js'
import { articleInput, articlePatch, adminListQuery, publicListQuery, recentQuery, slugParam } from './policy.js'
import type { ArticleStore } from './store.js'

/** Public, read-only: published articles only. */
export function createArticlesRouter(store: ArticleStore) {
  const router = Router()
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'public, max-age=0, must-revalidate')
    next()
  })

  router.get('/recent', async (req, res) => {
    const query = recentQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid request.' }); return }
    res.json({ categories: await store.recentByCategory(query.data.perCategory) })
  })

  router.get('/', async (req, res) => {
    const query = publicListQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid request.' }); return }
    res.json(await store.listPublished(query.data))
  })

  // Registered after '/recent' so that path keeps working. Drafts and unknown slugs are both 404.
  router.get('/:slug', async (req, res) => {
    const slug = slugParam.safeParse(req.params.slug)
    if (!slug.success) { res.status(404).json({ error: 'Article not found.' }); return }
    const article = await store.getPublishedBySlug(slug.data)
    if (!article) { res.status(404).json({ error: 'Article not found.' }); return }
    const live = new Set((await store.publishedForSitemap()).map((a) => a.slug))
    res.json({ article: { ...article, body: article.body ? unlinkMissingArticles(article.body, live) : article.body }, related: await store.relatedPublished(article.slug!, article.category, 3) })
  })

  return router
}

/** Admin: create and edit articles. Mounted after the admin session and CSRF checks. */
export function createAdminArticlesRouter(store: ArticleStore, admin: Pick<AdminStore, 'audit'>) {
  const router = Router();

  router.get('/', async (req, res) => {
    const query = adminListQuery.safeParse(req.query)
    if (!query.success) { res.status(400).json({ error: 'Invalid filter.' }); return }
    res.json(await store.adminList(query.data))
  })

  router.post('/', async (req, res) => {
    try {
      const input = articleInput.parse(req.body)
      const row = await store.create({ ...input, sourceUrl: input.sourceUrl ?? undefined }, res.locals.admin.email)
      await admin.audit(res.locals.admin.email, 'article.create', `article:${row.id}`, { category: row.category, published: row.published })
      res.status(201).json(row)
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  router.patch('/:id', async (req, res) => {
    try {
      const id = idParam.parse(req.params.id)
      const input = articlePatch.parse(req.body)
      const row = await store.update(id, { ...input, sourceUrl: input.sourceUrl ?? undefined }, res.locals.admin.email)
      if (!row) { res.status(404).json({ error: 'Article not found.' }); return }
      await admin.audit(res.locals.admin.email, 'article.update', `article:${id}`, {
        changed: Object.keys(input), category: row.category, published: row.published,
      })
      res.json(row)
    } catch (error) {
      if (fail(res, error)) return
      throw error
    }
  })

  return router
}

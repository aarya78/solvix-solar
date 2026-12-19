import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { pingDatabase } from './db/index.js'
import { env } from './env.js'
import { createFormsRouter, type SubmissionStore } from './forms/router.js'
import { submissionStore } from './forms/store.js'
import { publicContentStore, type PublicContentStore } from './cms/store.js'
import { createPanelsRouter } from './panels/router.js'
import { createAccountRouter } from './account/router.js'
import { accountStore, type AccountStore } from './account/store.js'
import { createCmsRouter } from './cms/router.js'
import { createPublicMediaRouter } from './cms/media.js'
import { createSiteRouter, siteDist } from './cms/site.js'
import { createSitemapRouter } from './cms/sitemap.js'
import { createAdminRouter } from './admin/router.js'
import { createTrackingRouter } from './tracking/router.js'
import { createArticlesRouter } from './articles/router.js'
import { articleStore, type ArticleStore } from './articles/store.js'
import { trackingStore, type TrackingStore } from './tracking/store.js'
import { visitorHooks } from './tracking/hooks.js'
import { adminStore, type AdminStore } from './admin/store.js'
import path from 'node:path'

export function createApp(store: SubmissionStore = submissionStore, content: PublicContentStore = publicContentStore, account: AccountStore = accountStore, admin: AdminStore = adminStore, tracking: TrackingStore = trackingStore, articles: ArticleStore = articleStore) {
  const hooks = visitorHooks(tracking)
  const app = express()

  app.set('trust proxy', env.TRUST_PROXY_HOPS || false)
  app.use(helmet())
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    }),
  )
  app.use('/api/job-applications', express.json({ limit: '4mb' }))
  app.use(express.json({ limit: '32kb' }))
  app.use(express.urlencoded({ extended: false, limit: '32kb' }))
  app.use(morgan(env.isProd ? 'combined' : 'dev'))

  app.get('/api/health', async (_req, res) => {
    const dbUp = await pingDatabase()
    res.status(dbUp ? 200 : 503).json({
      ok: dbUp,
      service: 'solvix-api',
      env: env.NODE_ENV,
      database: dbUp ? 'up' : 'down',
      time: new Date().toISOString(),
    })
  })

  app.use('/api', createFormsRouter(store, 10, hooks))
  app.use('/api/account', createAccountRouter(account, hooks))
  app.use('/api/tracking', createTrackingRouter(tracking))
  app.use('/api/articles', createArticlesRouter(articles))
  app.use('/api/admin', createAdminRouter(admin, undefined, undefined, undefined, articles))
  app.use('/api/panel-jobs', createPanelsRouter(() => content.publishedPanels()))
  app.use('/api/cms', createCmsRouter(content))
  app.use('/api/media', createPublicMediaRouter(content.media))
  app.use('/api/site', createSiteRouter(content, undefined, articles))
  app.use('/api/sitemap.xml', createSitemapRouter(() => articles.publishedForSitemap()))
  app.use('/api/site-assets', express.static(path.join(siteDist,'assets'), { immutable:true, maxAge:'1y', fallthrough:false }))
  app.get('/api/news',async(req,res)=>{
    if(typeof req.query.topic!=='string'||req.query.topic.length>48){res.status(400).json({error:'Invalid news topic.'});return}
    res.set('Cache-Control','public, max-age=0, must-revalidate').json(await content.publishedNews(req.query.topic))
  })

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' })
  })

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      const status = typeof err === 'object' && err !== null && 'status' in err ? Number(err.status) : 500
      if (status === 400 || status === 413) {
        res.status(status).json({ error: status === 413 ? 'Submission is too large.' : 'Invalid request body.' })
        return
      }
      console.error('Unhandled API error')
      res.status(500).json({
        error: 'Internal server error',
      })
    },
  )

  return app
}

import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { pingDatabase } from './db/index.js'
import { env } from './env.js'
import { createFormsRouter, type SubmissionStore } from './forms/router.js'
import { submissionStore } from './forms/store.js'
import { createAdminRouter } from './admin/router.js'
import { adminStore } from './admin/store.js'
import type { AdminStore } from './admin/types.js'
import { createPanelsRouter } from './panels/router.js'
import { createAccountRouter } from './account/router.js'
import { accountStore, type AccountStore } from './account/store.js'
import { createCmsRouter } from './cms/router.js'
import { createPublicMediaRouter } from './cms/media.js'
import { createSiteRouter, siteDist } from './cms/site.js'
import path from 'node:path'

export function createApp(store: SubmissionStore = submissionStore, admin: AdminStore = adminStore, account: AccountStore = accountStore) {
  const app = express()

  app.set('trust proxy', env.TRUST_PROXY_HOPS || false)
  app.use(helmet())
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    }),
  )
  const jsonBody=express.json({ limit:'32kb' })
  app.use((req,res,next)=>{
    // Large CMS bodies are parsed only after administrator authentication and CSRF checks.
    if(/^\/api\/admin\/(?:media|content)(?:\/|$)/.test(req.path)){next();return}
    jsonBody(req,res,next)
  })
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

  app.use('/api', createFormsRouter(store))
  app.use('/api/admin', createAdminRouter(admin))
  app.use('/api/account', createAccountRouter(account))
  app.use('/api/panel-jobs', createPanelsRouter(() => admin.publishedPanels()))
  app.use('/api/cms', createCmsRouter(admin))
  app.use('/api/media', createPublicMediaRouter(admin.media))
  app.use('/api/site', createSiteRouter(admin))
  app.use('/api/site-assets', express.static(path.join(siteDist,'assets'), { immutable:true, maxAge:'1y', fallthrough:false }))
  app.get('/api/news',async(req,res)=>{
    if(typeof req.query.topic!=='string'||req.query.topic.length>48){res.status(400).json({error:'Invalid news topic.'});return}
    res.set('Cache-Control','public, max-age=0, must-revalidate').json(await admin.publishedNews(req.query.topic))
  })

  // Other feature routers are mounted as each section is ported:
  //   app.use('/api/cms', cmsRouter)
  //   app.use('/api/calculator', calculatorRouter)
  //   app.use('/api/news', newsRouter)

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

import { Router } from 'express'
import type { PublicPanelJob } from './validation.js'

export function createPanelsRouter(listPublished: () => Promise<PublicPanelJob[]>) {
  const router = Router()
  router.get('/', async (_req, res) => {
    res.set('Cache-Control', 'no-store')
    try {
      res.json({ items: await listPublished() })
    } catch {
      console.error('Unable to read published panel designs')
      res.status(503).json({ error: 'Panel designs are unavailable. Please try again.' })
    }
  })
  return router
}

import { pool } from '../db/index.js'
import { retentionMonths } from './policy.js'
import { trackingStore } from './store.js'

/**
 * Deletes page views, visitor links and consent records older than TRACKING_RETENTION_MONTHS.
 * Run daily with: npm run tracking:cleanup
 */
async function main() {
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - retentionMonths)
  const removed = await trackingStore.purgeBefore(cutoff)
  console.log(`Tracking cleanup (${retentionMonths} month retention, before ${cutoff.toISOString()}): ${removed.pageViews} page views, ${removed.visitorLinks} links and ${removed.consents} consent records removed.`)
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Tracking cleanup failed.')
    process.exitCode = 1
  })
  .finally(() => pool.end())

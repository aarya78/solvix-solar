import { pool } from '../db/index.js'
import { runDueReminders } from './reminders.js'

/** Sends today's reminders once and exits. Schedule daily or every few minutes with: npm run reminders:run */
runDueReminders()
  .then((result) => {
    console.log(`Reminders: ${result.sent} sent, ${result.failed} failed, ${result.due} due, ${result.noRecipient} without a recipient${result.skipped ? `. Skipped: ${result.skipped}.` : '.'}`)
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Reminder run failed.')
    process.exitCode = 1
  })
  .finally(() => pool.end())

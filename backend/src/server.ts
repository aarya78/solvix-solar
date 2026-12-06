import { createApp } from './app.js'
import { pool } from './db/index.js'
import { env } from './env.js'
import { runDueReminders } from './admin/reminders.js'

const app = createApp()

const server = app.listen(env.PORT, (error?: NodeJS.ErrnoException) => {
  // Express 5 forwards listen errors to this callback as well as successful starts.
  if (error) {
    console.error(error.code === 'EADDRINUSE'
      ? `Cannot start Solvix API: port ${env.PORT} is already in use. Stop the other backend process, then restart npm run dev.`
      : `Cannot start Solvix API (${error.code ?? 'listen error'}). Check the configured PORT and host permissions.`)
    void pool.end().finally(() => process.exit(1))
    return
  }
  console.log(`Solvix API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`)
  console.log(`Health check: http://localhost:${env.PORT}/api/health`)
})

if (env.REMINDERS_ENABLED) {
  const checkReminders = () => {
    runDueReminders()
      .then((result) => { if (result.sent || result.failed || result.skipped) console.log('Reminder check:', JSON.stringify(result)) })
      .catch(() => console.error('Reminder check failed.'))
  }
  checkReminders()
  setInterval(checkReminders, 5 * 60_000)
}

async function shutdown(signal: string) {
  console.log(`\n${signal} received, shutting down.`)
  server.close(async () => {
    await pool.end()
    process.exit(0)
  })
  // Don't hang forever if a connection refuses to close.
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))

import { createApp } from './app.js'
import { pool } from './db/index.js'
import { env } from './env.js'
import { syncEnvironmentAdmin } from './admin/bootstrap.js'

console.log('Starting Solvix API: checking the configured administrator…')
try {
  const result = await syncEnvironmentAdmin(env)
  if (result === 'created' || result === 'updated')
    console.log(`Environment admin account ${result}.`)
} catch {
  console.error(
    'Admin setup failed. Check the database connection and run npm run db:migrate before restarting.',
  )
  await pool.end()
  process.exit(1)
}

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

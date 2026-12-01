// Test-only API. Disposable in-memory PostgreSQL, never production storage.
import { createServer } from 'node:http'
process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
process.env.CORS_ORIGINS = 'http://localhost:5173,http://localhost:5175,http://127.0.0.1:5173'

const { testDatabase } = await import('./database.js')
const { createApp } = await import('../src/app.js')
const { createAdminStore } = await import('../src/admin/store.js')
const { createSubmissionStore } = await import('../src/forms/store.js')
const { createAccountStore } = await import('../src/account/store.js')
const { db, client } = await testDatabase()
const port = Number(process.argv[2] ?? 4012)
const database = db as unknown as Parameters<typeof createAdminStore>[0]
const accounts = createAccountStore(database)
await accounts.register({ email: 'browser@example.test', name: 'Browser Test', mobile: '+919876543210', password: 'Browser-test-password-123!' }, 0)
const app = createApp(createSubmissionStore(database), createAdminStore(database), accounts)
const server = createServer((req, res) => {
  if (req.url === '/__test__/stop' && req.method === 'POST') {
    res.end('Stopped')
    server.close(() => {
      void client.close().then(() => process.exit(0))
    })
    return
  }
  app(req, res)
}).listen(port, '127.0.0.1', () => console.log(`Test API ready on ${port} (disposable PostgreSQL)`))
setTimeout(() => {
  server.close()
  void client.close().then(() => process.exit(0))
}, 180_000).unref()

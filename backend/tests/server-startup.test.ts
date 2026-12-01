import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer, type AddressInfo } from 'node:net'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

test('a busy API port reports the conflict instead of claiming the server is listening', { timeout: 20000 }, async (t) => {
  const occupied = createServer().listen(0, '::')
  await once(occupied, 'listening')
  t.after(() => new Promise<void>((resolve) => occupied.close(() => resolve())))
  const port = (occupied.address() as AddressInfo).port
  const child = spawn(process.execPath, ['--import', 'tsx', 'src/server.ts'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: {
      ...process.env, NODE_ENV: 'test', PORT: String(port),
      DATABASE_URL: 'postgresql://test:test@localhost/test', ADMIN_EMAIL: '', ADMIN_PASSWORD: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  t.after(() => { if (child.exitCode === null) child.kill() })
  let stdout = '', stderr = ''
  child.stdout.on('data', (data) => { stdout += String(data) })
  child.stderr.on('data', (data) => { stderr += String(data) })
  const [code] = await once(child, 'exit')
  assert.equal(code, 1)
  assert.match(stderr, new RegExp(`port ${port} is already in use`))
  assert.doesNotMatch(stdout, /API listening/)
})

import assert from 'node:assert/strict'
import test from 'node:test'
import { hashPassword, verifyPassword } from '../src/account/password.js'

test('customer password helper preserves hashing and credential verification', async () => {
  const encoded = await hashPassword('Customer-test-password!')
  assert.match(encoded, /^scrypt-v1:/)
  assert.equal(await verifyPassword('Customer-test-password!', encoded), true)
  assert.equal(await verifyPassword('Wrong-password!', encoded), false)
  assert.equal(await verifyPassword('anything', 'invalid'), false)
})

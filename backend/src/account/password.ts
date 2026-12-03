import { randomBytes, scrypt as derive, timingSafeEqual, type ScryptOptions } from 'node:crypto'

const parameters = { N: 65536, r: 8, p: 2, maxmem: 128 * 1024 * 1024 }

function scrypt(password: string, salt: string, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    derive(password, salt, 64, options, (error, key) => error ? reject(error) : resolve(key))
  })
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const key = await scrypt(password, salt, parameters)
  return `scrypt-v1:${salt}:${key.toString('hex')}`
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [algorithm, salt, hash] = encoded.split(':')
  if (
    !['scrypt', 'scrypt-v1'].includes(algorithm ?? '') ||
    !salt ||
    !hash ||
    !/^[a-f0-9]{128}$/.test(hash)
  )
    return false
  const key = await scrypt(password, salt, algorithm === 'scrypt-v1' ? parameters : {})
  return timingSafeEqual(key, Buffer.from(hash, 'hex'))
}

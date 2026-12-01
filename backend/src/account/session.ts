import { randomBytes, randomUUID } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import { env } from '../env.js'

export const sessionSeconds = 12 * 60 * 60
// Development sessions intentionally end on API restart unless a secret is configured.
const key = new TextEncoder().encode(env.CUSTOMER_JWT_SECRET ?? randomBytes(32).toString('hex'))
const issuer = 'solvix-api'
const audience = 'solvix-customer'

export async function issueCustomerToken(userId: string) {
  const issuedAt = Math.floor(Date.now() / 1000)
  const expiresAt = new Date((issuedAt + sessionSeconds) * 1000)
  const token = await new SignJWT({}).setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(userId).setIssuer(issuer).setAudience(audience).setJti(randomUUID())
    .setIssuedAt(issuedAt).setExpirationTime(issuedAt + sessionSeconds).sign(key)
  return { token, expiresAt }
}

export async function verifyCustomerToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'], issuer, audience, requiredClaims: ['sub', 'exp', 'iat', 'jti'], maxTokenAge: '12h',
    })
    return payload.sub
  } catch { return undefined }
}

import pg from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { env } from '../env.js'
import * as schema from './schema.js'

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 10_000,
})

pool.on('error', (err: unknown) => {
  console.error('Unexpected PostgreSQL pool error:', err)
})

export const db = drizzle(pool, { schema })

/** Used by the /api/health route so we report the DB, not just the process. */
export async function pingDatabase(): Promise<boolean> {
  try {
    await pool.query('select 1')
    return true
  } catch (err) {
    console.error('Database ping failed:', err)
    return false
  }
}

export { schema }

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env } from '../env.js'

const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

let client: SupabaseClient | null = null

function bucket() {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase storage is not configured')
  }
  client ??= createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client.storage.from(env.SUPABASE_RESUMES_BUCKET)
}

/** Stores the resume privately under its application reference and returns the object path. */
export async function uploadResume(ref: string, resumeType: string, base64: string): Promise<string> {
  const path = `${ref}.${resumeType}`
  const { error } = await bucket().upload(path, Buffer.from(base64, 'base64'), {
    contentType: CONTENT_TYPES[resumeType],
    upsert: false,
  })
  if (error) throw new Error(`Resume upload failed: ${error.message}`)
  return path
}

export async function removeResume(path: string) {
  const { error } = await bucket().remove([path])
  if (error) throw new Error(`Resume removal failed: ${error.message}`)
}

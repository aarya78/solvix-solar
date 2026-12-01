import { useCallback, useEffect, useState } from 'react'

export const MAX_JOBS = 3
const KEY = 'svx_pd_jobs'

export type SavedJob<T> = {
  id: string
  name: string
  saved: number
  data: T
}

function read<T>(): SavedJob<T>[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Up to three Panel Designer jobs, kept in this browser.
 *
 * Writes can fail (private mode, blocked storage), so save() reports whether it
 * actually persisted rather than silently pretending to succeed.
 */
export function usePanelJobs<T>() {
  const [jobs, setJobs] = useState<SavedJob<T>[]>([])

  useEffect(() => {
    setJobs(read<T>())
  }, [])

  const persist = useCallback((next: SavedJob<T>[]): boolean => {
    setJobs(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
      return true
    } catch {
      return false
    }
  }, [])

  const save = useCallback(
    (
      name: string,
      data: T,
      jobId: string | null,
    ): { ok: boolean; id?: string; full?: boolean } => {
      const current = read<T>()
      const existing = jobId ? current.find((j) => j.id === jobId) : undefined

      if (existing) {
        const next = current.map((j) =>
          j.id === existing.id ? { ...j, name, saved: Date.now(), data } : j,
        )
        return { ok: persist(next), id: existing.id }
      }

      if (current.length >= MAX_JOBS) return { ok: false, full: true }

      const id = `j${Date.now().toString(36)}`
      return { ok: persist([...current, { id, name, saved: Date.now(), data }]), id }
    },
    [persist],
  )

  const remove = useCallback(
    (id: string) => persist(read<T>().filter((j) => j.id !== id)),
    [persist],
  )

  return { jobs, save, remove }
}

import { useSearchParams } from 'react-router-dom'

/** List state (page, page size, search, status) kept in the URL so views can be shared and reloaded. */
export function useListParams(defaultPageSize = 20) {
  const [params, setParams] = useSearchParams()
  const page = Math.max(1, Number(params.get('page')) || 1)
  const pageSize = Number(params.get('pageSize')) || defaultPageSize
  const q = params.get('q') ?? ''
  const status = params.get('status') ?? ''
  const update = (changes: Record<string, string | undefined>) => {
    setParams((current) => {
      const next = new URLSearchParams(current)
      for (const [key, value] of Object.entries(changes)) {
        if (value === undefined || value === '') next.delete(key)
        else next.set(key, value)
      }
      return next
    }, { replace: true })
  }
  return { page, pageSize, q, status, update }
}

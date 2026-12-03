import { cmsValue } from '@/lib/cms'
import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api'
import { accountKey, accountRequest, useAccount, type Customer, type CustomerSession } from './useAccount'

export function useToolSubmission<T>(tool: 'solar' | 'wind' | 'battery' | 'panel', inputs: object) {
  const account = useAccount()
  const client = useQueryClient()
  const pending = useRef(false)
  const retry = useRef<{ key: string; id: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState('')
  const [saved, setSaved] = useState<{ key: string; userId: string; results: T } | null>(null)
  const key = JSON.stringify(inputs)
  async function submit() {
    if (pending.current || !account.data) return
    pending.current = true
    setBusy(true)
    setError('')
    if (retry.current?.key !== key) retry.current = { key, id: crypto.randomUUID() }
    try {
      const data = await accountRequest<{ user: Customer; results: T }>('/submit', {
        id: retry.current.id, tool, inputs,
      }, account.data.csrfToken)
      if (client.getQueryData<CustomerSession | null>(accountKey)?.user.id !== data.user.id) return
      client.setQueryData<CustomerSession>(accountKey, { ...account.data, user: data.user })
      setSaved({ key, userId: data.user.id, results: data.results })
      setRetryKey('')
      retry.current = null
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : cmsValue("site.messages", "submissionError", "Submission failed. Please retry."))
      setRetryKey(!(failure instanceof ApiError) || failure.status >= 500 ? key : '')
      if (failure instanceof ApiError && [401, 402, 403].includes(failure.status)) void account.refetch()
      if (failure instanceof ApiError && failure.status === 409) retry.current = null
    } finally { pending.current = false; setBusy(false) }
  }
  return { submit, busy, error, canRetry: retryKey === key, result: saved?.key === key && saved.userId === account.data?.user.id ? saved.results : null }
}

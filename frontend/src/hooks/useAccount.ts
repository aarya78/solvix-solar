import { cmsValue, publicMessage } from '@/lib/cms'
import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiBase, ApiError } from '@/lib/api'

// `premium` is sent only once an account holds a paid subscription, so it is
// optional here and absent means "not premium".
export type Customer = { id: string; email: string; displayName: string; mobile: string | null; credits: number; trialEndsAt: string | null; createdAt: string; premium?: boolean }
export type CustomerSession = { user: Customer; csrfToken: string; expiresAt: string }
export const accountKey = ['customer-session'] as const
export const accountBase = `${apiBase}/api/account`

export async function accountRequest<T>(path: string, body?: unknown, csrfToken?: string): Promise<T> {
  const response = await fetch(`${accountBase}${path}`, {
    credentials: 'include',
    ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }),
    headers: { 'Content-Type': 'application/json', ...(csrfToken ? { 'X-CSRF-Token': csrfToken } : {}) },
  })
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new ApiError(publicMessage(data.error ?? cmsValue("site.messages", "accountError", "Account service is unavailable. Please retry.")), response.status)
  }
  return response.status === 204 ? undefined as T : response.json()
}

export function useAccount() {
  const client = useQueryClient()
  const query = useQuery({
    queryKey: accountKey,
    queryFn: async () => {
      try { return await accountRequest<CustomerSession>('/session') }
      catch (error) { if (error instanceof ApiError && error.status === 401) return null; throw error }
    },
    staleTime: 0, retry: false, refetchOnWindowFocus: true, refetchInterval: 60000,
  })
  const expiresAt = query.data?.expiresAt
  useEffect(() => {
    if (!expiresAt) return
    const timeout = window.setTimeout(() => {
      if (client.getQueryData<CustomerSession | null>(accountKey)?.expiresAt === expiresAt) {
        void client.cancelQueries({ queryKey: accountKey }).then(() => {
          if (client.getQueryData<CustomerSession | null>(accountKey)?.expiresAt === expiresAt) client.setQueryData(accountKey, null)
        })
      }
    }, Math.max(0, Date.parse(expiresAt) - Date.now()))
    return () => window.clearTimeout(timeout)
  }, [client, expiresAt])
  return query
}

export function useLogout() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const session = client.getQueryData<CustomerSession | null>(accountKey)
      if (session) {
        try { await accountRequest('/logout', {}, session.csrfToken) }
        catch (error) { if (!(error instanceof ApiError && error.status === 401)) throw error }
      }
    },
    onSuccess: async () => {
      await client.cancelQueries({ queryKey: accountKey })
      client.setQueryData(accountKey, null)
    },
  })
}

export function trialEnded(user: Customer) {
  return user.credits < 5 || !!(user.trialEndsAt && new Date(user.trialEndsAt) <= new Date())
}

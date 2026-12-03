import { apiBase, ApiError } from './api'

export type AdminUser = { id: string; email: string; displayName: string | null; role: string }
export type AdminSession = { user: AdminUser; csrfToken: string }
export type RequestKind = 'service' | 'investor' | 'enquiry'
export type RequestStatus = 'new' | 'contacted' | 'scheduled' | 'closed' | 'spam'
export type AdminRequest = {
  id: string
  kind: RequestKind
  ref: string
  name: string
  phone: string
  subject: string
  urgency: string | null
  status: RequestStatus
  createdAt: string
  data: Record<string, unknown>
}
export type RequestList = { items: AdminRequest[]; total: number; page: number; pageSize: number }
export type Overview = {
  totals: {
    total: number
    new: number
    active: number
    closed: number
    today: number
    urgent: number
  }
  byKind: { kind: RequestKind; total: number; new: number }[]
  daily: { date: string; count: number }[]
  recent: AdminRequest[]
  activity: {
    id: string
    actor: string
    action: string
    entity: string
    data: Record<string, unknown>
    createdAt: string
  }[]
}
export type ContentBlock = {
  id: string
  key: string
  value: unknown
  published: boolean
  publishedValue?: unknown
  publishedAt?: string | null
  deletedAt?: string | null
  updatedBy: string | null
  updatedAt: string
}
export type Revision = {
  id: string
  key: string
  value: unknown
  updatedBy: string | null
  createdAt: string
}
export type MediaItem = {
  id:string; name:string; alt:string; url:string; thumbnail:string; mime:string;
  width:number; height:number; bytes:number; digest:string; bundled?:boolean; references:string[]
}

let csrfToken = ''

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`${apiBase}/api/admin${path}`, {
    method,
    credentials: 'include',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(method !== 'GET' ? { 'X-CSRF-Token': csrfToken } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })
  if (!response.ok) {
    if (response.status === 401 && !['/login', '/session'].includes(path))
      window.dispatchEvent(new Event('svx:admin-expired'))
    const data = (await response.json().catch(() => ({}))) as { error?: string }
    throw new ApiError(data.error ?? `Request failed (${response.status})`, response.status)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const adminApi = {
  async session() {
    const session = await request<AdminSession>('/session')
    csrfToken = session.csrfToken
    return session
  },
  async login(email: string, password: string) {
    const session = await request<AdminSession>('/login', 'POST', { email, password })
    csrfToken = session.csrfToken
    return session
  },
  async logout() {
    await request('/logout', 'POST', {})
    csrfToken = ''
  },
  clearSession() {
    csrfToken = ''
  },
  overview: () => request<Overview>('/overview'),
  requests: (query: string) => request<RequestList>(`/requests?${query}`),
  updateStatus: (item: AdminRequest, status: RequestStatus) =>
    request(`/requests/${item.kind}/${item.id}`, 'PATCH', { status, expectedStatus: item.status }),
  content: () => request<{ items: ContentBlock[] }>('/content'),
  saveContent: (
    key: string,
    value: unknown,
    published: boolean,
    expectedUpdatedAt: string | null,
  ) =>
    request(`/content/${encodeURIComponent(key)}`, 'PUT', { value, published, expectedUpdatedAt }),
  revisions: (key: string) =>
    request<{ items: Revision[] }>(`/content/${encodeURIComponent(key)}/revisions`),
  contentAction: (block: Pick<ContentBlock,'key'|'updatedAt'>, action:'publish'|'unpublish'|'restore', revisionId?:string) =>
    request(`/content/${encodeURIComponent(block.key)}/${action}`, 'POST', { expectedUpdatedAt:block.updatedAt, ...(revisionId?{revisionId}:{}) }),
  deleteContent: (block: Pick<ContentBlock,'key'|'updatedAt'>) => request(`/content/${encodeURIComponent(block.key)}`, 'DELETE', { expectedUpdatedAt:block.updatedAt, confirm:true }),
  media: () => request<{items:MediaItem[]}>('/media'),
  uploadMedia: (data:{name:string;alt:string;mime:string;data:string;expectedDigest?:string}, id?:string) => request(`/media${id?`/${id}`:''}`, id?'PUT':'POST', data),
  deleteMedia: (item:MediaItem,allowInUse=false) => request(`/media/${item.id}`,'DELETE',{confirm:true,expectedDigest:item.digest,allowInUse}),
  resources: (kind: string) => request<{ items: Record<string, unknown>[] }>(`/resources/${kind}`),
  createUser: (data: { displayName: string; email: string; password: string }) =>
    request<{ user: AdminUser }>('/users', 'POST', data),
  saveResource: (
    kind: 'news' | 'calculator' | 'panels',
    data: Record<string, unknown>,
    record?: Record<string, unknown>,
  ) =>
    request<{ ok: true }>(
      `/resources/${kind}${record ? `/${record.id}` : ''}`,
      record ? 'PATCH' : 'POST',
      {
        ...data,
        ...(record ? { expectedVersion: record.version } : {}),
      },
    ),
}

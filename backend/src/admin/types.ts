export type AdminUser = { id: string; email: string; displayName: string | null; role: string }
export type LoginUser = AdminUser & { passwordHash: string }
export type AdminSession = { user: AdminUser; csrfToken: string }
export type RequestKind = 'service' | 'investor' | 'enquiry'
export type RequestStatus = 'new' | 'contacted' | 'scheduled' | 'closed' | 'spam'
export type RequestFilters = {
  page: number
  pageSize: number
  search: string
  kind?: RequestKind
  status?: RequestStatus
  view?: 'active' | 'today' | 'urgent'
}

export interface AdminStore {
  media: import('../cms/media.js').MediaStore
  createUser(
    data: { email: string; displayName: string; passwordHash: string },
    actor: string,
  ): Promise<AdminUser | undefined>
  findUser(email: string): Promise<LoginUser | undefined>
  createSession(
    userId: string,
    tokenHash: string,
    csrfToken: string,
    expiresAt: Date,
  ): Promise<void>
  getSession(tokenHash: string): Promise<AdminSession | undefined>
  deleteSession(tokenHash: string): Promise<void>
  overview(): Promise<unknown>
  requests(filters: RequestFilters): Promise<unknown>
  updateStatus(
    kind: RequestKind,
    id: string,
    status: RequestStatus,
    expectedStatus: RequestStatus,
    actor: string,
  ): Promise<boolean>
  content(): Promise<unknown>
  saveContent(
    key: string,
    value: unknown,
    published: boolean,
    expectedUpdatedAt: string | null,
    actor: string,
  ): Promise<boolean>
  revisions(key: string): Promise<unknown>
  publishedContent(): Promise<{ key: string; value: unknown }[]>
  publishedNews(topic:string): Promise<{title:string;link:string;date:string;source:string}[]>
  contentAction(key: string, action: 'publish' | 'unpublish' | 'delete' | 'restore', expectedUpdatedAt: string, actor: string, revisionId?: string): Promise<boolean>
  resources(kind: 'news' | 'calculator' | 'panels' | 'team'): Promise<unknown>
  saveNews(
    id: string | null,
    data: NewsInput,
    expectedVersion: string | null,
    actor: string,
  ): Promise<ResourceSaveResult>
  saveCalculator(
    id: string | null,
    data: CalculatorInput,
    expectedVersion: string | null,
    actor: string,
  ): Promise<ResourceSaveResult>
  publishedPanels(): Promise<PublicPanelJob[]>
  savePanel(
    id: string | null,
    data: PanelJobInput,
    expectedVersion: string | null,
    actor: string,
  ): Promise<ResourceSaveResult>
}
import type { CalculatorInput, NewsInput, ResourceSaveResult } from './resource-validation.js'
import type { PanelJobInput, PublicPanelJob } from '../panels/validation.js'

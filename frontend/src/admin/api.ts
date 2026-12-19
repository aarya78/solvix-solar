import { apiBase } from "@/lib/api";

export type Role = "admin" | "editor";
export type Status =
  | "new"
  | "contacted"
  | "scheduled"
  | "closed"
  | "skipped"
  | "spam";
export type SubmissionKind = "service" | "investor" | "enquiry";
export type Row = Record<string, unknown>;
export type Page<T = Row> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
export type Query = {
  page?: number;
  pageSize?: number;
  q?: string;
  status?: string;
  from?: string;
  to?: string;
  sort?: string;
  dir?: string;
  assignee?: string;
  source?: string;
  category?: string;
};
export type AdminArticle = {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  sourceUrl: string | null;
  published: boolean;
  publishedAt: string | null;
  updatedAt: string;
  updatedBy: string | null;
  slug: string | null;
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  primaryKeyword: string | null;
  secondaryKeywords: string[];
  tags: string[];
  faqs: { question: string; answer: string }[];
  sources: { title: string; url: string; verifiedOn?: string }[];
  imageAlt: string | null;
  cta: { label: string; href: string } | null;
  contentKind: "education" | "company-news";
};
export type ArticleInput = {
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  sourceUrl?: string;
  published: boolean;
  slug?: string;
  body?: string;
  seoTitle?: string;
  seoDescription?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  tags?: string[];
  faqs?: { question: string; answer: string }[];
  sources?: { title: string; url: string; verifiedOn?: string }[];
  imageAlt?: string;
  cta?: { label: string; href: string } | null;
  contentKind?: "education" | "company-news";
};
export type VisitorRow = {
  visitorId: string;
  known: boolean;
  email: string | null;
  firstSeen: string;
  lastSeen: string;
  visits: number;
  pages: number;
  source: string;
};
export type TimelineEvent =
  | { type: "view"; at: string; path: string; source: string; device: string }
  | { type: "signup" | "signin"; at: string; email: string | null }
  | { type: "submission"; at: string; kind: string; ref: string };
export type Timeline = {
  events: TimelineEvent[];
  total: number;
  page: number;
  pageSize: number;
};
export type VisitorDetail = Timeline & {
  visitorId: string;
  known: boolean;
  email: string | null;
  firstSeen: string | null;
  lastSeen: string | null;
  visits: number;
  pages: number;
  source: string | null;
};
export type LeadRow = Row & {
  id: string;
  ref: string;
  status: Status;
  createdAt: string;
  name: string;
  phone: string;
  email: string | null;
  assigneeId: string | null;
  assigneeEmail: string | null;
  internalNotes: string | null;
  scheduledAt: string | null;
  closedAt: string | null;
};
export type MonthlyReport = {
  month: string;
  totals: Record<"contacted" | "scheduled" | "skipped" | "closed", number>;
  byKind: Record<
    string,
    Record<"contacted" | "scheduled" | "skipped" | "closed", number>
  >;
};
export type LeadGroup = {
  key: string;
  email: string | null;
  total: number;
  lastAt: string;
  rows: LeadRow[];
};
export type LeadMatch = {
  kind: SubmissionKind;
  id: string;
  ref: string;
  status: Status;
  createdAt: string;
  name: string;
};
export type LeadDetail = {
  row: LeadRow;
  sameEmail: LeadMatch[];
  phoneSuggestions: LeadMatch[];
};
export type CustomerRow = {
  id: string;
  credits: number;
  trialEndsAt: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  calculations: number;
  status: "active" | "disabled";
  displayName?: string;
  email?: string;
  mobile?: string | null;
};
export type CustomerDetail = {
  profile: CustomerRow & {
    displayName: string;
    email: string;
    mobile: string | null;
  };
  calculations: { id: string; tool: string; cost: number; createdAt: string }[];
  requests: {
    kind: "service" | "investor" | "enquiry";
    ref: string;
    status: Status;
    createdAt: string;
  }[];
  panelDesigns: unknown[];
};
export type AdminUser = {
  id: string;
  email: string;
  displayName: string | null;
  role: Role;
  active?: boolean;
};
export type Session = { user: AdminUser; csrfToken: string; expiresAt: string };

export class AdminApiError extends Error {
  readonly status: number;
  readonly fields: { field: string; message: string }[];

  constructor(
    message: string,
    status: number,
    fields: { field: string; message: string }[] = [],
  ) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.fields = fields;
  }
}

let csrfToken = "";
export function setCsrfToken(token: string) {
  csrfToken = token;
}

function search(params: Query | Record<string, string | number | undefined>) {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== "",
  );
  return entries.length
    ? `?${new URLSearchParams(entries.map(([key, value]) => [key, String(value)])).toString()}`
    : "";
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const method = options.method ?? "GET";
  const isWrite = method !== "GET";
  const res = await fetch(`${apiBase}/api/admin${path}`, {
    method,
    credentials: "same-origin",
    headers: {
      ...(options.body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
      ...(isWrite ? { "X-CSRF-Token": csrfToken } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let fields: { field: string; message: string }[] = [];
    try {
      const body = (await res.json()) as {
        error?: string;
        fields?: { field: string; message: string }[];
      };
      if (body.error) message = body.error;
      fields = body.fields ?? [];
    } catch {
      // No JSON body; keep the status-based message.
    }
    throw new AdminApiError(message, res.status, fields);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<Session>("/login", { method: "POST", body: { email, password } }),
  session: () => request<Session>("/session"),
  logout: () => request<void>("/logout", { method: "POST" }),
  summary: () =>
    request<{ submissions: Record<SubmissionKind, Record<string, number>> }>(
      "/summary",
    ),
  submissions: (kind: SubmissionKind, query: Query) =>
    request<Page>(`/submissions/${kind}${search(query)}`),
  setSubmissionStatus: (kind: SubmissionKind, id: string, status: Status) =>
    request<{ id: string; status: Status }>(`/submissions/${kind}/${id}`, {
      method: "PATCH",
      body: { status },
    }),
  leads: (kind: SubmissionKind, query: Query) =>
    request<Page<LeadGroup>>(`/leads/${kind}${search(query)}`),
  lead: (kind: SubmissionKind, id: string) =>
    request<LeadDetail>(`/leads/${kind}/${id}`),
  articles: (query: Query) =>
    request<Page<AdminArticle>>(`/articles${search(query)}`),
  createArticle: (input: ArticleInput) =>
    request<AdminArticle>("/articles", { method: "POST", body: input }),
  updateArticle: (id: string, input: Partial<ArticleInput>) =>
    request<AdminArticle>(`/articles/${id}`, { method: "PATCH", body: input }),
  report: (month: string) =>
    request<MonthlyReport>(`/reports/monthly${search({ month })}`),
  reportHref: (month: string) =>
    `${apiBase}/api/admin/reports/monthly/export${search({ month })}`,
  updateLead: (
    kind: SubmissionKind,
    id: string,
    input: {
      status?: Status;
      assigneeId?: string | null;
      internalNotes?: string | null;
      scheduledAt?: string | null;
    },
  ) =>
    request<{ id: string; status: Status; assigneeId: string | null }>(
      `/leads/${kind}/${id}`,
      { method: "PATCH", body: input },
    ),
  leadExportHref: (kind: SubmissionKind, query: Query) =>
    `${apiBase}/api/admin/leads/${kind}/export${search(query)}`,
  visitors: (query: Query) =>
    request<Page<VisitorRow>>(`/visitors${search(query)}`),
  visitor: (id: string, page: number, pageSize: number) =>
    request<VisitorDetail>(`/visitors/${id}${search({ page, pageSize })}`),
  customerVisits: (id: string, page: number, pageSize: number) =>
    request<Timeline & { visitorIds: number }>(
      `/customers/${id}/visits${search({ page, pageSize })}`,
    ),
  customers: (query: Query) =>
    request<Page<CustomerRow>>(`/customers${search(query)}`),
  customer: (id: string) => request<CustomerDetail>(`/customers/${id}`),
  setCustomerStatus: (id: string, status: "active" | "disabled") =>
    request<CustomerDetail["profile"]>(`/customers/${id}`, {
      method: "PATCH",
      body: { status },
    }),
  updateCustomer: (
    id: string,
    input: { credits?: number; trialEndsAt?: string | null },
  ) =>
    request<{ id: string; credits: number; trialEndsAt: string | null }>(
      `/customers/${id}`,
      { method: "PATCH", body: input },
    ),
  users: (query: Query) =>
    request<
      Page<AdminUser & { lastLoginAt: string | null; createdAt: string }>
    >(`/users${search(query)}`),
  createUser: (input: {
    email: string;
    displayName: string;
    role: Role;
    password: string;
  }) => request<AdminUser>("/users", { method: "POST", body: input }),
  updateUser: (
    id: string,
    input: {
      displayName?: string;
      role?: Role;
      active?: boolean;
      password?: string;
    },
  ) => request<AdminUser>(`/users/${id}`, { method: "PATCH", body: input }),
  cmsBlocks: (query: Query) =>
    request<
      Page<{
        key: string;
        published: boolean;
        publishedAt: string | null;
        updatedAt: string | null;
        updatedBy: string | null;
      }>
    >(`/cms-blocks${search(query)}`),
  cmsBlock: (key: string) =>
    request<{
      key: string;
      draft: unknown;
      published: unknown;
      publishedAt: string | null;
      updatedAt: string | null;
      updatedBy: string | null;
    }>(`/cms-blocks/${key}`),
  saveCmsBlock: (key: string, value: unknown, publish: boolean) =>
    request<{ key: string; published: boolean }>(`/cms-blocks/${key}`, {
      method: "PUT",
      body: { value, publish },
    }),
  audit: (query: Query) =>
    request<
      Page<{
        id: string;
        actor: string;
        action: string;
        entity: string;
        data: Row;
        createdAt: string;
      }>
    >(`/audit${search(query)}`),
  exportHref: (name: string, query: Query) =>
    `${apiBase}/api/admin/exports/${name}.csv${search(query)}`,
};

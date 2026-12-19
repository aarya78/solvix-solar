import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/* ===========================================================================
   1. FORM SUBMISSIONS
   The original site only opened WhatsApp with a prefilled message. We now
   persist every submission first, then still hand the user off to WhatsApp.
   =========================================================================== */

export const serviceKind = pgEnum("service_kind", [
  "solar",
  "electrical",
  "electronics",
  "bess",
  "wind",
]);

export const requestStatus = pgEnum("request_status", [
  "new",
  "contacted",
  "scheduled",
  "closed",
  "spam",
  "skipped",
]);

/** "Request a Service" form (#service-request). */
export const serviceRequests = pgTable(
  "service_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Human-facing reference shown to the user, e.g. SVX-7F3K2. */
    ref: varchar("ref", { length: 24 }).notNull().unique(),
    service: serviceKind("service").notNull(),
    /** Per-service conditional answers (#svcFields is rebuilt per service). */
    details: jsonb("details")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    name: varchar("name", { length: 160 }).notNull(),
    phone: varchar("phone", { length: 32 }).notNull(),
    address: text("address"),
    preferredDate: varchar("preferred_date", { length: 32 }),
    urgency: varchar("urgency", { length: 64 }),
    customerType: varchar("customer_type", { length: 64 }),
    message: text("message"),
    status: requestStatus("status").notNull().default("new"),
    sourceUrl: text("source_url"),
    userAgent: text("user_agent"),
    email: varchar("email", { length: 200 }),
    emailNormalized: varchar("email_normalized", { length: 200 }),
    assigneeId: uuid("assignee_id").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    internalNotes: text("internal_notes"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("service_requests_created_idx").on(t.createdAt),
    index("service_requests_status_idx").on(t.status),
    index("service_requests_email_idx").on(t.emailNormalized),
  ],
);

/** Application form on the Careers page (#roles). The resume file lives in the Supabase `resumes` bucket. */
export const jobApplications = pgTable(
  "job_applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ref: varchar("ref", { length: 24 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    phone: varchar("phone", { length: 32 }).notNull(),
    address: text("address").notNull(),
    resumeName: varchar("resume_name", { length: 200 }).notNull(),
    resumeType: varchar("resume_type", { length: 8 }).notNull(),
    resumePath: varchar("resume_path", { length: 300 }).notNull(),
    sourceUrl: text("source_url"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("job_applications_created_idx").on(t.createdAt)],
);

/** "Request a meeting" form in the Investors & Partners section (#investors). */
export const investorRequests = pgTable(
  "investor_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ref: varchar("ref", { length: 24 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    organisation: varchar("organisation", { length: 200 }),
    phone: varchar("phone", { length: 32 }).notNull(),
    email: varchar("email", { length: 200 }),
    /** Investor / strategic partner / dealer / government / supplier / … */
    partyType: varchar("party_type", { length: 80 }),
    areaOfInterest: varchar("area_of_interest", { length: 120 }),
    ticketSize: varchar("ticket_size", { length: 80 }),
    meetingMode: varchar("meeting_mode", { length: 80 }),
    preferredDate: varchar("preferred_date", { length: 32 }),
    preferredTime: varchar("preferred_time", { length: 64 }),
    emailNormalized: varchar("email_normalized", { length: 200 }),
    assigneeId: uuid("assignee_id").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    internalNotes: text("internal_notes"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    message: text("message"),
    status: requestStatus("status").notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("investor_requests_created_idx").on(t.createdAt),
    index("investor_requests_email_idx").on(t.emailNormalized),
  ],
);

/** Short "Contact Us" form (#contact). */
export const contactEnquiries = pgTable(
  "contact_enquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ref: varchar("ref", { length: 24 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    phone: varchar("phone", { length: 32 }).notNull(),
    interest: varchar("interest", { length: 160 }),
    email: varchar("email", { length: 200 }),
    emailNormalized: varchar("email_normalized", { length: 200 }),
    assigneeId: uuid("assignee_id").references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    internalNotes: text("internal_notes"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    message: text("message"),
    status: requestStatus("status").notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("contact_enquiries_created_idx").on(t.createdAt),
    index("contact_enquiries_email_idx").on(t.emailNormalized),
  ],
);

/* ===========================================================================
   2. CMS CONTENT
   Replaces svx-cms.js / admin/defaults.js. Each row is one editable block,
   addressed by the same dotted key the old admin panel used.
   =========================================================================== */

export const cmsBlocks = pgTable(
  "cms_blocks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** e.g. "hero.slides", "businesses.verticals", "contact.phonePrimary". */
    key: varchar("key", { length: 160 }).notNull(),
    value: jsonb("value").$type<unknown>().notNull(),
    /** Published rows are served to the site; drafts only to the admin panel. */
    published: boolean("published").notNull().default(true),
    publishedValue: jsonb("published_value").$type<unknown>(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    updatedBy: varchar("updated_by", { length: 200 }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("cms_blocks_key_idx").on(t.key)],
);

/** Append-only history so an admin edit can always be rolled back. */
export const cmsRevisions = pgTable(
  "cms_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: varchar("key", { length: 160 }).notNull(),
    value: jsonb("value").$type<unknown>().notNull(),
    updatedBy: varchar("updated_by", { length: 200 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("cms_revisions_key_idx").on(t.key, t.createdAt)],
);

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });
// shortcut: blobs use existing Postgres storage; move to object storage when image volume burdens backups.
export const cmsMedia = pgTable(
  "cms_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 200 }).notNull(),
    alt: varchar("alt", { length: 500 }).notNull().default(""),
    mime: varchar("mime", { length: 80 }).notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    bytes: integer("bytes").notNull(),
    original: bytea("original").notNull(),
    image: bytea("image").notNull(),
    thumbnail: bytea("thumbnail").notNull(),
    digest: varchar("digest", { length: 64 }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    updatedBy: varchar("updated_by", { length: 200 }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("cms_media_name_idx").on(t.name)],
);

/** Admin panel login. Passwords are stored as scrypt/argon hashes, never plain. */
export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: varchar("display_name", { length: 160 }),
  role: varchar("role", { length: 32 }).notNull().default("editor"),
  active: boolean("active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** Only a hash of the opaque cookie is retained, never the session secret. */
export const adminSessions = pgTable(
  "admin_sessions",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    csrfToken: varchar("csrf_token", { length: 64 }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("admin_sessions_expiry_idx").on(t.expiresAt)],
);

export const adminAuditEvents = pgTable(
  "admin_audit_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actor: varchar("actor", { length: 200 }).notNull(),
    action: varchar("action", { length: 80 }).notNull(),
    entity: varchar("entity", { length: 200 }).notNull(),
    data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("admin_audit_created_idx").on(t.createdAt)],
);

/* ===========================================================================
   3. CALCULATOR RUNS & PANEL DESIGNER JOBS
   Previously localStorage only, so a user lost their work on another device.
   =========================================================================== */

export const calculatorKind = pgEnum("calculator_kind", [
  "solar",
  "wind",
  "battery",
]);

export const calculatorRuns = pgTable(
  "calculator_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: calculatorKind("kind").notNull(),
    /** Raw slider/segment inputs, so a run can be replayed exactly. */
    inputs: jsonb("inputs").$type<Record<string, unknown>>().notNull(),
    /** Computed outputs, kept so we can audit changes to the formulas. */
    results: jsonb("results").$type<Record<string, unknown>>().notNull(),
    /** Anonymous browser id; set only once a user saves or shares a run. */
    sessionId: varchar("session_id", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("calculator_runs_kind_idx").on(t.kind, t.createdAt)],
);

export const panelJobs = pgTable(
  "panel_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Short shareable id used in the URL, e.g. /panel-designer/j/8KD2QX. */
    publicId: varchar("public_id", { length: 16 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    /** Whole designer state: enclosure, feeders, busbar, costing, language. */
    data: jsonb("data").$type<Record<string, unknown>>().notNull(),
    /** Only explicitly published templates may be read by website visitors. */
    published: boolean("published").notNull().default(false),
    sessionId: varchar("session_id", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("panel_jobs_session_idx").on(t.sessionId, t.updatedAt)],
);

/* ===========================================================================
   4. NEWS / RECENT UPDATES CACHE
   Fetched server-side on a schedule instead of from the visitor's browser.
   =========================================================================== */

export const newsItems = pgTable(
  "news_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Tab the headline belongs to: solar, storage, wind, policy, … */
    topic: varchar("topic", { length: 48 }).notNull(),
    title: text("title").notNull(),
    url: text("url").notNull(),
    source: varchar("source", { length: 120 }),
    summary: text("summary"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    fetchedAt: timestamp("fetched_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Lets us retire stale headlines without deleting history. */
    active: boolean("active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    uniqueIndex("news_items_url_idx").on(t.url),
    index("news_items_topic_idx").on(t.topic, t.publishedAt),
  ],
);

/* ===========================================================================
   5. VISITOR TRACKING (consent-gated, first-party)
   Written only after a visitor accepts tracking. Rejecting or withdrawing
   consent stops all writes. Retention is enforced by the cleanup job.
   =========================================================================== */

export const trackingConsents = pgTable(
  "tracking_consents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    visitorId: uuid("visitor_id"),
    decision: varchar("decision", { length: 16 }).notNull(),
    policyVersion: varchar("policy_version", { length: 32 }).notNull(),
    decidedAt: timestamp("decided_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("tracking_consents_decided_idx").on(t.decidedAt)],
);

export const pageViews = pgTable(
  "page_views",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    visitorId: uuid("visitor_id").notNull(),
    path: varchar("path", { length: 200 }).notNull(),
    referrerHost: varchar("referrer_host", { length: 253 }),
    utmSource: varchar("utm_source", { length: 100 }),
    utmMedium: varchar("utm_medium", { length: 100 }),
    utmCampaign: varchar("utm_campaign", { length: 100 }),
    utmTerm: varchar("utm_term", { length: 100 }),
    utmContent: varchar("utm_content", { length: 100 }),
    deviceType: varchar("device_type", { length: 16 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("page_views_created_idx").on(t.createdAt),
    index("page_views_visitor_idx").on(t.visitorId),
  ],
);

/** Links a visitor ID to an account or form submission. Emails from forms are stored as unverified. */
export const visitorLinks = pgTable(
  "visitor_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    visitorId: uuid("visitor_id").notNull(),
    subjectKind: varchar("subject_kind", { length: 24 }).notNull(),
    subjectRef: varchar("subject_ref", { length: 64 }).notNull(),
    emailNormalized: varchar("email_normalized", { length: 254 }),
    emailStatus: varchar("email_status", { length: 16 })
      .notNull()
      .default("unverified"),
    linkedAt: timestamp("linked_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("visitor_links_visitor_idx").on(t.visitorId),
    index("visitor_links_linked_idx").on(t.linkedAt),
  ],
);

/* ===========================================================================
   6. RECENT UPDATES (articles written by staff, shown on the home page and /news)
   =========================================================================== */

export const newsArticles = pgTable(
  "news_articles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 200 }).notNull(),
    description: varchar("description", { length: 500 }).notNull(),
    category: varchar("category", { length: 24 }).notNull(),
    imageUrl: varchar("image_url", { length: 500 }).notNull(),
    sourceUrl: varchar("source_url", { length: 500 }),
    published: boolean("published").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    updatedBy: varchar("updated_by", { length: 200 }),
    /* Full articles (added in 0013). All optional so legacy card rows stay valid. */
    slug: varchar("slug", { length: 100 }),
    body: text("body"),
    seoTitle: varchar("seo_title", { length: 70 }),
    seoDescription: varchar("seo_description", { length: 170 }),
    primaryKeyword: varchar("primary_keyword", { length: 100 }),
    secondaryKeywords: jsonb("secondary_keywords").$type<string[]>().notNull().default([]),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    faqs: jsonb("faqs").$type<{ question: string; answer: string }[]>().notNull().default([]),
    sources: jsonb("sources").$type<{ title: string; url: string; verifiedOn?: string }[]>().notNull().default([]),
    imageAlt: varchar("image_alt", { length: 200 }),
    cta: jsonb("cta").$type<{ label: string; href: string } | null>(),
    contentKind: varchar("content_kind", { length: 24 }).notNull().default("education"),
  },
  (t) => [
    index("news_articles_category_idx").on(t.category, t.publishedAt),
    uniqueIndex("news_articles_slug_idx").on(t.slug),
  ],
);

export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type NewServiceRequest = typeof serviceRequests.$inferInsert;
export type InvestorRequest = typeof investorRequests.$inferSelect;
export type NewInvestorRequest = typeof investorRequests.$inferInsert;
export type ContactEnquiry = typeof contactEnquiries.$inferSelect;
export type NewContactEnquiry = typeof contactEnquiries.$inferInsert;
export type CmsBlock = typeof cmsBlocks.$inferSelect;
export type CalculatorRun = typeof calculatorRuns.$inferSelect;
export type PanelJob = typeof panelJobs.$inferSelect;
export type NewsItem = typeof newsItems.$inferSelect;

export const customerAccounts = pgTable("customer_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  displayName: varchar("display_name", { length: 160 }).notNull(),
  // Nullable only for accounts created before password registration was introduced.
  mobile: varchar("mobile", { length: 16 }),
  passwordHash: text("password_hash"),
  credits: integer("credits").notNull().default(20),
  trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  /** Set by an admin to block sign-in and end sessions. Accounts are never deleted. */
  disabledAt: timestamp("disabled_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const customerSessions = pgTable(
  "customer_sessions",
  {
    tokenHash: varchar("token_hash", { length: 64 }).primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => customerAccounts.id, { onDelete: "cascade" }),
    csrfToken: varchar("csrf_token", { length: 64 }).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("customer_sessions_expiry_idx").on(t.expiresAt)],
);

export const creditSubmissions = pgTable(
  "credit_submissions",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => customerAccounts.id),
    tool: varchar("tool", { length: 24 }).notNull(),
    inputs: jsonb("inputs").$type<Record<string, unknown>>().notNull(),
    results: jsonb("results").$type<Record<string, unknown>>().notNull(),
    cost: integer("cost").notNull().default(5),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("credit_submissions_user_idx").on(t.userId, t.createdAt)],
);

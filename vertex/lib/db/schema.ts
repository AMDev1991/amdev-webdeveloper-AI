import { boolean, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const leadSourceEnum = pgEnum("lead_source", ["web", "agent", "order", "portfolio", "referral"]);
export const orderStatusEnum = pgEnum("order_status", ["draft", "review", "accepted", "in_progress", "delivered", "cancelled"]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending_advance", "pending_verification", "verified", "failed", "refunded"]);
export const milestoneStatusEnum = pgEnum("milestone_status", ["pending", "in_progress", "testing", "approved", "released", "blocked"]);
export const projectStatusEnum = pgEnum("project_status", ["draft", "approved", "in_progress", "testing", "commissioning", "delivered", "maintenance", "paused", "cancelled"]);

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  locale: text("locale").notNull().default("es"),
  service: text("service"),
  message: text("message"),
  source: leadSourceEnum("source").notNull().default("web"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    leadId: integer("lead_id").references(() => leads.id),
    name: text("name").notNull(),
    email: text("email").notNull(),
    company: text("company"),
    locale: text("locale").notNull().default("es"),
    projectType: text("project_type").notNull(),
    service: text("service").notNull(),
    scope: text("scope").notNull(),
    stack: text("stack"),
    budgetModel: text("budget_model").notNull().default("unknown"),
    budget: text("budget"),
    timeline: text("timeline"),
    message: text("message"),
    status: orderStatusEnum("status").notNull().default("draft"),
    proprietaryTerms: text("proprietary_terms").notNull().default("VERTEX proprietary terms; client terms not accepted."),
    acceptedTerms: boolean("accepted_terms").notNull().default(false),
    acceptedPayment: boolean("accepted_payment").notNull().default(false),
    acceptedCommissioning: boolean("accepted_commissioning").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("orders_order_number_idx").on(table.orderNumber)]
);

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  provider: text("provider").notNull().default("manual_verification"),
  status: paymentStatusEnum("status").notNull().default("pending_advance"),
  amount: text("amount"),
  currency: text("currency"),
  externalId: text("external_id"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contractAcceptances = pgTable("contract_acceptances", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  acceptedTerms: boolean("accepted_terms").notNull(),
  acceptedPayment: boolean("accepted_payment").notNull(),
  acceptedCommissioning: boolean("accepted_commissioning").notNull(),
  termsVersion: text("terms_version").notNull().default("VERTEX-2026-01"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id),
  name: text("name").notNull(),
  status: projectStatusEnum("status").notNull().default("draft"),
  scope: text("scope").notNull(),
  acceptanceCriteria: jsonb("acceptance_criteria").$type<string[]>().notNull().default([]),
  exclusions: jsonb("exclusions").$type<string[]>().notNull().default([]),
  deadline: timestamp("deadline", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const milestones = pgTable("milestones", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  status: milestoneStatusEnum("status").notNull().default("pending"),
  dueAt: timestamp("due_at", { withTimezone: true }),
  paymentRequired: boolean("payment_required").notNull().default(false),
  testingRequired: boolean("testing_required").notNull().default(true),
  evidenceUrl: text("evidence_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const modules = pgTable("modules", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  requestedBy: text("requested_by"),
  status: text("status").notNull().default("requested"),
  scope: text("scope"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const featureFlags = pgTable(
  "feature_flags",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    moduleId: integer("module_id").references(() => modules.id),
    enabled: boolean("enabled").notNull().default(false),
    requiresTesting: boolean("requires_testing").notNull().default(true),
    testingEvidenceUrl: text("testing_evidence_url"),
    approvedBy: text("approved_by"),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("feature_flags_project_key_idx").on(table.projectId, table.key)]
);

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorType: text("actor_type").notNull(), // human | agent | system
  actorId: text("actor_id"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  before: jsonb("before"),
  after: jsonb("after"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

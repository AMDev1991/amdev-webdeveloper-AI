import { z } from "zod";

export const localeSchema = z.enum(["es", "en"]);

export const leadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  company: z.string().trim().max(200).optional().or(z.literal("")),
  locale: localeSchema.default("es"),
  service: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().max(4000).optional().or(z.literal("")),
});

export const budgetModelSchema = z.enum(["hourly", "fixed", "retainer", "unknown"]);

export const orderSchema = leadSchema.extend({
  projectType: z.string().trim().min(1).max(200),
  service: z.string().trim().min(1).max(200),
  scope: z.string().trim().min(20).max(8000),
  stack: z.string().trim().max(1000).optional().or(z.literal("")),
  budgetModel: budgetModelSchema.default("unknown"),
  budget: z.string().trim().max(200).optional().or(z.literal("")),
  timeline: z.string().trim().max(500).optional().or(z.literal("")),
  acceptedTerms: z.literal(true),
  acceptedPayment: z.literal(true),
  acceptedCommissioning: z.literal(true),
});

export const agentMessageSchema = z.object({
  message: z.string().trim().min(1).max(4000),
  locale: localeSchema.default("es"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "agent"]),
        content: z.string().max(4000),
      })
    )
    .max(20)
    .default([]),
});

export type LeadInput = z.infer<typeof leadSchema>;
export type OrderInput = z.infer<typeof orderSchema>;
export type AgentMessageInput = z.infer<typeof agentMessageSchema>;

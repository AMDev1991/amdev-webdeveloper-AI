import { describe, expect, it } from "vitest";
import { agentMessageSchema, orderSchema } from "@/lib/schemas";

describe("schemas", () => {
  it("requires proprietary terms, payment, and commissioning acceptance for orders", () => {
    const base = {
      name: "Alex",
      email: "alex@example.com",
      locale: "es" as const,
      projectType: "web app",
      service: "fullstack web",
      scope: "Build a scalable sales page with tests and commissioning.",
      budgetModel: "fixed" as const,
      acceptedTerms: true,
      acceptedPayment: true,
      acceptedCommissioning: true,
    };

    expect(orderSchema.safeParse(base).success).toBe(true);
    expect(orderSchema.safeParse({ ...base, acceptedTerms: false }).success).toBe(false);
    expect(orderSchema.safeParse({ ...base, acceptedPayment: false }).success).toBe(false);
    expect(orderSchema.safeParse({ ...base, acceptedCommissioning: false }).success).toBe(false);
  });

  it("rejects client-imposed terms in order payloads only by not reading unknown fields", () => {
    const parsed = orderSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      projectType: "web",
      service: "fullstack web",
      scope: "Build a scalable app with testing and commissioning.",
      acceptedTerms: true,
      acceptedPayment: true,
      acceptedCommissioning: true,
      clientTerms: "client tries to override",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect("clientTerms" in parsed.data).toBe(false);
    }
  });

  it("validates agent messages", () => {
    expect(agentMessageSchema.safeParse({ message: "hello", locale: "en" }).success).toBe(true);
    expect(agentMessageSchema.safeParse({ message: "", locale: "en" }).success).toBe(false);
  });
});

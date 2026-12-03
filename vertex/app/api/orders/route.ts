import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { getPaymentProvider } from "@/lib/payments";
import { orderSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = orderSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
    }

    if (!db) {
      return NextResponse.json({ error: "database_not_configured", message: "Set DATABASE_URL and run migrations." }, { status: 503 });
    }

    const data = parsed.data;
    const orderNumber = `VERTEX-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const ipAddress = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
    const userAgent = request.headers.get("user-agent") || null;

    const result = await db.transaction(async (tx) => {
      const [lead] = await tx
        .insert(schema.leads)
        .values({
          name: data.name,
          email: data.email,
          company: data.company || null,
          locale: data.locale,
          service: data.service,
          message: data.message || null,
          source: "order",
        })
        .returning();

      const [order] = await tx
        .insert(schema.orders)
        .values({
          orderNumber,
          leadId: lead.id,
          name: data.name,
          email: data.email,
          company: data.company || null,
          locale: data.locale,
          projectType: data.projectType,
          service: data.service,
          scope: data.scope,
          stack: data.stack || null,
          budgetModel: data.budgetModel,
          budget: data.budget || null,
          timeline: data.timeline || null,
          message: data.message || null,
          status: "draft",
          proprietaryTerms: "VERTEX proprietary terms; client terms not accepted.",
          acceptedTerms: data.acceptedTerms,
          acceptedPayment: data.acceptedPayment,
          acceptedCommissioning: data.acceptedCommissioning,
        })
        .returning();

      await tx.insert(schema.contractAcceptances).values({
        orderId: order.id,
        acceptedTerms: data.acceptedTerms,
        acceptedPayment: data.acceptedPayment,
        acceptedCommissioning: data.acceptedCommissioning,
        termsVersion: "VERTEX-2026-01",
        ipAddress,
        userAgent,
      });

      const [payment] = await tx
        .insert(schema.payments)
        .values({
          orderId: order.id,
          provider: process.env.PAYMENT_PROVIDER || "manual_verification",
          status: "pending_advance",
          amount: data.budget || null,
          currency: null,
          externalId: null,
        })
        .returning();

      await tx.insert(schema.auditLogs).values({
        actorType: "system",
        actorId: "api/orders",
        action: "order_draft_created",
        entityType: "order",
        entityId: String(order.id),
        after: { orderNumber, paymentStatus: payment.status, scopeLength: data.scope.length },
        ipAddress,
        userAgent,
      });

      return { order, payment };
    });

    const paymentProvider = getPaymentProvider();
    const checkout = paymentProvider
      ? await paymentProvider.createCheckout({
          orderNumber,
          amount: data.budget,
          customerEmail: data.email,
        })
      : { provider: "none", status: "not_configured" as const, url: null, message: "No payment provider configured." };

    return NextResponse.json(
      {
        ok: true,
        orderNumber,
        order: result.order,
        payment: result.payment,
        checkout,
        nextSteps: [
          "Human review",
          "Verify scope and acceptance criteria",
          "Accept VERTEX proprietary terms",
          "Verify advance payment externally",
          "Run testing previo",
          "UAT",
          "Commissioning",
          "Enable feature flags only after approval + evidence",
        ],
        message: "Draft order only. Not a signed contract. Not verified payment. Not project start. No feature activation.",
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: "order_failed", message: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

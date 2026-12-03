import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getPaymentProvider } from "@/lib/payments";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: "vertex",
    dbConfigured: Boolean(db),
    agentEnabled: process.env.AGENT_ENABLED === "true",
    paymentProvider: getPaymentProvider()?.name ?? null,
    note: "No secrets returned. Real payment not configured unless a real provider is added and tested.",
  });
}

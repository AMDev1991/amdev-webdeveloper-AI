import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { leadSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = leadSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
    }

    if (!db) {
      return NextResponse.json({ error: "database_not_configured", message: "Set DATABASE_URL and run migrations." }, { status: 503 });
    }

    const [lead] = await db
      .insert(schema.leads)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        company: parsed.data.company || null,
        locale: parsed.data.locale,
        service: parsed.data.service || null,
        message: parsed.data.message || null,
        source: "web",
      })
      .returning();

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "lead_failed", message: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

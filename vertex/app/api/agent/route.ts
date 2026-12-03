import { NextResponse } from "next/server";
import { answerQuestion } from "@/lib/agent";
import { agentMessageSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = agentMessageSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
    }

    const answer = await answerQuestion(parsed.data);
    return NextResponse.json(answer);
  } catch (error) {
    return NextResponse.json(
      { error: "agent_unavailable", message: error instanceof Error ? error.message : String(error), humanHandoff: true },
      { status: 500 }
    );
  }
}

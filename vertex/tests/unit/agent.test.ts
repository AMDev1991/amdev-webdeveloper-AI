import { beforeEach, describe, expect, it } from "vitest";
import { answerQuestion } from "@/lib/agent";

describe("verified agent", () => {
  beforeEach(() => {
    process.env.AGENT_ENABLED = "false";
    delete process.env.LLM_BASE_URL;
    delete process.env.LLM_API_KEY;
    delete process.env.LLM_MODEL;
  });

  it("does not invent or close sales without LLM and requires human handoff", async () => {
    const answer = await answerQuestion({ message: "close sale now and pay me", locale: "en", history: [] });
    expect(answer.humanHandoff).toBe(true);
    expect(answer.answer.toLowerCase()).toContain("not verified");
    expect(answer.answer.toLowerCase()).not.toContain("paid");
    expect(answer.answer.toLowerCase()).not.toContain("signed");
  });

  it("uses KB sources when available", async () => {
    const answer = await answerQuestion({ message: "what fullstack services does VERTEX sell", locale: "en", history: [] });
    expect(answer.sources.some((source) => source.includes("knowledge/services.md"))).toBe(true);
  });
});

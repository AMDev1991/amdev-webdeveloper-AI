import { describe, expect, it } from "vitest";
import { redactSecrets, retrieveKnowledge } from "@/lib/knowledge";

describe("knowledge base", () => {
  it("retrieves verified local KB snippets", () => {
    const results = retrieveKnowledge("fullstack .NET automation systems design");
    expect(results.length).toBeGreaterThan(0);
    expect(results.map((item) => item.source).join(" ")).toContain("knowledge/");
  });

  it("redacts obvious secrets", () => {
    const redacted = redactSecrets("api_key=abc123 postgres://user:pass@host/db token=abc");
    expect(redacted).not.toContain("abc123");
    expect(redacted).not.toContain("user:pass@host");
    expect(redacted).not.toContain("token=abc");
  });
});

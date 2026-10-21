import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateChatCompletion,
  generateVisionAnalysis,
  estimateCostThb,
} from "@/lib/ai/openrouter";

describe("OpenRouter AI Gateway Client", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
  });

  it("calculates estimated cost accurately in THB", () => {
    // 1000 prompt tokens + 500 completion tokens on gemini-2.0-flash
    const cost = estimateCostThb("google/gemini-2.0-flash-001", 1000, 500);
    expect(cost).toBeGreaterThan(0);
    expect(cost).toBeLessThan(1); // Fractional THB
  });

  it("falls back to deterministic mock response when OPENROUTER_API_KEY is not set", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");

    const result = await generateChatCompletion([
      { role: "user", content: "มอนสเตอร่ารดน้ำยังไง?" },
    ], { feature: "assistant" });

    expect(result).toBeDefined();
    expect(result.isMock).toBe(true);
    expect(result.text).toContain("มอนสเตอร่า");
    expect(result.promptTokens).toBeGreaterThan(0);
  });

  it("returns doctor diagnosis mock in offline test mode", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");

    const result = await generateVisionAnalysis(
      "ใบมอนสเตอร่ามีจุดสีน้ำตาลขอบเหลือง",
      ["data:image/jpeg;base64,dGVzdA=="],
      { feature: "doctor" }
    );

    expect(result.isMock).toBe(true);
    expect(result.text).toContain("สาเหตุ");
    expect(result.text).toContain("วิธีแก้ไข");
  });

  it("handles space planner query gracefully", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");

    const result = await generateChatCompletion([
      { role: "user", content: "มุมห้องนั่งเล่นข้างหน้าต่างทิศเหนือ โดนแดดรำไร วางต้นอะไรดี" },
    ], { feature: "planner" });

    expect(result.isMock).toBe(true);
    expect(result.text.length).toBeGreaterThan(20);
  });
});

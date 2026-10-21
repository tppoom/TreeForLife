import { describe, it, expect, vi } from "vitest";
import { POST } from "@/app/api/ai/assistant/route";
import { NextRequest } from "next/server";

describe("AI Assistant API (/api/ai/assistant)", () => {
  it("answers plant query and returns assistant response with quota status", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/assistant", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-guest-token": "test-assistant-guest-1",
      },
      body: JSON.stringify({
        messages: [
          { role: "user", content: "มอนสเตอร่ารดน้ำยังไง?" },
        ],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.reply).toBeDefined();
    expect(json.data.reply).toContain("มอนสเตอร่า");
    expect(json.data.remainingQuota).toBeGreaterThanOrEqual(0);
  });

  it("handles handoff trigger when user asks about prices or human consultation", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/assistant", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-guest-token": "test-assistant-guest-2",
      },
      body: JSON.stringify({
        messages: [
          { role: "user", content: "มอนสเตอร่าราคาเท่าไหร่ ขอคุยกับเจ้าของร้านหน่อย" },
        ],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.success).toBe(true);
    // Handoff ref code or line OA action should be provided
    expect(json.data.handoff).toBeDefined();
    expect(json.data.handoff.refCode).toMatch(/^TFL-/);
  });
});

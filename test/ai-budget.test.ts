import { describe, it, expect, beforeAll } from "vitest";
import {
  checkUserQuota,
  recordAiUsage,
  getAiBudgetStatus,
  updateAiBudgetSettings,
} from "@/lib/ai/budget";
import { getDb } from "@/lib/db";
import { aiSettings, aiUsageLogs } from "@/db/schema";
import { eq } from "drizzle-orm";

describe("AI Quota & Budget Enforcement", () => {
  beforeAll(async () => {
    const db = await getDb();
    // Ensure default settings exist
    const existing = await db.select().from(aiSettings).where(eq(aiSettings.id, "default")).limit(1);
    if (existing.length === 0) {
      await db.insert(aiSettings).values({
        id: "default",
        monthlyBudgetThb: "1000.00",
        isKillSwitchActive: false,
        alertThresholdPercent: 80,
      });
    }
  });

  it("permits initial usage for a guest", async () => {
    const guestToken = `test-guest-${Date.now()}`;
    const quota = await checkUserQuota({ guestToken }, "assistant");
    expect(quota.allowed).toBe(true);
    expect(quota.remaining).toBeGreaterThan(0);
  });

  it("records usage and reflects in budget status", async () => {
    const guestToken = `test-guest-budget-${Date.now()}`;
    await recordAiUsage({ guestToken }, "assistant", {
      text: "hello",
      model: "google/gemini-2.0-flash-001",
      promptTokens: 100,
      completionTokens: 50,
      estimatedCostThb: 0.05,
      isMock: true,
    });

    const status = await getAiBudgetStatus();
    expect(status.monthlyBudgetThb).toBeGreaterThan(0);
    expect(status.currentMonthCostThb).toBeGreaterThanOrEqual(0.05);
  });

  it("blocks requests when kill switch is activated", async () => {
    await updateAiBudgetSettings({ isKillSwitchActive: true });
    const quota = await checkUserQuota({ guestToken: "any-token" }, "assistant");
    expect(quota.allowed).toBe(false);
    expect(quota.reason).toContain("ระงับ");

    // Restore kill switch
    await updateAiBudgetSettings({ isKillSwitchActive: false });
    const quotaRestored = await checkUserQuota({ guestToken: "any-token" }, "assistant");
    expect(quotaRestored.allowed).toBe(true);
  });
});

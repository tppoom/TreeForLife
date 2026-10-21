import { describe, it, expect, beforeAll } from "vitest";
import { getDb } from "@/lib/db";
import {
  aiUsageLogs,
  aiSettings,
  quotes,
  communityPosts,
  memberPoints,
  users,
} from "@/db/schema";
import { eq } from "drizzle-orm";

describe("Phase 2 & 3 Database Schema", () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  it("can insert and query ai_settings", async () => {
    const existing = await db.select().from(aiSettings).where(eq(aiSettings.id, "default")).limit(1);
    if (existing.length === 0) {
      await db.insert(aiSettings).values({
        id: "default",
        monthlyBudgetThb: "1500.00",
        isKillSwitchActive: false,
        alertThresholdPercent: 85,
      });
    }

    const [row] = await db.select().from(aiSettings).where(eq(aiSettings.id, "default"));
    expect(row).toBeDefined();
    expect(row.id).toBe("default");
    expect(Number(row.monthlyBudgetThb)).toBeGreaterThan(0);
  });

  it("can log ai_usage_logs", async () => {
    const [inserted] = await db.insert(aiUsageLogs).values({
      feature: "assistant",
      model: "google/gemini-2.0-flash",
      promptTokens: 120,
      completionTokens: 45,
      estimatedCostThb: "0.0150",
      guestToken: "guest-test-123",
    }).returning();

    expect(inserted).toBeDefined();
    expect(inserted.feature).toBe("assistant");
    expect(inserted.promptTokens).toBe(120);
  });

  it("can insert and retrieve a landscape quote", async () => {
    const [quote] = await db.insert(quotes).values({
      customerName: "คุณสมชาย",
      phone: "0812345678",
      lineId: "somchai_green",
      spaceType: "balcony",
      budgetRange: "15000-50000",
      approxDimensions: "2.5 x 4 เมตร",
      sunlightDirection: "east",
      notes: "อยากได้สวนสไตล์ทรอปิคอล ทนลมคอนโด",
      status: "pending",
    }).returning();

    expect(quote).toBeDefined();
    expect(quote.customerName).toBe("คุณสมชาย");
    expect(quote.status).toBe("pending");
  });

  it("can insert and retrieve community posts", async () => {
    const [post] = await db.insert(communityPosts).values({
      authorName: "ปาล์ม คนรักต้นไม้",
      plantNickname: "น้องด่าง",
      title: "มอนสเตอร่ากางใบใหม่สวยมาก!",
      content: "ใช้ดินผสมสูตรของร้าน รดน้ำ 4 วันครั้ง ใบกางฟอร์มสวยมากครับ",
      likesCount: 5,
    }).returning();

    expect(post).toBeDefined();
    expect(post.title).toContain("มอนสเตอร่า");
    expect(post.likesCount).toBe(5);
  });

  it("can create member_points for user", async () => {
    const [testUser] = await db.insert(users).values({
      lineUserId: `test_member_${Date.now()}`,
      displayName: "Member Test",
      role: "customer",
    }).returning();

    const [points] = await db.insert(memberPoints).values({
      userId: testUser.id,
      totalPoints: 100,
      tier: "leaf",
      pointsHistory: [{ action: "signup_bonus", points: 100, date: new Date().toISOString() }],
    }).returning();

    expect(points).toBeDefined();
    expect(points.totalPoints).toBe(100);
    expect(points.tier).toBe("leaf");
  });
});

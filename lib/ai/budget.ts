import { getDb } from "@/lib/db";
import { aiSettings, aiUsageLogs } from "@/db/schema";
import { eq, and, sql, gte } from "drizzle-orm";
import type { AiFeature, AiCompletionResult } from "./types";

export interface QuotaCheckResult {
  allowed: boolean;
  reason?: string;
  remaining: number;
}

export interface AiBudgetStatus {
  monthlyBudgetThb: number;
  currentMonthCostThb: number;
  percentUsed: number;
  isKillSwitchActive: boolean;
  totalRequestsThisMonth: number;
}

const GUEST_DAILY_LIMITS: Record<AiFeature, number> = {
  assistant: 15,
  doctor: 3,
  planner: 5,
  budget: 10,
};

const MEMBER_DAILY_LIMITS: Record<AiFeature, number> = {
  assistant: 60,
  doctor: 15,
  planner: 20,
  budget: 30,
};

/**
 * Ensures system settings row exists and returns it
 */
async function getOrCreateSettings(db: any) {
  let [settings] = await db
    .select()
    .from(aiSettings)
    .where(eq(aiSettings.id, "default"))
    .limit(1);

  if (!settings) {
    [settings] = await db
      .insert(aiSettings)
      .values({
        id: "default",
        monthlyBudgetThb: "1000.00",
        isKillSwitchActive: false,
        alertThresholdPercent: 80,
      })
      .returning();
  }

  return settings;
}

/**
 * Checks if actor is within quota and system is below budget ceiling
 */
export async function checkUserQuota(
  actor: { userId?: string; guestToken?: string },
  feature: AiFeature
): Promise<QuotaCheckResult> {
  const db = await getDb();
  const settings = await getOrCreateSettings(db);

  if (settings.isKillSwitchActive) {
    return {
      allowed: false,
      reason: "ระบบผู้ช่วย AI ถูกระงับชั่วคราวเพื่อซ่อมบำรุง กรุณาสอบถามทางร้านผ่าน LINE โดยตรงครับ",
      remaining: 0,
    };
  }

  // Check current month total spending
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [monthlySpend] = await db
    .select({
      totalCost: sql<number>`COALESCE(SUM(estimated_cost_thb), 0)`,
    })
    .from(aiUsageLogs)
    .where(gte(aiUsageLogs.createdAt, startOfMonth));

  const currentCost = Number(monthlySpend?.totalCost || 0);
  const budget = Number(settings.monthlyBudgetThb);

  if (currentCost >= budget) {
    return {
      allowed: false,
      reason: "ยอดการใช้งานผู้ช่วย AI ของระบบเต็มโควตาเดือนนี้แล้ว สามารถทักสอบถามร้านทาง LINE ได้ตลอดครับ",
      remaining: 0,
    };
  }

  // Check user daily quota
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const userCondition = actor.userId
    ? eq(aiUsageLogs.userId, actor.userId)
    : eq(aiUsageLogs.guestToken, actor.guestToken || "");

  const [dailyUsage] = await db
    .select({
      count: sql<number>`COUNT(*)`,
    })
    .from(aiUsageLogs)
    .where(
      and(
        userCondition,
        eq(aiUsageLogs.feature, feature),
        gte(aiUsageLogs.createdAt, startOfDay)
      )
    );

  const usedToday = Number(dailyUsage?.count || 0);
  const maxAllowed = actor.userId ? MEMBER_DAILY_LIMITS[feature] : GUEST_DAILY_LIMITS[feature];
  const remaining = Math.max(0, maxAllowed - usedToday);

  if (remaining <= 0) {
    return {
      allowed: false,
      reason: `คุณใช้งานครบโควตาฟรีประจำวันสำหรับฟีเจอร์นี้แล้ว (${maxAllowed} ครั้ง/วัน) กลับมาใหม่พรุ่งนี้ หรือสอบถามที่ร้านทาง LINE ได้เลยครับ`,
      remaining: 0,
    };
  }

  return { allowed: true, remaining };
}

/**
 * Records AI token and cost usage
 */
export async function recordAiUsage(
  actor: { userId?: string; guestToken?: string },
  feature: AiFeature,
  result: AiCompletionResult
): Promise<void> {
  const db = await getDb();
  await db.insert(aiUsageLogs).values({
    userId: actor.userId || null,
    guestToken: actor.guestToken || null,
    feature,
    model: result.model,
    promptTokens: result.promptTokens,
    completionTokens: result.completionTokens,
    estimatedCostThb: String(result.estimatedCostThb),
  });
}

/**
 * Returns nursery-wide budget overview for admin dashboard
 */
export async function getAiBudgetStatus(): Promise<AiBudgetStatus> {
  const db = await getDb();
  const settings = await getOrCreateSettings(db);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [monthlyStats] = await db
    .select({
      totalCost: sql<number>`COALESCE(SUM(estimated_cost_thb), 0)`,
      totalRequests: sql<number>`COUNT(*)`,
    })
    .from(aiUsageLogs)
    .where(gte(aiUsageLogs.createdAt, startOfMonth));

  const monthlyBudgetThb = Number(settings.monthlyBudgetThb);
  const currentMonthCostThb = Number(monthlyStats?.totalCost || 0);
  const percentUsed = monthlyBudgetThb > 0 ? (currentMonthCostThb / monthlyBudgetThb) * 100 : 0;

  return {
    monthlyBudgetThb,
    currentMonthCostThb,
    percentUsed: Math.min(100, Math.round(percentUsed * 10) / 10),
    isKillSwitchActive: settings.isKillSwitchActive,
    totalRequestsThisMonth: Number(monthlyStats?.totalRequests || 0),
  };
}

/**
 * Updates admin budget configuration
 */
export async function updateAiBudgetSettings(params: {
  monthlyBudgetThb?: number;
  isKillSwitchActive?: boolean;
  alertThresholdPercent?: number;
}): Promise<void> {
  const db = await getDb();
  const updates: Record<string, any> = {
    updatedAt: new Date(),
  };

  if (params.monthlyBudgetThb !== undefined) {
    updates.monthlyBudgetThb = String(params.monthlyBudgetThb);
  }
  if (params.isKillSwitchActive !== undefined) {
    updates.isKillSwitchActive = params.isKillSwitchActive;
  }
  if (params.alertThresholdPercent !== undefined) {
    updates.alertThresholdPercent = params.alertThresholdPercent;
  }

  await db
    .insert(aiSettings)
    .values({
      id: "default",
      ...updates,
    })
    .onConflictDoUpdate({
      target: aiSettings.id,
      set: updates,
    });
}

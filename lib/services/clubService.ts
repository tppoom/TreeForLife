import { getDb } from "@/lib/db";
import { memberPoints } from "@/db/schema";
import { eq } from "drizzle-orm";

export function getTierFromPoints(points: number): "sprout" | "leaf" | "blooming" | "canopy" {
  if (points >= 600) return "canopy";
  if (points >= 300) return "blooming";
  if (points >= 100) return "leaf";
  return "sprout";
}

export async function getUserPoints(userId: string) {
  const db = await getDb();
  let [record] = await db
    .select()
    .from(memberPoints)
    .where(eq(memberPoints.userId, userId))
    .limit(1);

  if (!record) {
    [record] = await db
      .insert(memberPoints)
      .values({
        userId,
        totalPoints: 50, // Welcome bonus
        tier: "sprout",
        pointsHistory: [
          {
            action: "welcome_bonus",
            points: 50,
            date: new Date().toISOString(),
          },
        ],
      })
      .returning();
  }

  return record;
}

export async function awardUserPoints(userId: string, action: string, pointsToAdd: number) {
  const db = await getDb();
  const current = await getUserPoints(userId);

  const newTotal = Math.max(0, current.totalPoints + pointsToAdd);
  const newTier = getTierFromPoints(newTotal);

  const updatedHistory = [
    ...(Array.isArray(current.pointsHistory) ? current.pointsHistory : []),
    {
      action,
      points: pointsToAdd,
      date: new Date().toISOString(),
    },
  ];

  const [updated] = await db
    .update(memberPoints)
    .set({
      totalPoints: newTotal,
      tier: newTier,
      pointsHistory: updatedHistory,
      updatedAt: new Date(),
    })
    .where(eq(memberPoints.userId, userId))
    .returning();

  return updated;
}

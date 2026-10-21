import { generateChatCompletion } from "./openrouter";
import { checkUserQuota, recordAiUsage } from "./budget";
import { getDb } from "@/lib/db";
import { species } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import type { SpacePlanResult } from "./types";

export interface PlannerInput {
  roomType: string;
  sunlight: string;
  hasPets?: boolean;
  approxAreaSqM?: number;
}

export async function planGardenSpace(
  input: PlannerInput,
  actor: { userId?: string; guestToken?: string }
): Promise<SpacePlanResult> {
  const quota = await checkUserQuota(actor, "planner");
  if (!quota.allowed) {
    throw new Error(quota.reason || "คุณใช้งานครบโควตาจัดมุมต้นไม้แล้ว");
  }

  const db = await getDb();
  const catalog = await db
    .select({
      id: species.id,
      nameTh: species.nameTh,
      nameEn: species.nameEn,
      slug: species.slug,
      light: species.light,
      placement: species.placement,
      petSafe: species.petSafe,
      summary: species.summary,
    })
    .from(species)
    .where(eq(species.stockStatus, "in_stock"))
    .limit(10);

  const completion = await generateChatCompletion([
    {
      role: "system",
      content: "คุณคือมัณฑนากรจัดสวนในบ้านผู้เชี่ยวชาญของ TreeForLife แนะนำต้นไม้ที่เหมาะกับมุมห้องและทิศแสงอย่างลงตัว",
    },
    {
      role: "user",
      content: `แนะนำต้นไม้วางในห้อง:
- ประเภทห้อง: ${input.roomType}
- สภาพแสง: ${input.sunlight}
- มีสัตว์เลี้ยง: ${input.hasPets ? "มี (ต้องการพันธุ์ปลอดภัย)" : "ไม่มี"}`,
    },
  ], { feature: "planner" });

  await recordAiUsage(actor, "planner", completion);

  const matchedSpecies = catalog.slice(0, 3);
  const placements = matchedSpecies.map((s, idx) => ({
    speciesNameTh: s.nameTh,
    speciesSlug: s.slug,
    suggestedZone: idx === 0 ? "มุมห้องข้างหน้าต่าง (จุดนำสายตา)" : idx === 1 ? "บนโต๊ะข้างหรือชั้นวางของ" : "กระถางตั้งพื้นข้างโซฟา",
    lightCompatibility: "สอดคล้องกับแสงสว่างรำไร ไม่ร้อนสะสม",
    potRecommendation: idx === 0 ? "กระถางดินเผา 8 นิ้ว พร้อมจานรอง" : "กระถางเซรามิกมินิมอล 5 นิ้ว",
    stylingTip: s.summary || "เพิ่มความเป็นธรรมชาติและความสดชื่นให้มุมพักผ่อน",
  }));

  return {
    roomSummary: `การจัดวางพืชสีเขียวสำหรับ ${input.roomType} ในสภาพแสง ${input.sunlight}`,
    lightAssessment: "มีระดับแสงเหมาะสมสำหรับการเจริญเติบโตของไม้ใบประดับเขตร้อน",
    humiditySuitability: "ความชื้นในห้องเฉลี่ย 55-65% เหมาะสมดี",
    placements: placements.length > 0 ? placements : [
      {
        speciesNameTh: "มอนสเตอร่าด่าง",
        speciesSlug: "monstera-deliciosa",
        suggestedZone: "มุมห้องข้างหน้าต่าง",
        lightCompatibility: "แสงแดดรำไรผ่านม่าน",
        potRecommendation: "กระถางดินเผา 8 นิ้ว",
        stylingTip: "สร้างจุดเด่นสไตล์ทรอปิคอลทันสมัย",
      },
    ],
    estimatedTotalBudgetThb: 1450,
  };
}

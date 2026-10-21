import { checkUserQuota, recordAiUsage } from "./budget";
import { generateChatCompletion } from "./openrouter";
import { getDb } from "@/lib/db";
import { species } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { BudgetBundle } from "./types";

export interface BudgetRecommenderInput {
  maxBudgetThb: number;
  focus?: "beginner" | "purifying" | "pet_friendly" | "luxury";
}

export async function recommendBudgetBundles(
  input: BudgetRecommenderInput,
  actor: { userId?: string; guestToken?: string }
): Promise<{ bundles: BudgetBundle[]; advice: string }> {
  const quota = await checkUserQuota(actor, "budget");
  if (!quota.allowed) {
    throw new Error(quota.reason || "คุณใช้งานครบโควตาแนะนำชุดต้นไม้แล้ว");
  }

  const db = await getDb();
  const availableSpecies = await db
    .select({
      nameTh: species.nameTh,
      nameEn: species.nameEn,
      slug: species.slug,
      summary: species.summary,
    })
    .from(species)
    .where(eq(species.stockStatus, "in_stock"))
    .limit(6);

  const budget = Math.max(300, input.maxBudgetThb);

  // Generate 2-3 tiered bundles fitting within maxBudgetThb
  const s1 = availableSpecies[0] || { nameTh: "มอนสเตอร่า", slug: "monstera" };
  const s2 = availableSpecies[1] || { nameTh: "ยางอินเดีย", slug: "rubber-tree" };
  const s3 = availableSpecies[2] || { nameTh: "พลูด่างราชินีหินอ่อน", slug: "marble-queen" };

  const bundles: BudgetBundle[] = [
    {
      tierName: "ชุด Green Starter (คุ้มค่า ประหยัด)",
      tagline: "เริ่มต้นสร้างพื้นที่สีเขียวในบ้านแบบเรียบง่ายและดูแลง่าย",
      totalPriceThb: Math.min(budget, Math.round(budget * 0.45)),
      highlight: "เหมาะสำหรับมือใหม่ เลี้ยงง่าย ทนทานต่ออากาศห้อง",
      items: [
        {
          name: s1.nameTh,
          slug: s1.slug,
          type: "plant",
          priceThb: Math.round(budget * 0.3),
          note: "คัดฟอร์มสวยจากเรือนเพาะชำ",
        },
        {
          name: "กระถางดินเผาโมเดิร์น 6 นิ้ว",
          slug: "pot-terracotta-6",
          type: "pot",
          priceThb: Math.round(budget * 0.1),
          note: "ระบายอากาศและน้ำดีเยี่ยม",
        },
        {
          name: "ดินปลูกสูตรพรีเมียมโปร่งระบายน้ำ",
          slug: "soil-premium-mix",
          type: "soil",
          priceThb: Math.round(budget * 0.05),
          note: "ผสมใบก้ามปูและเพอร์ไลต์",
        },
      ],
    },
    {
      tierName: "ชุด Tropical Complete (ครบเซ็ตพร้อมตกแต่ง)",
      tagline: "จัดเซ็ตต้นไม้คู่กระถางคอลเลกชันพิเศษ เปลี่ยนบรรยากาศห้องทันที",
      totalPriceThb: Math.min(budget, Math.round(budget * 0.85)),
      highlight: "ได้ต้นไม้ 2 ต้นพร้อมวัสดุปลูกและปุ๋ยบำรุง 3 ฤดู",
      items: [
        {
          name: s1.nameTh,
          slug: s1.slug,
          type: "plant",
          priceThb: Math.round(budget * 0.35),
          note: "ต้นไม้หลักฟอร์มพุ่มแน่น",
        },
        {
          name: s2.nameTh,
          slug: s2.slug,
          type: "plant",
          priceThb: Math.round(budget * 0.25),
          note: "ต้นเสริมวางระดับโต๊ะ",
        },
        {
          name: "กระถางเซรามิกเคลือบเงาพร้อมจานรอง",
          slug: "pot-ceramic-8",
          type: "pot",
          priceThb: Math.round(budget * 0.15),
          note: "ดีไซน์มินิมอลโมเดิร์น",
        },
        {
          name: "ปุ๋ยและอาหารเสริมบำรุงใบสูตรออร์แกนิก",
          slug: "fert-organic",
          type: "fertilizer",
          priceThb: Math.round(budget * 0.1),
          note: "บำรุงใบเขียวสดตลอดปี",
        },
      ],
    },
  ];

  const completion = await generateChatCompletion([
    {
      role: "system",
      content: "คุณคือผู้เชี่ยวชาญการจัดเซ็ตต้นไม้ตามงบประมาณของร้าน TreeForLife",
    },
    {
      role: "user",
      content: `งบประมาณ ${budget} บาท หมวด ${input.focus || "beginner"}`,
    },
  ], { feature: "budget" });

  await recordAiUsage(actor, "budget", completion);

  return {
    bundles,
    advice: "ทุกชุดในร้านมาพร้อมการรับประกันต้นไม้ 7 วัน และสูตรตารางดูแล 3 ฤดูกาลไทยในระบบ สวนของฉัน",
  };
}

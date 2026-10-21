import { getDb } from "@/lib/db";
import { quotes } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export interface SubmitQuoteInput {
  userId?: string | null;
  guestToken?: string | null;
  customerName: string;
  phone: string;
  lineId?: string | null;
  spaceType: string;
  budgetRange: string;
  approxDimensions?: string | null;
  sunlightDirection?: string | null;
  notes?: string | null;
  imageUrls?: string[];
}

export async function submitQuote(input: SubmitQuoteInput) {
  if (!input.customerName || input.customerName.trim().length === 0) {
    throw new Error("กรุณากรอกชื่อผู้ติดต่อ");
  }
  if (!input.phone || input.phone.trim().length < 9) {
    throw new Error("กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้");
  }

  const db = await getDb();
  const [created] = await db
    .insert(quotes)
    .values({
      userId: input.userId || null,
      guestToken: input.guestToken || null,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      lineId: input.lineId?.trim() || null,
      spaceType: input.spaceType || "balcony",
      budgetRange: input.budgetRange || "5000-15000",
      approxDimensions: input.approxDimensions?.trim() || null,
      sunlightDirection: input.sunlightDirection || null,
      notes: input.notes?.trim() || null,
      imageUrls: input.imageUrls || [],
      status: "pending",
    })
    .returning();

  return created;
}

export async function getAllQuotes() {
  const db = await getDb();
  return db.select().from(quotes).orderBy(desc(quotes.createdAt));
}

export async function updateQuoteStatus(
  id: string,
  updates: { status?: "pending" | "reviewed" | "quoted" | "closed"; adminNotes?: string }
) {
  const db = await getDb();
  const [updated] = await db
    .update(quotes)
    .set({
      ...updates,
      updatedAt: new Date(),
    })
    .where(eq(quotes.id, id))
    .returning();

  if (!updated) {
    throw new Error("Quote not found");
  }

  return updated;
}

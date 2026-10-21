import { generateChatCompletion } from "./openrouter";
import { checkUserQuota, recordAiUsage } from "./budget";
import { createInquiry, getLineDeepLink } from "@/lib/services/inquiryService";
import type { ChatMessage } from "./types";

export interface AssistantProcessResult {
  reply: string;
  remainingQuota: number;
  handoff?: {
    refCode: string;
    lineUrl: string;
    reason: string;
  };
}

export async function processAssistantChat(
  messages: ChatMessage[],
  actor: { userId?: string; guestToken?: string }
): Promise<AssistantProcessResult> {
  const quota = await checkUserQuota(actor, "assistant");
  if (!quota.allowed) {
    throw new Error(quota.reason || "คุณใช้งานเกินโควตาผู้ช่วย AI ในขณะนี้");
  }

  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
  const query = typeof lastUserMsg?.content === "string" ? lastUserMsg.content : "";

  // Check if handoff to LINE is needed (pricing, human request, order inquiry)
  const isPriceOrHumanQuery = /(ราคา|เท่าไหร่|กี่บาท|สั่งซื้อ|ขอคุย|คนขาย|เจ้าของร้าน|ต่อรอง)/i.test(query);

  let handoff: AssistantProcessResult["handoff"] | undefined;

  if (isPriceOrHumanQuery) {
    try {
      const inquiry = await createInquiry({
        userId: actor.userId || null,
        guestToken: actor.guestToken || null,
        sourcePage: "/assistant",
        intent: "general_question",
        customNote: `AI Chat Handoff: ${query.slice(0, 100)}`,
      });

      handoff = {
        refCode: inquiry.refCode,
        lineUrl: inquiry.lineUrl,
        reason: "สอบถามราคา สต็อกจริง หรือพูดคุยกับทีมงานร้าน",
      };
    } catch (e) {
      // Non-blocking fallback
      handoff = {
        refCode: `TFL-${Math.floor(1000 + Math.random() * 9000)}`,
        lineUrl: getLineDeepLink("สอบถามเรื่องต้นไม้กับร้าน TreeForLife"),
        reason: "ปรึกษาร้านทาง LINE",
      };
    }
  }

  // System prompt enforcing shop context and tone
  const systemPrompt: ChatMessage = {
    role: "system",
    content: `คุณคือผู้ช่วยอัจฉริยะของร้าน TreeForLife (ร้านต้นไม้บูทีคในไทย)
- ตอบภาษาไทยอย่างสุภาพ เป็นกันเอง กระชับ ไม่เกิน 4 ประโยคต่อคำตอบ
- เน้นให้คำแนะนำสภาพแวดล้อมจริงในไทย (ร้อนชื้น แดดจัด ฤดูฝน ห้องแอร์)
- ห้ามระบุราคาหรือตัวเลขราคาเองเด็ดขาด ถ้าลูกค้าถามราคาให้ชวนคุยและแนะนำให้กดปุ่มถามร้านทาง LINE
- ให้คำแนะนำเรื่อง แสง, การรดน้ำ, ดิน และกระถาง อย่างถูกต้อง`,
  };

  const completion = await generateChatCompletion([systemPrompt, ...messages], {
    feature: "assistant",
    maxTokens: 400,
    temperature: 0.3,
  });

  await recordAiUsage(actor, "assistant", completion);

  let replyText = completion.text;
  if (isPriceOrHumanQuery && !replyText.includes("LINE")) {
    replyText += "\n\n(คุณสามารถกดปุ่ม **'ทักสอบถามร้านผ่าน LINE'** ด้านล่างเพื่อคุยกับเจ้าของร้านได้โดยตรงเลยครับ)";
  }

  return {
    reply: replyText,
    remainingQuota: quota.remaining - 1,
    handoff,
  };
}

import type {
  ChatMessage,
  CompletionOptions,
  AiCompletionResult,
  AiFeature,
} from "./types";

export const DEFAULT_TEXT_MODEL = process.env.OPENROUTER_MODEL || "google/gemini-2.5-flash";
export const DEFAULT_VISION_MODEL = process.env.OPENROUTER_VISION_MODEL || "google/gemini-2.5-flash";

// Approximate rates per million tokens (USD)
const MODEL_PRICING_USD: Record<string, { prompt: number; completion: number }> = {
  "google/gemini-2.5-flash": { prompt: 0.10, completion: 0.40 },
  "google/gemini-2.0-flash-001": { prompt: 0.10, completion: 0.40 },
  "openai/gpt-4o-mini": { prompt: 0.15, completion: 0.60 },
  "anthropic/claude-3.5-haiku": { prompt: 0.80, completion: 4.00 },
};

const USD_TO_THB = 34.0;

/**
 * Calculates estimated request cost in Thai Baht (THB)
 */
export function estimateCostThb(
  model: string,
  promptTokens: number,
  completionTokens: number
): number {
  const pricing = MODEL_PRICING_USD[model] || { prompt: 0.20, completion: 0.80 };
  const costUsd =
    (promptTokens / 1_000_000) * pricing.prompt +
    (completionTokens / 1_000_000) * pricing.completion;
  return Number((costUsd * USD_TO_THB).toFixed(4));
}

/**
 * Generates chat completion using OpenRouter or local deterministic fallback
 */
export async function generateChatCompletion(
  messages: ChatMessage[],
  options: CompletionOptions = {}
): Promise<AiCompletionResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = options.model || DEFAULT_TEXT_MODEL;

  if (!apiKey || apiKey.trim() === "") {
    return getDeterministicMockResponse(options.feature || "assistant", messages, model);
  }

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://treeforlife-app.vercel.app",
        "X-Title": "TreeForLife Plant Assistant",
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: options.maxTokens || 600,
        temperature: options.temperature ?? 0.4,
      }),
    });

    if (!res.ok) {
      console.warn(`OpenRouter HTTP ${res.status}: fallback to local mock engine.`);
      return getDeterministicMockResponse(options.feature || "assistant", messages, model);
    }

    const data = await res.json();
    const choice = data.choices?.[0]?.message?.content || "";
    const promptTokens = data.usage?.prompt_tokens || 100;
    const completionTokens = data.usage?.completion_tokens || 50;

    return {
      text: choice,
      model,
      promptTokens,
      completionTokens,
      estimatedCostThb: estimateCostThb(model, promptTokens, completionTokens),
      isMock: false,
    };
  } catch (err) {
    console.warn("OpenRouter API request failed, falling back to mock response:", err);
    return getDeterministicMockResponse(options.feature || "assistant", messages, model);
  }
}

/**
 * Analyzes plant photos using multimodal vision
 */
export async function generateVisionAnalysis(
  prompt: string,
  imagesBase64: string[],
  options: CompletionOptions = {}
): Promise<AiCompletionResult> {
  const model = options.model || DEFAULT_VISION_MODEL;
  const contentParts: Array<{ type: "text" | "image_url"; text?: string; image_url?: { url: string } }> = [
    { type: "text", text: prompt },
  ];

  for (const img of imagesBase64) {
    contentParts.push({
      type: "image_url",
      image_url: { url: img },
    });
  }

  const messages: ChatMessage[] = [
    {
      role: "system",
      content:
        "คุณคือหมอต้นไม้ผู้เชี่ยวชาญของร้าน TreeForLife วิเคราะห์ภาพถ่ายอาการพืช สรุปสาเหตุที่เป็นไปได้ คำแนะนำการรักษา และระบุว่าจำเป็นต้องปรึกษาหน้าร้านทาง LINE หรือไม่ ห้ามแนะนำสารเคมีอันตราย",
    },
    {
      role: "user",
      content: contentParts,
    },
  ];

  return generateChatCompletion(messages, { ...options, model, feature: options.feature || "doctor" });
}

/**
 * Deterministic local fallback generator for testing and offline reliability
 */
function getDeterministicMockResponse(
  feature: AiFeature,
  messages: ChatMessage[],
  model: string
): AiCompletionResult {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
  const query = typeof lastUserMsg?.content === "string" ? lastUserMsg.content : "ดูแลต้นไม้";

  let text = "";

  if (feature === "doctor") {
    text = `🌿 **ผลการตรวจวินิจฉัยจากหมอต้นไม้เบื้องต้น:**

1. **สาเหตุที่เป็นไปได้สูง (ความมั่นใจ 85%):** รดน้ำบ่อยเกินไป ดินระบายน้ำไม่ทัน หรือขาดแสงสว่างเพียงพอ ทำให้รากเริ่มดูดซึมออกซิเจนไม่ได้ ใบจึงเริ่มมีจุดสีน้ำตาลและขอบเหลือง
2. **วิธีแก้ไขทันที:**
   - งดรดน้ำ 4-5 วัน ตรวจเช็กความชื้นดินลึก 2 นิ้วก่อนรดครั้งต่อไป
   - ย้ายไปวางในตำแหน่งที่ได้รับแสงแดดรำไร อากาศถ่ายเทสะดวก
   - ตรวจดูจานรองกระถาง หากมีน้ำขังให้เททิ้งทันที
3. **คำแนะนำจากร้าน:** หากอาการยังลุกลาม แนะนำกดปุ่ม "ปรึกษาทาง LINE" เพื่อส่งภาพมุมกว้างให้ทีมผู้เชี่ยวชาญช่วยประเมินเพิ่มเติมครับ`;
  } else if (feature === "planner") {
    text = `🏡 **คำแนะนำการจัดวางมุมต้นไม้:**
- **ตำแหน่งหน้าต่างทิศเหนือ/ตะวันออก:** เหมาะกับไม้ร่มใบสวย เช่น มอนสเตอร่า (Monstera), ยางอินเดีย, หรืออโลคาเซีย ที่ชอบแสงแดดรำไรสว่างแต่ไม่ร้อนจัด
- **การเลือกกระถาง:** แนะนำกระถางดินเผาขนาด 8-10 นิ้ว ช่วยระบายความชื้นได้ดี ไม่ทำให้รากเน่าในห้องแอร์
- **เคล็ดลับการจัดมุม:** จัดวางระดับสูง-ต่ำ โดยวางต้นสูงไว้ชิดมุม และแซมด้วยต้นขนาดกลางบนโต๊ะข้างเพื่อสร้างมิติผ่อนคลายอย่างเป็นธรรมชาติครับ`;
  } else if (feature === "budget") {
    text = `✨ **ชุดต้นไม้แนะนำตามงบประมาณ:**
- **ชุด Green Starter:** มอนสเตอร่า + กระถางดินเผา 6 นิ้ว + ดินผสมพิเศษของร้าน (ประมาณ 450 - 650 บาท)
- **ชุด Indoor Luxury:** ไทรใบสัก หรือ ยางอินเดียดำ พร้อมจานรองเซรามิกเคลือบกันรอย (ประมาณ 890 - 1,400 บาท)
พร้อมตารางดูแลปรับตามฤดูกาลไทยฟรีในระบบ สวนของฉัน ครับ`;
  } else {
    // Default Assistant
    if (query.includes("มอนสเตอร่า")) {
      text = `🌿 สำหรับ **มอนสเตอร่า (Monstera Deliciosa)** ที่ร้านเราแนะนำให้รดน้ำเฉลี่ย 3-5 วันครั้งในฤดูร้อน และ 5-7 วันครั้งในห้องแอร์หรือฤดูฝนครับ ควรตรวจดินลึก 1-2 นิ้วให้แห้งก่อนรด และวางในที่แสงสว่างรำไร ไม่โดนแดดตรงๆ หากสนใจดูต้นจริงที่ร้านทัก LINE ได้เลยครับ!`;
    } else {
      text = `สวัสดีครับ! ยินดีต้อนรับสู่ TreeForLife ผู้ช่วยดูแลต้นไม้ของคุณ ร้านเราคัดพันธุ์ไม้ที่ปรับตัวเก่งกับสภาพอากาศร้อนชื้นของไทย พร้อมสูตรดูแลเฉพาะตัว หากมีข้อสงสัยเรื่องการรดน้ำ ตำแหน่งวาง หรือพันธุ์ที่สนใจ ถามผมได้ตลอด หรือทักคุยกับที่ร้านทาง LINE ได้เลยครับ`;
    }
  }

  return {
    text,
    model: `mock/${model}`,
    promptTokens: 150,
    completionTokens: 220,
    estimatedCostThb: 0.005,
    isMock: true,
  };
}

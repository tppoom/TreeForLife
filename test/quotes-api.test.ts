import { describe, it, expect } from "vitest";
import { POST as postQuote, GET as getQuotes } from "@/app/api/quote/route";
import { PATCH as patchAdminQuote } from "@/app/api/admin/quotes/[id]/route";
import { NextRequest } from "next/server";

describe("Landscape Quote Request System", () => {
  let createdQuoteId: string;

  it("validates required fields on quote submission", async () => {
    const req = new NextRequest("http://localhost:3000/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "",
        phone: "",
      }),
    });

    const res = await postQuote(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
  });

  it("submits a new quote request successfully", async () => {
    const req = new NextRequest("http://localhost:3000/api/quote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-guest-token": "quote-guest-1",
      },
      body: JSON.stringify({
        customerName: "คุณนภัสสร",
        phone: "0891234567",
        lineId: "napassorn_c",
        spaceType: "balcony",
        budgetRange: "15000-50000",
        approxDimensions: "2.5 x 3.5 เมตร",
        sunlightDirection: "east",
        notes: "ระเบียงชั้น 18 ลมแรง อยากได้ไม้ทนลมและไม้มงคล",
      }),
    });

    const res = await postQuote(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.id).toBeDefined();
    expect(json.data.status).toBe("pending");
    createdQuoteId = json.data.id;
  });

  it("allows admin to review and update quote status", async () => {
    expect(createdQuoteId).toBeDefined();

    const req = new NextRequest(`http://localhost:3000/api/admin/quotes/${createdQuoteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "reviewed",
        adminNotes: "โทรสอบถามเบื้องต้นแล้ว นัดส่งภาพแบบ 3D วันศุกร์",
      }),
    });

    const res = await patchAdminQuote(req, { params: Promise.resolve({ id: createdQuoteId }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.status).toBe("reviewed");
  });
});

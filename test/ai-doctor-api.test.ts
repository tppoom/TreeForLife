import { describe, it, expect } from "vitest";
import { POST } from "@/app/api/ai/doctor/route";
import { NextRequest } from "next/server";

describe("Plant Doctor API (/api/ai/doctor)", () => {
  it("rejects request without photos", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/doctor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        photos: [],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
  });

  it("analyzes photo and symptoms returning structured diagnosis and care actions", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/doctor", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-guest-token": "test-doctor-guest",
      },
      body: JSON.stringify({
        photos: ["data:image/jpeg;base64,dGVzdHBob3Rv"],
        plantNickname: "มอนด่าง",
        duration: "3 วันที่ผ่านมา",
        isSpreading: "เริ่มลามไปใบข้างๆ",
        recentChanges: "เพิ่งเปลี่ยนดินและกระถาง",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.diagnosis).toBeDefined();
    expect(json.data.diagnosis.primaryDiagnosis).toBeDefined();
    expect(json.data.diagnosis.confidenceScore).toBeGreaterThan(0);
    expect(json.data.diagnosis.recommendedActions.length).toBeGreaterThan(0);
  });
});

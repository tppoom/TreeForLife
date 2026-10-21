import { describe, it, expect, beforeAll } from "vitest";
import { POST as postCommunity, GET as getCommunity } from "@/app/api/community/route";
import { POST as postLike } from "@/app/api/community/[id]/like/route";
import { GET as getClub } from "@/app/api/club/route";
import { NextRequest } from "next/server";
import { getDb } from "@/lib/db";
import { users } from "@/db/schema";

describe("Botanical Community Board & Green Club APIs", () => {
  let createdPostId: string;
  let testUserId: string;

  beforeAll(async () => {
    const db = await getDb();
    const [u] = await db.insert(users).values({
      lineUserId: `club_user_${Date.now()}`,
      displayName: "Club Member",
      role: "customer",
    }).returning();
    testUserId = u.id;
  });

  it("creates a community post successfully", async () => {
    const req = new NextRequest("http://localhost:3000/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "คุณก้อย",
        plantNickname: "น้องก้ามกุ้ง",
        title: "แชร์วิธีทำให้ก้ามกุ้งด่างชมพูใบแน่น",
        content: "ใช้ดินผสมใบก้ามปูหมัก ผสมเพอร์ไลต์ 30% รดน้ำเฉพาะตอนดินแห้ง ใบแน่นสวยมากค่ะ",
      }),
    });

    const res = await postCommunity(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.id).toBeDefined();
    expect(json.data.title).toContain("ก้ามกุ้ง");
    createdPostId = json.data.id;
  });

  it("increments likes on a community post", async () => {
    expect(createdPostId).toBeDefined();
    const req = new NextRequest(`http://localhost:3000/api/community/${createdPostId}/like`, {
      method: "POST",
    });

    const res = await postLike(req, { params: Promise.resolve({ id: createdPostId }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.likesCount).toBeGreaterThan(0);
  });

  it("retrieves Green Club points and tier", async () => {
    const req = new NextRequest(`http://localhost:3000/api/club?userId=${testUserId}`);
    const res = await getClub(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.tier).toBeDefined();
    expect(json.data.totalPoints).toBeGreaterThanOrEqual(0);
  });
});

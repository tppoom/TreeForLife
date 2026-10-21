import { describe, it, expect } from "vitest";
import { POST as postPlanner } from "@/app/api/ai/planner/route";
import { POST as postBudget } from "@/app/api/ai/budget/route";
import { NextRequest } from "next/server";

describe("Garden Space Planner & Budget Recommender APIs", () => {
  it("generates room plant placement recommendations (/api/ai/planner)", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/planner", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-guest-token": "test-planner-guest",
      },
      body: JSON.stringify({
        roomType: "living_room",
        sunlight: "bright_indirect",
        hasPets: true,
      }),
    });

    const res = await postPlanner(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.placements.length).toBeGreaterThan(0);
    expect(json.data.roomSummary).toBeDefined();
  });

  it("generates budget plant bundles within user budget (/api/ai/budget)", async () => {
    const req = new NextRequest("http://localhost:3000/api/ai/budget", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-guest-token": "test-budget-guest",
      },
      body: JSON.stringify({
        maxBudgetThb: 1500,
        focus: "beginner",
      }),
    });

    const res = await postBudget(req);
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.bundles.length).toBeGreaterThan(0);
    expect(json.data.bundles[0].totalPriceThb).toBeLessThanOrEqual(1500);
  });
});

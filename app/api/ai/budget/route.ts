import { NextRequest, NextResponse } from "next/server";
import { recommendBudgetBundles } from "@/lib/ai/budget-recommender";
import { getActor } from "@/lib/auth/actor";

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const body = await req.json();

    const maxBudget = Number(body.maxBudgetThb) || 1500;
    const actorIdentity = {
      userId: actor.kind === "user" ? actor.userId : undefined,
      guestToken:
        actor.kind === "user"
          ? actor.guestToken || undefined
          : actor.kind === "guest"
          ? actor.guestToken
          : req.headers.get("x-guest-token") || undefined,
    };

    const result = await recommendBudgetBundles(
      {
        maxBudgetThb: maxBudget,
        focus: body.focus,
      },
      actorIdentity
    );

    return NextResponse.json({ success: true, data: result });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to recommend bundles" },
      { status: 400 }
    );
  }
}

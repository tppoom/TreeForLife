import { NextRequest, NextResponse } from "next/server";
import { planGardenSpace } from "@/lib/ai/planner";
import { getActor } from "@/lib/auth/actor";

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const body = await req.json();

    const actorIdentity = {
      userId: actor.kind === "user" ? actor.userId : undefined,
      guestToken:
        actor.kind === "user"
          ? actor.guestToken || undefined
          : actor.kind === "guest"
          ? actor.guestToken
          : req.headers.get("x-guest-token") || undefined,
    };

    const result = await planGardenSpace(
      {
        roomType: body.roomType || "living_room",
        sunlight: body.sunlight || "bright_indirect",
        hasPets: Boolean(body.hasPets),
        approxAreaSqM: body.approxAreaSqM,
      },
      actorIdentity
    );

    return NextResponse.json({ success: true, data: result });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to plan space" },
      { status: 400 }
    );
  }
}

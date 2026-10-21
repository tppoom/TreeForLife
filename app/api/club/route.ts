import { NextRequest, NextResponse } from "next/server";
import { getUserPoints, awardUserPoints } from "@/lib/services/clubService";
import { getActor } from "@/lib/auth/actor";

export async function GET(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const { searchParams } = new URL(req.url);
    const targetUserId = searchParams.get("userId") || (actor.kind === "user" ? actor.userId : null);

    if (!targetUserId) {
      return NextResponse.json({
        success: true,
        data: {
          totalPoints: 0,
          tier: "sprout",
          pointsHistory: [],
          isGuest: true,
        },
      });
    }

    const data = await getUserPoints(targetUserId);
    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to get club points" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const body = await req.json();

    const targetUserId = body.userId || (actor.kind === "user" ? actor.userId : null);
    if (!targetUserId) {
      return NextResponse.json(
        { success: false, error: "Must be logged in to earn points" },
        { status: 401 }
      );
    }

    const updated = await awardUserPoints(
      targetUserId,
      body.action || "daily_checkin",
      Number(body.points) || 10
    );

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to award points" },
      { status: 400 }
    );
  }
}

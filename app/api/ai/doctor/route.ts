import { NextRequest, NextResponse } from "next/server";
import { diagnosePlantIssue } from "@/lib/ai/doctor";
import { getActor } from "@/lib/auth/actor";

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const body = await req.json();

    if (!body.photos || !Array.isArray(body.photos) || body.photos.length === 0) {
      return NextResponse.json(
        { success: false, error: "กรุณาแนบภาพถ่ายอย่างน้อย 1 ภาพ" },
        { status: 400 }
      );
    }

    const actorIdentity = {
      userId: actor.kind === "user" ? actor.userId : undefined,
      guestToken:
        actor.kind === "user"
          ? actor.guestToken || undefined
          : actor.kind === "guest"
          ? actor.guestToken
          : req.headers.get("x-guest-token") || undefined,
    };

    const result = await diagnosePlantIssue(
      {
        photos: body.photos,
        plantNickname: body.plantNickname,
        speciesName: body.speciesName,
        duration: body.duration,
        isSpreading: body.isSpreading,
        recentChanges: body.recentChanges,
      },
      actorIdentity
    );

    return NextResponse.json({ success: true, data: result });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to diagnose plant" },
      { status: 400 }
    );
  }
}

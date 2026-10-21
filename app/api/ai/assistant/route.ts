import { NextRequest, NextResponse } from "next/server";
import { processAssistantChat } from "@/lib/ai/assistant";
import { getActor } from "@/lib/auth/actor";

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const body = await req.json();

    if (!body.messages || !Array.isArray(body.messages)) {
      return NextResponse.json(
        { success: false, error: "Missing required 'messages' array" },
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

    const result = await processAssistantChat(body.messages, actorIdentity);
    return NextResponse.json({ success: true, data: result });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process chat" },
      { status: 400 }
    );
  }
}

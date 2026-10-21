import { NextRequest, NextResponse } from "next/server";
import { submitQuote, getAllQuotes } from "@/lib/services/quoteService";
import { getActor } from "@/lib/auth/actor";

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const body = await req.json();

    const created = await submitQuote({
      userId: actor.kind === "user" ? actor.userId : null,
      guestToken:
        actor.kind === "user"
          ? actor.guestToken
          : actor.kind === "guest"
          ? actor.guestToken
          : req.headers.get("x-guest-token") || null,
      customerName: body.customerName,
      phone: body.phone,
      lineId: body.lineId,
      spaceType: body.spaceType,
      budgetRange: body.budgetRange,
      approxDimensions: body.approxDimensions,
      sunlightDirection: body.sunlightDirection,
      notes: body.notes,
      imageUrls: body.imageUrls,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit quote" },
      { status: 400 }
    );
  }
}

export async function GET() {
  try {
    const rows = await getAllQuotes();
    return NextResponse.json({ success: true, data: rows });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch quotes" },
      { status: 500 }
    );
  }
}

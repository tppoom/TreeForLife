import { NextRequest, NextResponse } from "next/server";
import { updateQuoteStatus } from "@/lib/services/quoteService";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const updated = await updateQuoteStatus(id, {
      status: body.status,
      adminNotes: body.adminNotes,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update quote" },
      { status: 400 }
    );
  }
}

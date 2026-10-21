import { NextRequest, NextResponse } from "next/server";
import { likeCommunityPost } from "@/lib/services/communityService";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const updated = await likeCommunityPost(id);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to like post" },
      { status: 400 }
    );
  }
}

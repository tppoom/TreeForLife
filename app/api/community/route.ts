import { NextRequest, NextResponse } from "next/server";
import { createCommunityPost, getCommunityPosts } from "@/lib/services/communityService";
import { getActor } from "@/lib/auth/actor";

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor(req);
    const body = await req.json();

    const created = await createCommunityPost({
      authorName: body.authorName,
      title: body.title,
      content: body.content,
      plantNickname: body.plantNickname,
      speciesId: body.speciesId,
      imageUrl: body.imageUrl,
      userId: actor.kind === "user" ? actor.userId : null,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create post" },
      { status: 400 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const speciesId = searchParams.get("speciesId") || undefined;
    const posts = await getCommunityPosts({ speciesId });
    return NextResponse.json({ success: true, data: posts });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load posts" },
      { status: 500 }
    );
  }
}

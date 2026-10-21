import { getDb } from "@/lib/db";
import { communityPosts } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";

export interface CreateCommunityPostInput {
  authorName: string;
  title: string;
  content: string;
  plantNickname?: string | null;
  speciesId?: string | null;
  imageUrl?: string | null;
  userId?: string | null;
}

export async function createCommunityPost(input: CreateCommunityPostInput) {
  if (!input.title || input.title.trim().length === 0) {
    throw new Error("กรุณากรอกหัวข้อโพสต์");
  }
  if (!input.content || input.content.trim().length === 0) {
    throw new Error("กรุณากรอกเนื้อหาโพสต์");
  }

  const db = await getDb();
  const [created] = await db
    .insert(communityPosts)
    .values({
      authorName: input.authorName.trim() || "คนรักต้นไม้",
      title: input.title.trim(),
      content: input.content.trim(),
      plantNickname: input.plantNickname?.trim() || null,
      speciesId: input.speciesId || null,
      imageUrl: input.imageUrl || null,
      userId: input.userId || null,
      likesCount: 0,
    })
    .returning();

  return created;
}

export async function getCommunityPosts(options?: { speciesId?: string; limit?: number }) {
  const db = await getDb();
  let query = db.select().from(communityPosts);

  if (options?.speciesId) {
    query = query.where(eq(communityPosts.speciesId, options.speciesId)) as any;
  }

  return query.orderBy(desc(communityPosts.createdAt)).limit(options?.limit || 20);
}

export async function likeCommunityPost(postId: string) {
  const db = await getDb();
  const [updated] = await db
    .update(communityPosts)
    .set({
      likesCount: sql`${communityPosts.likesCount} + 1`,
    })
    .where(eq(communityPosts.id, postId))
    .returning();

  if (!updated) {
    throw new Error("Post not found");
  }

  return updated;
}

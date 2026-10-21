"use client";

import React, { useState, useEffect } from "react";
import { Users, Heart, MessageSquare, Plus, Sparkles, Send } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";
import type { CommunityPost } from "@/db/schema";

export function CommunityView() {
  const { locale } = useApp();
  const isTh = locale === "th";

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [plantNickname, setPlantNickname] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/community")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setPosts(json.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleLike = async (postId: string) => {
    // Optimistic UI update
    setPosts(posts.map((p) => (p.id === postId ? { ...p, likesCount: p.likesCount + 1 } : p)));
    try {
      await fetch(`/api/community/${postId}/like`, { method: "POST" });
    } catch {
      // Ignore
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName, plantNickname, title, content }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setPosts([json.data, ...posts]);
        setTitle("");
        setContent("");
        setPlantNickname("");
        setShowForm(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-sand-200 dark:border-forest-800 mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>{isTh ? "คอมมูนิตี้คนรักต้นไม้" : "Botanical Community"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-forest-950 dark:text-sand-50">
            {isTh ? "กระดานแบ่งปันและอวดต้นไม้" : "Plant Showcase & Discussion"}
          </h1>
          <p className="text-sm text-sand-600 dark:text-sand-400 mt-1">
            {isTh ? "แลกเปลี่ยนเคล็ดลับการเลี้ยง อวดใบใหม่ และพูดคุยกับเพื่อนๆ คนรักธรรมชาติ" : "Share new leaf milestones, soil mixes, and tips with fellow plant lovers"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-soft transition-all min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? (isTh ? "ปิดฟอร์ม" : "Close") : (isTh ? "+ โพสต์เรื่องราว" : "+ Share Story")}</span>
        </button>
      </div>

      {/* New Post Form */}
      {showForm && (
        <form
          onSubmit={handleCreatePost}
          className="bg-white dark:bg-forest-900 rounded-3xl p-6 border border-sand-200 dark:border-forest-800 shadow-soft mb-8 space-y-4 animate-fade-in"
        >
          <h2 className="text-base font-bold text-forest-950 dark:text-sand-50">
            {isTh ? "แชร์เรื่องราวหรืออวดต้นไม้ของคุณ" : "Write a New Community Post"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder={isTh ? "ชื่อของคุณ / ฉายา" : "Your name / nickname"}
              className="h-11 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
            <input
              type="text"
              value={plantNickname}
              onChange={(e) => setPlantNickname(e.target.value)}
              placeholder={isTh ? "ชื่อต้นไม้ เช่น น้องอัลโบ" : "Plant nickname (e.g. Albo)"}
              className="h-11 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
          </div>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={isTh ? "หัวข้อโพสต์..." : "Post title..."}
            className="w-full h-11 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
          />
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={isTh ? "เล่าเรื่องราว เทคนิคการดูแล หรือความประทับใจ..." : "Share your experience or care tips..."}
            className="w-full p-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
          />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-soft transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? (isTh ? "กำลังโพสต์..." : "Posting...") : (isTh ? "เผยแพร่" : "Publish")}</span>
            </button>
          </div>
        </form>
      )}

      {/* Feed */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="bg-white dark:bg-forest-900 rounded-3xl p-12 text-center border border-sand-200 dark:border-forest-800 text-sand-500">
            {isTh ? "ยังไม่มีโพสต์ในขณะนี้ เป็นคนแรกที่เริ่มแชร์เรื่องราวเลยครับ!" : "No posts yet. Be the first to share your plant journey!"}
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-forest-900 rounded-3xl p-6 border border-sand-200 dark:border-forest-800 shadow-soft space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-forest-100 dark:bg-forest-800 text-forest-700 dark:text-sand-100 flex items-center justify-center font-bold text-xs">
                    {post.authorName.slice(0, 1)}
                  </div>
                  <div>
                    <span className="font-bold text-xs sm:text-sm text-forest-900 dark:text-sand-50 block leading-tight">
                      {post.authorName}
                    </span>
                    {post.plantNickname && (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        {post.plantNickname}
                      </span>
                    )}
                  </div>
                </div>

                <span className="text-[11px] text-sand-500">
                  {new Date(post.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-forest-950 dark:text-sand-50">
                  {post.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-sand-700 dark:text-sand-300 leading-relaxed whitespace-pre-wrap">
                  {post.content}
                </p>
              </div>

              <div className="pt-3 border-t border-sand-100 dark:border-forest-800 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleLike(post.id)}
                  className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 hover:scale-105 transition-transform"
                >
                  <Heart className="w-4 h-4 fill-rose-100 dark:fill-rose-950" />
                  <span className="font-semibold">{post.likesCount}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

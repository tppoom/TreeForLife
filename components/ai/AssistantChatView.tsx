"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, MessageCircle, ExternalLink, RefreshCw, User } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  handoff?: {
    refCode: string;
    lineUrl: string;
    reason: string;
  };
}

export function AssistantChatView() {
  const { locale } = useApp();
  const isTh = locale === "th";

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      role: "assistant",
      content: isTh
        ? "สวัสดีครับ! ผมคือผู้ช่วยอัจฉริยะของ TreeForLife สอบถามเรื่องการดูแล รดน้ำ โรคพืช หรือแนะนำพันธุ์ไม้ที่เหมาะกับมุมบ้านของคุณได้เลยครับ"
        : "Hello! I am your TreeForLife botanical assistant. Ask me anything about plant care, watering, room placements, or recommendations!",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [remainingQuota, setRemainingQuota] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = isTh
    ? [
        "มอนสเตอร่ารดน้ำบ่อยแค่ไหน?",
        "ต้นไม้ห้องแอร์ เลี้ยงง่าย ไม่ตายง่าย",
        "ใบเหลืองมีจุดสีน้ำตาล เกิดจากอะไร?",
        "สอบถามราคาและสั่งต้นไม้กับร้าน",
      ]
    : [
        "How often to water a Monstera?",
        "Best hardy air-conditioned room plants?",
        "Why do leaf tips turn brown?",
        "Inquire with shop about available stock",
      ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: json.data.reply,
            handoff: json.data.handoff,
          },
        ]);
        if (typeof json.data.remainingQuota === "number") {
          setRemainingQuota(json.data.remainingQuota);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: json.error || (isTh ? "ขออภัยครับ เกิดข้อผิดพลาดชั่วคราว ลองใหม่อีกครั้งนะครับ" : "Sorry, a temporary error occurred. Please try again."),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: isTh ? "ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่อีกครั้ง" : "Could not reach assistant. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 flex flex-col h-[calc(100vh-8rem)] min-h-[550px]">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-sand-200 dark:border-forest-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-forest-600 dark:bg-forest-700 text-white flex items-center justify-center shadow-soft">
            <Bot className="w-5 h-5 text-sand-50" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-forest-950 dark:text-sand-50">
              {isTh ? "ผู้ช่วยต้นไม้อัจฉริยะ" : "AI Plant Assistant"}
            </h1>
            <p className="text-xs sm:text-sm text-forest-600 dark:text-sand-400">
              {isTh ? "ตอบคำถามการดูแล เชื่อมแคตตาล็อกร้าน 24 ชม." : "24/7 care wisdom connected with our boutique catalog"}
            </p>
          </div>
        </div>

        {remainingQuota !== null && (
          <span className="text-xs px-2.5 py-1 rounded-full bg-sand-200/80 dark:bg-forest-800 text-forest-800 dark:text-sand-300">
            {isTh ? `เหลือโควตา ${remainingQuota} ครั้ง` : `${remainingQuota} queries left today`}
          </span>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-4 pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-semibold ${
                m.role === "user"
                  ? "bg-emerald-600 text-white"
                  : "bg-forest-100 dark:bg-forest-900 text-forest-700 dark:text-emerald-400 border border-sand-200 dark:border-forest-800"
              }`}
            >
              {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-forest-800 text-sand-50 rounded-tr-none shadow-soft"
                  : "bg-white dark:bg-forest-900 border border-sand-200 dark:border-forest-800 text-forest-950 dark:text-sand-100 rounded-tl-none shadow-soft"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.content}</div>

              {m.handoff && (
                <div className="mt-3 pt-3 border-t border-sand-200/60 dark:border-forest-800/80 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-forest-600 dark:text-emerald-400 font-medium">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {isTh ? `รหัสอ้างอิงร้าน: ${m.handoff.refCode}` : `Reference Code: ${m.handoff.refCode}`}
                    </span>
                  </div>
                  <a
                    href={m.handoff.lineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white text-xs sm:text-sm font-semibold transition-colors shadow-soft min-h-[44px]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isTh ? "ทักสอบถามร้านผ่าน LINE ทันที" : "Chat with Shop on LINE"}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-forest-100 dark:bg-forest-900 text-forest-600 dark:text-emerald-400 flex items-center justify-center border border-sand-200 dark:border-forest-800">
              <Bot className="w-4 h-4 animate-pulse" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white dark:bg-forest-900 border border-sand-200 dark:border-forest-800 text-forest-600 dark:text-sand-300 text-xs flex items-center gap-2 shadow-soft">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              <span>{isTh ? "กำลังประมวลผลคำแนะนำจากร้าน..." : "Consulting nursery botanical wisdom..."}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="py-2 flex items-center gap-2 overflow-x-auto shrink-0 no-scrollbar">
        {quickPrompts.map((p, i) => (
          <button
            key={i}
            onClick={() => handleSend(p)}
            disabled={loading}
            className="text-xs px-3 py-1.5 rounded-full bg-sand-100 hover:bg-sand-200 dark:bg-forest-900 dark:hover:bg-forest-800 text-forest-800 dark:text-sand-200 border border-sand-200 dark:border-forest-700 whitespace-nowrap transition-colors min-h-[36px]"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="pt-2 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isTh ? "พิมพ์คำถามเรื่องต้นไม้ที่นี่..." : "Ask your plant care question..."}
          disabled={loading}
          className="flex-1 h-12 px-4 rounded-xl bg-white dark:bg-forest-900 border border-sand-300 dark:border-forest-700 text-forest-950 dark:text-sand-50 placeholder-sand-500 focus:outline-none focus:ring-2 focus:ring-forest-500 text-sm shadow-soft"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="h-12 px-5 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white font-medium flex items-center justify-center gap-2 shadow-soft transition-all min-w-[48px]"
          aria-label={isTh ? "ส่งข้อความ" : "Send message"}
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">{isTh ? "ส่ง" : "Send"}</span>
        </button>
      </form>
    </div>
  );
}

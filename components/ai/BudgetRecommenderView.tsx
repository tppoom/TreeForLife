"use client";

import React, { useState } from "react";
import { Coins, Sparkles, RefreshCw, CheckCircle2, MessageCircle, ExternalLink, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/lib/context/AppContext";
import type { BudgetBundle } from "@/lib/ai/types";

export function BudgetRecommenderView() {
  const { locale } = useApp();
  const isTh = locale === "th";

  const [budget, setBudget] = useState(1500);
  const [focus, setFocus] = useState<"beginner" | "purifying" | "pet_friendly" | "luxury">("beginner");
  const [loading, setLoading] = useState(false);
  const [bundles, setBundles] = useState<BudgetBundle[]>([]);

  const focusOptions = [
    { id: "beginner", labelTh: "มือใหม่เลี้ยงง่าย", labelEn: "Beginner Friendly" },
    { id: "purifying", labelTh: "ฟอกอากาศในห้อง", labelEn: "Air Purifying" },
    { id: "pet_friendly", labelTh: "ปลอดภัยกับสัตว์เลี้ยง", labelEn: "Pet Friendly" },
    { id: "luxury", labelTh: "ไม้สะสม ฟอร์มสวยหรู", labelEn: "Rare & Luxury" },
  ];

  const handleRecommend = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/budget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxBudgetThb: budget, focus }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setBundles(json.data.bundles);
      }
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-3">
          <Coins className="w-3.5 h-3.5" />
          <span>{isTh ? "จัดเซ็ตตามงบประมาณ" : "Budget Plant Bundler"}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-forest-950 dark:text-sand-50">
          {isTh ? "จัดแพ็กเกจต้นไม้ครบชุดให้อยู่ในงบของคุณ" : "Curate Your Botanical Bundle Within Budget"}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-forest-600 dark:text-sand-300 max-w-xl mx-auto">
          {isTh
            ? "ระบุงบประมาณที่ต้องการ ระบบจะเลือกต้นไม้พร้อมกระถางและวัสดุปลูกที่เข้ากันได้อย่างลงตัว"
            : "Set your budget to get harmonized sets of plants, matching pots, and nursery potting mix"}
        </p>
      </div>

      {/* Controls Card */}
      <div className="bg-white dark:bg-forest-900 rounded-3xl p-6 sm:p-8 border border-sand-200 dark:border-forest-800 shadow-soft mb-8 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-forest-900 dark:text-sand-100">
              {isTh ? "งบประมาณที่คุณตั้งไว้:" : "Maximum Budget:"}
            </label>
            <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
              ฿{budget.toLocaleString()} {isTh ? "บาท" : "THB"}
            </span>
          </div>
          <input
            type="range"
            min="400"
            max="6000"
            step="100"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-forest-700 cursor-pointer h-2 bg-sand-200 dark:bg-forest-800 rounded-lg"
          />
          <div className="flex justify-between text-[11px] text-sand-500 mt-1">
            <span>฿400</span>
            <span>฿2,000</span>
            <span>฿4,000</span>
            <span>฿6,000+</span>
          </div>
        </div>

        {/* Focus Chips */}
        <div>
          <label className="block text-xs font-semibold uppercase text-sand-600 dark:text-sand-400 mb-2">
            {isTh ? "สไตล์หรือเป้าหมายที่ต้องการ:" : "Style / Focus Goal:"}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {focusOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFocus(opt.id as any)}
                className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all ${
                  focus === opt.id
                    ? "bg-forest-800 text-sand-50 border-forest-800 shadow-soft"
                    : "bg-sand-50 dark:bg-forest-950 text-forest-900 dark:text-sand-200 border-sand-200 dark:border-forest-700 hover:bg-sand-100"
                }`}
              >
                {isTh ? opt.labelTh : opt.labelEn}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleRecommend}
          disabled={loading}
          className="w-full h-12 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 font-semibold flex items-center justify-center gap-2 shadow-soft transition-all disabled:opacity-50"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>{isTh ? "กำลังจัดเซ็ตที่ดีที่สุด..." : "Curating best bundles..."}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>{isTh ? "คำนวณเซ็ตแนะนำ" : "Recommend Bundles"}</span>
            </>
          )}
        </button>
      </div>

      {/* Bundles Display */}
      {bundles.length > 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bundles.map((bundle, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-forest-900 rounded-3xl p-6 border border-sand-200 dark:border-forest-800 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-sand-200 dark:border-forest-800">
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {bundle.highlight}
                    </span>
                    <span className="text-lg font-bold text-forest-950 dark:text-sand-50">
                      ฿{bundle.totalPriceThb.toLocaleString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-forest-900 dark:text-sand-100 mt-3">
                    {bundle.tierName}
                  </h3>
                  <p className="text-xs text-sand-600 dark:text-sand-400 mt-1">
                    {bundle.tagline}
                  </p>

                  <div className="mt-4 space-y-2">
                    {bundle.items.map((item, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-sand-50 dark:bg-forest-950 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-forest-900 dark:text-sand-100">
                            {item.name}
                          </span>
                          <span className="block text-[11px] text-sand-500">
                            {item.note}
                          </span>
                        </div>
                        <span className="font-medium text-forest-700 dark:text-emerald-400">
                          ~฿{item.priceThb}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-sand-200/80 dark:border-forest-800">
                  <a
                    href="https://line.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors min-h-[44px]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isTh ? "ทักสั่งซื้อเซ็ตนี้ใน LINE" : "Inquire Set via LINE"}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { LayoutGrid, Compass, Sun, Shield, Sparkles, RefreshCw, CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useApp } from "@/lib/context/AppContext";
import type { SpacePlanResult } from "@/lib/ai/types";

export function SpacePlannerView() {
  const { locale } = useApp();
  const isTh = locale === "th";

  const [roomType, setRoomType] = useState("living_room");
  const [sunlight, setSunlight] = useState("bright_indirect");
  const [hasPets, setHasPets] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SpacePlanResult | null>(null);

  const roomOptions = [
    { id: "living_room", labelTh: "ห้องนั่งเล่น / โถงกลาง", labelEn: "Living Room" },
    { id: "bedroom", labelTh: "ห้องนอน (เน้นฟอกอากาศ)", labelEn: "Bedroom" },
    { id: "balcony", labelTh: "ระเบียงคอนโด (ทนแดด-ลม)", labelEn: "Condo Balcony" },
    { id: "office", labelTh: "โต๊ะทำงาน / ห้องทำงาน", labelEn: "Home Office" },
    { id: "bathroom", labelTh: "ห้องน้ำ (ชอบความชื้น)", labelEn: "Bathroom" },
  ];

  const lightOptions = [
    { id: "bright_indirect", labelTh: "แสงแดดรำไรผ่านม่าน (สว่างนุ่มนวล)", labelEn: "Bright Indirect Light" },
    { id: "full_sun", labelTh: "แดดส่องตรงครึ่งวันขึ้นไป", labelEn: "Direct Full Sun" },
    { id: "low_light", labelTh: "แสงน้อย แสงไฟนีออน / ห่างหน้าต่าง", labelEn: "Low Light / Away from Window" },
  ];

  const handlePlan = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomType, sunlight, hasPets }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setResult(json.data);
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
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>{isTh ? "ผู้วางแผนจัดมุมต้นไม้" : "Garden Space Planner"}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-forest-950 dark:text-sand-50">
          {isTh ? "ออกแบบจัดมุมต้นไม้ตามพื้นที่และทิศแสง" : "Design Your Green Living Corner"}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-forest-600 dark:text-sand-300 max-w-xl mx-auto">
          {isTh
            ? "เลือกประเภทห้องและสภาพแสง AI จะจับคู่พันธุ์ไม้ที่โตได้ดีที่สุดพร้อมจุดจัดวางสวยงาม"
            : "Select your room type and lighting condition to discover matching species that will thrive"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Room Type */}
        <div className="bg-white dark:bg-forest-900 rounded-2xl p-5 border border-sand-200 dark:border-forest-800 shadow-soft">
          <label className="block text-xs font-bold uppercase text-forest-700 dark:text-sand-300 mb-3 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-600" />
            {isTh ? "1. เลือกประเภทห้อง" : "1. Room Type"}
          </label>
          <div className="space-y-2">
            {roomOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRoomType(opt.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  roomType === opt.id
                    ? "bg-forest-800 text-sand-50 shadow-soft"
                    : "bg-sand-50 dark:bg-forest-950 text-forest-900 dark:text-sand-200 hover:bg-sand-100"
                }`}
              >
                {isTh ? opt.labelTh : opt.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Sunlight */}
        <div className="bg-white dark:bg-forest-900 rounded-2xl p-5 border border-sand-200 dark:border-forest-800 shadow-soft">
          <label className="block text-xs font-bold uppercase text-forest-700 dark:text-sand-300 mb-3 flex items-center gap-1.5">
            <Sun className="w-4 h-4 text-amber-500" />
            {isTh ? "2. สภาพแสงแดด" : "2. Light Level"}
          </label>
          <div className="space-y-2">
            {lightOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSunlight(opt.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  sunlight === opt.id
                    ? "bg-forest-800 text-sand-50 shadow-soft"
                    : "bg-sand-50 dark:bg-forest-950 text-forest-900 dark:text-sand-200 hover:bg-sand-100"
                }`}
              >
                {isTh ? opt.labelTh : opt.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Options & Action */}
        <div className="bg-white dark:bg-forest-900 rounded-2xl p-5 border border-sand-200 dark:border-forest-800 shadow-soft flex flex-col justify-between">
          <div>
            <label className="block text-xs font-bold uppercase text-forest-700 dark:text-sand-300 mb-3 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-emerald-600" />
              {isTh ? "3. เงื่อนไขเพิ่มเติม" : "3. Preferences"}
            </label>
            <label className="flex items-center gap-3 p-3 rounded-xl bg-sand-50 dark:bg-forest-950 cursor-pointer">
              <input
                type="checkbox"
                checked={hasPets}
                onChange={(e) => setHasPets(e.target.checked)}
                className="w-4 h-4 text-forest-600 rounded focus:ring-forest-500"
              />
              <span className="text-xs sm:text-sm font-medium text-forest-900 dark:text-sand-100">
                {isTh ? "มีสัตว์เลี้ยง (หมา/แมว) คัดเฉพาะพันธุ์ปลอดภัย" : "Pet-friendly only (dog/cat safe)"}
              </span>
            </label>
          </div>

          <button
            type="button"
            onClick={handlePlan}
            disabled={loading}
            className="w-full h-12 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 font-semibold flex items-center justify-center gap-2 shadow-soft transition-all disabled:opacity-50 mt-4"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{isTh ? "กำลังจัดมุมต้นไม้..." : "Calculating placements..."}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{isTh ? "สร้างแผนจัดมุมต้นไม้" : "Generate Space Plan"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Plan Results */}
      {result && (
        <div className="bg-white dark:bg-forest-900 rounded-3xl p-6 sm:p-8 border border-sand-200 dark:border-forest-800 shadow-soft space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sand-200 dark:border-forest-800 gap-2">
            <div>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                {isTh ? "แผนผังแนะนำ" : "Tailored Plan"}
              </span>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-forest-950 dark:text-sand-50">
                {result.roomSummary}
              </h2>
            </div>
            <div className="text-xs text-sand-600 dark:text-sand-400">
              {result.lightAssessment}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {result.placements.map((p, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-sand-50 dark:bg-forest-950 border border-sand-200 dark:border-forest-800 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-forest-200 dark:bg-forest-800 text-forest-800 dark:text-sand-200">
                    {p.suggestedZone}
                  </span>
                  <h3 className="text-base font-bold text-forest-900 dark:text-sand-100 mt-2">
                    {p.speciesNameTh}
                  </h3>
                  <p className="text-xs text-sand-600 dark:text-sand-400 mt-1">
                    {p.stylingTip}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-sand-200/80 dark:border-forest-800 flex items-center justify-between">
                  <span className="text-[11px] text-forest-700 dark:text-emerald-400 font-medium">
                    {p.potRecommendation}
                  </span>
                  <Link
                    href={`/plants/${p.speciesSlug}`}
                    className="text-xs font-semibold text-forest-800 dark:text-sand-200 hover:text-emerald-600 flex items-center gap-1"
                  >
                    <span>{isTh ? "ดูต้นนี้" : "View"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

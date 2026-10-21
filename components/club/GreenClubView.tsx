"use client";

import React, { useState, useEffect } from "react";
import { Award, Sprout, Sparkles, CheckCircle2, Gift, ShieldCheck, ArrowRight } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

export function GreenClubView() {
  const { locale, user } = useApp();
  const isTh = locale === "th";

  const [points, setPoints] = useState(120);
  const [tier, setTier] = useState<"sprout" | "leaf" | "blooming" | "canopy">("leaf");
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/club")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setPoints(json.data.totalPoints ?? 120);
          setTier(json.data.tier || "leaf");
        }
      })
      .catch(() => {});
  }, []);

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/club", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "daily_care_checkin", points: 15 }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setPoints(json.data.totalPoints);
        setTier(json.data.tier);
        setCheckedInToday(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const tierLabels = {
    sprout: { th: "ต้นกล้า (Sprout)", en: "Sprout Member", next: 100 },
    leaf: { th: "ใบเขียว (Leaf)", en: "Leaf Member", next: 300 },
    blooming: { th: "ผลิบาน (Blooming)", en: "Blooming Member", next: 600 },
    canopy: { th: "ร่มเงาพฤกษา (Canopy)", en: "Canopy Elite", next: 1000 },
  };

  const nextTierGoal = tierLabels[tier]?.next || 300;
  const progressPercent = Math.min(100, Math.round((points / nextTierGoal) * 100));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-3">
          <Award className="w-3.5 h-3.5" />
          <span>Green Club Loyalty</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-forest-950 dark:text-sand-50">
          {isTh ? "คลับสะสมแต้มคนรักต้นไม้" : "TreeForLife Green Club"}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-forest-600 dark:text-sand-300 max-w-xl mx-auto">
          {isTh
            ? "สะสมแต้มความใส่ใจจากการรดน้ำตรงเวลาและสนับสนุนร้าน แลกรับสิทธิพิเศษมากมาย"
            : "Earn care streak points by keeping your plants thriving and unlock exclusive nursery perks"}
        </p>
      </div>

      {/* Points Card */}
      <div className="bg-gradient-to-br from-forest-800 to-forest-950 text-sand-50 rounded-3xl p-6 sm:p-10 shadow-soft mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-forest-700 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              {isTh ? "ระดับสมาชิกปัจจุบัน" : "Current Membership Tier"}
            </span>
            <div className="text-2xl sm:text-3xl font-serif font-bold mt-1">
              {isTh ? tierLabels[tier]?.th : tierLabels[tier]?.en}
            </div>
          </div>

          <div className="text-right sm:text-right">
            <span className="text-xs text-sand-300 block">
              {isTh ? "แต้มสะสมทั้งหมด" : "Total Green Points"}
            </span>
            <span className="text-3xl sm:text-4xl font-serif font-bold text-emerald-400">
              {points.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-sand-300 mb-2">
            <span>{isTh ? `ความคืบหน้าระดับถัดไป (${points}/${nextTierGoal} แต้ม)` : `Next Tier Progress (${points}/${nextTierGoal})`}</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-3 bg-forest-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Check-in CTA */}
        <div className="mt-8 pt-6 border-t border-forest-700/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-sand-200">
            {isTh
              ? "เช็กชื่อดูแลต้นไม้วันนี้ รับคะแนนสะสมทันที +15 แต้ม"
              : "Complete daily plant care check-in today to earn +15 points"}
          </div>
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={checkedInToday || loading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-forest-700 text-forest-950 font-bold text-xs sm:text-sm transition-all shadow-soft min-h-[44px]"
          >
            {checkedInToday ? (
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                {isTh ? "เช็กอินวันนี้แล้ว" : "Checked-in Today"}
              </span>
            ) : (
              <span>{isTh ? "กดรับ +15 แต้มวันนี้" : "Claim +15 Points"}</span>
            )}
          </button>
        </div>
      </div>

      {/* Perks Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-forest-900 rounded-2xl p-5 border border-sand-200 dark:border-forest-800 shadow-soft">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3">
            <Sprout className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-forest-900 dark:text-sand-100">
            {isTh ? "สิทธิ์ปรึกษาหมอต้นไม้ AI ฟรี" : "Free AI Plant Doctor Scans"}
          </h3>
          <p className="text-xs text-sand-600 dark:text-sand-400 mt-1">
            {isTh ? "อัปเกรดโควตาตรวจโรคพืชไม่จำกัดสำหรับสมาชิกผลิบานขึ้นไป" : "Extended disease diagnostic scan quotas each month"}
          </p>
        </div>

        <div className="bg-white dark:bg-forest-900 rounded-2xl p-5 border border-sand-200 dark:border-forest-800 shadow-soft">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-3">
            <Gift className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-forest-900 dark:text-sand-100">
            {isTh ? "ส่วนลดดินปลูกและกระถาง" : "Nursery Supplies Discounts"}
          </h3>
          <p className="text-xs text-sand-600 dark:text-sand-400 mt-1">
            {isTh ? "ใช้แต้มแลกรับดินปลูกสูตรพิเศษฟรีเมื่อสั่งซื้อต้นไม้ที่ร้าน" : "Redeem points for complimentary organic nursery soil mixes"}
          </p>
        </div>

        <div className="bg-white dark:bg-forest-900 rounded-2xl p-5 border border-sand-200 dark:border-forest-800 shadow-soft">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400 flex items-center justify-center mb-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-forest-900 dark:text-sand-100">
            {isTh ? "สิทธิ์เลือกไม้ด่างหายากก่อนใคร" : "Early Access Rare Plant Drops"}
          </h3>
          <p className="text-xs text-sand-600 dark:text-sand-400 mt-1">
            {isTh ? "สิทธิ์เข้าดูแคตตาล็อกไม้สะสมก่อนเปิดขายสาธารณะ 24 ชม." : "24-hour early booking window for rare boutique species"}
          </p>
        </div>
      </div>
    </div>
  );
}

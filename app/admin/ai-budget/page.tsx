"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, ShieldAlert, DollarSign, Activity, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { AiBudgetStatus } from "@/lib/ai/budget";

export default function AdminAiBudgetPage() {
  const [status, setStatus] = useState<AiBudgetStatus | null>(null);
  const [budgetInput, setBudgetInput] = useState("1000");
  const [killSwitch, setKillSwitch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/ai-budget")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setStatus(json.data);
          setBudgetInput(String(json.data.monthlyBudgetThb));
          setKillSwitch(json.data.isKillSwitchActive);
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/ai-budget", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthlyBudgetThb: Number(budgetInput),
          isKillSwitchActive: killSwitch,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setStatus(json.data);
        setMessage("บันทึกการตั้งค่างบประมาณ AI เรียบร้อยแล้ว");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin"
          className="p-2 rounded-xl border border-sand-300 dark:border-forest-700 hover:bg-sand-100 text-forest-700 dark:text-sand-300 transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-bold text-forest-950 dark:text-sand-50">
            ระบบควบคุมงบประมาณ AI (AI Cost & Kill Switch)
          </h1>
          <p className="text-sm text-sand-600 dark:text-sand-400">
            กำหนดเพดานค่าใช้จ่ายรายเดือนเพื่อป้องกันงบบานปลายตามหลักการ P5
          </p>
        </div>
      </div>

      {status && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-forest-900 p-5 rounded-2xl border border-sand-200 dark:border-forest-800 shadow-soft">
            <span className="text-xs uppercase font-semibold text-sand-500 block mb-1">
              งบประมาณเดือนนี้
            </span>
            <span className="text-2xl font-bold text-forest-900 dark:text-sand-50">
              ฿{status.monthlyBudgetThb.toLocaleString()}
            </span>
          </div>

          <div className="bg-white dark:bg-forest-900 p-5 rounded-2xl border border-sand-200 dark:border-forest-800 shadow-soft">
            <span className="text-xs uppercase font-semibold text-sand-500 block mb-1">
              ค่าใช้จ่ายสะสมเดือนนี้
            </span>
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              ฿{status.currentMonthCostThb.toFixed(2)} ({status.percentUsed}%)
            </span>
          </div>

          <div className="bg-white dark:bg-forest-900 p-5 rounded-2xl border border-sand-200 dark:border-forest-800 shadow-soft">
            <span className="text-xs uppercase font-semibold text-sand-500 block mb-1">
              คำขอทั้งหมดเดือนนี้
            </span>
            <span className="text-2xl font-bold text-forest-900 dark:text-sand-50">
              {status.totalRequestsThisMonth.toLocaleString()} ครั้ง
            </span>
          </div>
        </div>
      )}

      {/* Config Form */}
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-forest-900 rounded-3xl p-6 sm:p-8 border border-sand-200 dark:border-forest-800 shadow-soft space-y-6"
      >
        <div>
          <label className="block text-sm font-bold text-forest-900 dark:text-sand-100 mb-1">
            เพดานงบประมาณ AI รายเดือน (บาท)
          </label>
          <p className="text-xs text-sand-500 mb-2">
            เมื่อยอดเงินถึงเพดานนี้ ระบบจะปิดการเรียกโมเดลอัตโนมัติและแสดงปุ่มให้ทัก LINE ร้านแทน
          </p>
          <input
            type="number"
            min="100"
            max="50000"
            step="50"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            className="w-full sm:w-64 h-12 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm font-semibold"
          />
        </div>

        <div className="pt-4 border-t border-sand-200 dark:border-forest-800">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={killSwitch}
              onChange={(e) => setKillSwitch(e.target.checked)}
              className="w-5 h-5 mt-0.5 text-rose-600 rounded focus:ring-rose-500"
            />
            <div>
              <span className="text-sm font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                สวิตช์ตัดการทำงานฉุกเฉิน (AI Emergency Kill Switch)
              </span>
              <p className="text-xs text-sand-500 mt-0.5">
                เมื่อเปิดใช้งาน ฟีเจอร์ AI ทั้งหมด (แชท, หมอต้นไม้, จัดมุมห้อง) จะหยุดทำงานทันทีและส่งลูกค้าเข้า LINE โดยตรง
              </p>
            </div>
          </label>
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 font-semibold text-sm flex items-center gap-2 shadow-soft transition-all min-h-[44px]"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}</span>
        </button>
      </form>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { ClipboardList, Phone, MessageCircle, Clock, CheckCircle2, ChevronRight, Save } from "lucide-react";
import type { Quote } from "@/db/schema";

export function AdminQuotesClient({ initialQuotes }: { initialQuotes: Quote[] }) {
  const [quotes, setQuotes] = useState<Quote[]>(initialQuotes);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(initialQuotes[0] || null);
  const [adminNotes, setAdminNotes] = useState(selectedQuote?.adminNotes || "");
  const [status, setStatus] = useState(selectedQuote?.status || "pending");
  const [saving, setSaving] = useState(false);

  const handleSelect = (q: Quote) => {
    setSelectedQuote(q);
    setAdminNotes(q.adminNotes || "");
    setStatus(q.status);
  };

  const handleUpdate = async () => {
    if (!selectedQuote) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/quotes/${selectedQuote.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setQuotes(quotes.map((q) => (q.id === selectedQuote.id ? json.data : q)));
        setSelectedQuote(json.data);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between pb-6 border-b border-sand-200 dark:border-forest-800 mb-8">
        <div>
          <h1 className="text-2xl font-serif font-bold text-forest-950 dark:text-sand-50">
            คำขอใบเสนอราคาจัดสวน ({quotes.length})
          </h1>
          <p className="text-sm text-sand-600 dark:text-sand-400">
            ระบบติดตามและประเมินราคาจัดสวนระเบียง/บ้านของลูกค้าหน้าร้าน
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* List */}
        <div className="md:col-span-1 space-y-3">
          {quotes.length === 0 ? (
            <div className="p-8 text-center text-sm text-sand-500 bg-white dark:bg-forest-900 rounded-2xl border border-sand-200 dark:border-forest-800">
              ยังไม่มีคำขอใบเสนอราคา
            </div>
          ) : (
            quotes.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => handleSelect(q)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  selectedQuote?.id === q.id
                    ? "bg-forest-800 text-sand-50 border-forest-800 shadow-soft"
                    : "bg-white dark:bg-forest-900 text-forest-900 dark:text-sand-100 border-sand-200 dark:border-forest-800 hover:bg-sand-50"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm">{q.customerName}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      q.status === "pending"
                        ? "bg-amber-100 text-amber-800"
                        : q.status === "reviewed"
                        ? "bg-sky-100 text-sky-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {q.status}
                  </span>
                </div>
                <div className="text-xs opacity-80 flex items-center gap-2">
                  <span>{q.spaceType}</span>
                  <span>•</span>
                  <span>{q.budgetRange}</span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Detail */}
        {selectedQuote && (
          <div className="md:col-span-2 bg-white dark:bg-forest-900 rounded-3xl p-6 sm:p-8 border border-sand-200 dark:border-forest-800 shadow-soft space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-sand-200 dark:border-forest-800">
              <div>
                <span className="text-xs uppercase tracking-wider text-sand-500">
                  รายละเอียดคำขอ
                </span>
                <h2 className="text-xl font-bold text-forest-950 dark:text-sand-50">
                  {selectedQuote.customerName}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${selectedQuote.phone}`}
                  className="p-2.5 rounded-xl bg-sand-100 dark:bg-forest-800 text-forest-800 dark:text-sand-200 hover:bg-sand-200"
                  title="โทรออก"
                >
                  <Phone className="w-4 h-4" />
                </a>
                {selectedQuote.lineId && (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
                    LINE: {selectedQuote.lineId}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-sand-50 dark:bg-forest-950">
                <span className="text-sand-500 block text-xs">ประเภทพื้นที่</span>
                <span className="font-bold text-forest-900 dark:text-sand-100">{selectedQuote.spaceType}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-sand-50 dark:bg-forest-950">
                <span className="text-sand-500 block text-xs">งบประมาณ</span>
                <span className="font-bold text-forest-900 dark:text-sand-100">{selectedQuote.budgetRange} บาท</span>
              </div>
              <div className="p-3.5 rounded-xl bg-sand-50 dark:bg-forest-950">
                <span className="text-sand-500 block text-xs">ขนาดพื้นที่</span>
                <span className="font-bold text-forest-900 dark:text-sand-100">{selectedQuote.approxDimensions || "-"}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-sand-50 dark:bg-forest-950">
                <span className="text-sand-500 block text-xs">ทิศทางแสงแดด</span>
                <span className="font-bold text-forest-900 dark:text-sand-100">{selectedQuote.sunlightDirection || "-"}</span>
              </div>
            </div>

            {selectedQuote.notes && (
              <div className="p-4 rounded-xl bg-sand-50 dark:bg-forest-950 text-xs sm:text-sm text-forest-900 dark:text-sand-100">
                <span className="font-bold block mb-1">บันทึกความต้องการของลูกค้า:</span>
                <p className="whitespace-pre-wrap">{selectedQuote.notes}</p>
              </div>
            )}

            {/* Admin Management */}
            <div className="pt-4 border-t border-sand-200 dark:border-forest-800 space-y-4">
              <h3 className="text-sm font-bold text-forest-950 dark:text-sand-50">
                การจัดการสถานะและบันทึกของร้าน
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-sand-600 mb-1">สถานะ</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full h-11 px-3 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-xs sm:text-sm"
                  >
                    <option value="pending">pending (รอดำเนินการ)</option>
                    <option value="reviewed">reviewed (ติดต่อแล้ว/กำลังทำแบบ)</option>
                    <option value="quoted">quoted (ส่งใบเสนอราคาแล้ว)</option>
                    <option value="closed">closed (ปิดงานแล้ว)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-sand-600 mb-1">บันทึกภายในของร้าน</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="พิมพ์บันทึกนัดหมาย หรือรายการพืชที่นำเสนอ..."
                  className="w-full p-3 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-xs sm:text-sm"
                />
              </div>

              <button
                type="button"
                onClick={handleUpdate}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-soft transition-all"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "กำลังบันทึก..." : "บันทึกการอัปเดต"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

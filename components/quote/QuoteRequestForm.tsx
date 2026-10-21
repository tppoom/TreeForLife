"use client";

import React, { useState } from "react";
import { ClipboardList, CheckCircle2, MessageCircle, ExternalLink, ArrowRight, Home, Building2, Trees } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";

export function QuoteRequestForm() {
  const { locale } = useApp();
  const isTh = locale === "th";

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [lineId, setLineId] = useState("");
  const [spaceType, setSpaceType] = useState("balcony");
  const [budgetRange, setBudgetRange] = useState("15000-50000");
  const [approxDimensions, setApproxDimensions] = useState("");
  const [sunlightDirection, setSunlightDirection] = useState("east");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const spaceOptions = [
    { id: "balcony", labelTh: "ระเบียงคอนโด / ทาวน์โฮม", labelEn: "Condo Balcony", icon: Building2 },
    { id: "indoor", labelTh: "ภายในบ้าน / โถงรับแขก", labelEn: "Indoor / Living Space", icon: Home },
    { id: "courtyard", labelTh: "สวนหน้าบ้าน / คอร์ทยาร์ด", labelEn: "Courtyard / Ground Garden", icon: Trees },
  ];

  const budgetOptions = [
    { id: "<5000", label: "ต่ำกว่า 5,000 บาท" },
    { id: "5000-15000", label: "5,000 - 15,000 บาท" },
    { id: "15000-50000", label: "15,000 - 50,000 บาท" },
    { id: ">50000", label: "50,000 บาทขึ้นไป (จัดสวนเต็มรูปแบบ)" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) {
      setError(isTh ? "กรุณากรอกชื่อและเบอร์โทรศัพท์ที่ติดต่อได้" : "Please provide your name and phone number.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          lineId,
          spaceType,
          budgetRange,
          approxDimensions,
          sunlightDirection,
          notes,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setSubmitted(true);
      } else {
        setError(json.error || "เกิดข้อผิดพลาดในการส่งข้อมูล");
      }
    } catch {
      setError("ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-forest-950 dark:text-sand-50">
          {isTh ? "ส่งคำขอใบเสนอราคาเรียบร้อยแล้ว!" : "Quote Request Received!"}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-sand-700 dark:text-sand-300">
          {isTh
            ? "ทีมงานเรือนเพาะชำ TreeForLife จะทำการติดต่อกลับภายใน 24 ชม. พร้อมสรุปรายการพันธุ์ไม้และภาพร่างแนวคิดเบื้องต้น"
            : "Our nursery landscape team will reach out within 24 hours with conceptual plant recommendations and estimates."}
        </p>

        <div className="mt-8 pt-6 border-t border-sand-200 dark:border-forest-800 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="https://line.me"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-soft min-h-[44px]"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{isTh ? "ทักเร่งด่วนใน LINE ทันที" : "Expedite on LINE"}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-3">
          <ClipboardList className="w-3.5 h-3.5" />
          <span>{isTh ? "บริการออกแบบและจัดสวน" : "Landscape & Balcony Design"}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-forest-950 dark:text-sand-50">
          {isTh ? "ขอใบเสนอราคาจัดสวนระเบียงและพื้นที่สีเขียว" : "Request Custom Landscape Quote"}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-forest-600 dark:text-sand-300 max-w-xl mx-auto">
          {isTh
            ? "กรอกรายละเอียดพื้นที่ ทีมผู้เชี่ยวชาญของร้านจะคัดพันธุ์ไม้ที่ทนทานและดูแลระยะยาวได้จริง"
            : "Share your space details to receive tailored plant proposals suited for Bangkok climates"}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-forest-900 rounded-3xl p-6 sm:p-10 border border-sand-200 dark:border-forest-800 shadow-soft space-y-8"
      >
        {/* Space Type Selector */}
        <div>
          <label className="block text-sm font-bold text-forest-900 dark:text-sand-100 mb-3">
            {isTh ? "1. พื้นที่ที่ต้องการจัดวางต้นไม้" : "1. Space Type"}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {spaceOptions.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSpaceType(opt.id)}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all min-h-[90px] ${
                    spaceType === opt.id
                      ? "bg-forest-800 text-sand-50 border-forest-800 shadow-soft"
                      : "bg-sand-50 dark:bg-forest-950 text-forest-900 dark:text-sand-200 border-sand-200 dark:border-forest-700 hover:bg-sand-100"
                  }`}
                >
                  <Icon className="w-5 h-5 mb-2 text-emerald-500" />
                  <span className="text-xs sm:text-sm font-semibold">
                    {isTh ? opt.labelTh : opt.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget & Dimensions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1.5">
              {isTh ? "2. งบประมาณที่ตั้งไว้" : "2. Target Budget"}
            </label>
            <select
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full h-12 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
            >
              {budgetOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1.5">
              {isTh ? "ขนาดพื้นที่โดยประมาณ (กว้าง x ยาว)" : "Approx Dimensions (Width x Length)"}
            </label>
            <input
              type="text"
              value={approxDimensions}
              onChange={(e) => setApproxDimensions(e.target.value)}
              placeholder={isTh ? "เช่น 2 x 4 เมตร, หรือระเบียงคอนโด 5 ตร.ม." : "e.g. 2 x 4 m, or 6 sq.m."}
              className="w-full h-12 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-4 pt-4 border-t border-sand-200 dark:border-forest-800">
          <h3 className="text-sm font-bold text-forest-900 dark:text-sand-100">
            {isTh ? "3. ข้อมูลสำหรับติดต่อกลับ" : "3. Contact Details"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1">
                {isTh ? "ชื่อผู้ติดต่อ *" : "Full Name *"}
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={isTh ? "เช่น คุณสมชาย" : "Your name"}
                className="w-full h-12 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1">
                {isTh ? "เบอร์โทรศัพท์ *" : "Phone Number *"}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08X-XXX-XXXX"
                className="w-full h-12 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1">
              {isTh ? "LINE ID (เพื่อให้ส่งภาพแบบและใบเสนอราคาได้สะดวก)" : "LINE ID (for quote document delivery)"}
            </label>
            <input
              type="text"
              value={lineId}
              onChange={(e) => setLineId(e.target.value)}
              placeholder="@line_id"
              className="w-full h-12 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
          </div>
        </div>

        {/* Additional Notes */}
        <div>
          <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1">
            {isTh ? "รายละเอียดเพิ่มเติม / สไตล์ที่ชอบ / ข้อจำกัดเรื่องแดดหรือลม" : "Additional preferences, sunlight, wind conditions"}
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={isTh ? "เช่น อยากได้ต้นไม้ช่วยบังสายตา, เลี้ยงสัตว์เลี้ยง, ลมแรงชั้นสูง" : "e.g. Privacy screening foliage, strong balcony winds"}
            className="w-full p-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
          />
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 font-semibold flex items-center justify-center gap-2 shadow-soft transition-all disabled:opacity-50"
        >
          {loading ? (
            <span>{isTh ? "กำลังส่งข้อมูล..." : "Submitting..."}</span>
          ) : (
            <>
              <span>{isTh ? "ส่งคำขอใบเสนอราคา" : "Submit Quote Request"}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

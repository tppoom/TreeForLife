"use client";

import React, { useState } from "react";
import { Stethoscope, Upload, CheckCircle2, AlertTriangle, ShieldAlert, Sparkles, MessageCircle, ExternalLink, RefreshCw, X } from "lucide-react";
import { useApp } from "@/lib/context/AppContext";
import type { DoctorResponseResult } from "@/lib/ai/doctor";

export function PlantDoctorView() {
  const { locale } = useApp();
  const isTh = locale === "th";

  const [photos, setPhotos] = useState<string[]>([]);
  const [plantNickname, setPlantNickname] = useState("");
  const [duration, setDuration] = useState("2-3 วันที่ผ่านมา");
  const [isSpreading, setIsSpreading] = useState("เริ่มลามไปยังใบข้างเคียง");
  const [recentChanges, setRecentChanges] = useState("รดน้ำบ่อยขึ้นช่วงอากาศร้อน");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DoctorResponseResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Read and compress file to data URL
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 1024;
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.85);

        setPhotos((prev) => [...prev.slice(0, 2), compressedBase64]);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDiagnose = async () => {
    if (photos.length === 0) {
      setError(isTh ? "กรุณาถ่ายหรืออัปโหลดรูปภาพใบไม้อย่างน้อย 1 รูปครับ" : "Please upload at least 1 photo.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/ai/doctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photos,
          plantNickname,
          duration,
          isSpreading,
          recentChanges,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setResult(json.data);
      } else {
        setError(json.error || (isTh ? "เกิดข้อผิดพลาดในการวิเคราะห์ กรุณาลองใหม่อีกครั้ง" : "Analysis failed, please try again."));
      }
    } catch {
      setError(isTh ? "ไม่สามารถเชื่อมต่อระบบได้ กรุณาลองใหม่อีกครั้ง" : "Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-3">
          <Stethoscope className="w-3.5 h-3.5" />
          <span>{isTh ? "คลินิกหมอต้นไม้อัจฉริยะ" : "AI Plant Doctor Clinic"}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-forest-950 dark:text-sand-50">
          {isTh ? "ตรวจวินิจฉัยโรคพืชจากภาพถ่าย" : "Plant Health Diagnosis from Photos"}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-forest-600 dark:text-sand-300 max-w-xl mx-auto">
          {isTh
            ? "ถ่ายภาพใบที่มีอาการผิดปกติ ตอบคำถาม 3 ข้อสั้นๆ รับคำแนะนำการรักษาทันที"
            : "Upload photo of struggling leaves and answer 3 short questions for immediate care advice"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Input Column */}
        <div className="bg-white dark:bg-forest-900 rounded-3xl p-6 border border-sand-200 dark:border-forest-800 shadow-soft space-y-6">
          {/* Photo upload zone */}
          <div>
            <label className="block text-sm font-semibold text-forest-900 dark:text-sand-100 mb-2">
              {isTh ? "1. รูปถ่ายใบหรือต้นไม้ที่มีอาการ" : "1. Photos of Affected Plant"}
            </label>

            {photos.length > 0 ? (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {photos.map((p, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-sand-300 dark:border-forest-700">
                    <img src={p} alt="Uploaded leaf" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos(photos.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white hover:bg-black"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {photos.length < 3 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-sand-300 dark:border-forest-700 flex flex-col items-center justify-center cursor-pointer hover:bg-sand-50 dark:hover:bg-forest-800/40 transition-colors">
                    <Upload className="w-5 h-5 text-sand-500" />
                    <span className="text-[11px] text-sand-600 mt-1">{isTh ? "+ เพิ่มรูป" : "+ Add"}</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                )}
              </div>
            ) : (
              <label className="w-full border-2 border-dashed border-sand-300 dark:border-forest-700 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-sand-50/70 dark:hover:bg-forest-800/30 transition-colors min-h-[140px]">
                <div className="w-12 h-12 rounded-full bg-forest-100 dark:bg-forest-800 flex items-center justify-center text-forest-700 dark:text-sand-100 mb-2">
                  <Upload className="w-6 h-6" />
                </div>
                <span className="text-sm font-medium text-forest-900 dark:text-sand-100">
                  {isTh ? "คลิกถ่ายภาพหรือเลือกรูปจากเครื่อง" : "Take photo or upload image"}
                </span>
                <span className="text-xs text-sand-500 mt-1">
                  {isTh ? "แนะนำถ่ายโคลสอัพบริเวณรอยด่างหรือจุดไหม้ (สูงสุด 3 รูป)" : "Close-up of affected leaf recommended (max 3)"}
                </span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            )}
          </div>

          {/* 3 Questions */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1">
                {isTh ? "ชื่อหรือชนิดของต้นไม้ (ถ้าทราบ)" : "Plant name / species (optional)"}
              </label>
              <input
                type="text"
                value={plantNickname}
                onChange={(e) => setPlantNickname(e.target.value)}
                placeholder={isTh ? "เช่น มอนสเตอร่า, ยางอินเดีย" : "e.g. Monstera, Ficus"}
                className="w-full h-11 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1">
                {isTh ? "เริ่มสังเกตเห็นอาการมานานเท่าไร?" : "How long have you noticed this?"}
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
              >
                <option value="เพิ่งเห็นวันนี้">{isTh ? "เพิ่งเห็นวันนี้ (1 วัน)" : "Just noticed today"}</option>
                <option value="2-3 วันที่ผ่านมา">{isTh ? "2-3 วันที่ผ่านมา" : "Past 2-3 days"}</option>
                <option value="ประมาณ 1-2 สัปดาห์">{isTh ? "ประมาณ 1-2 สัปดาห์" : "1-2 weeks"}</option>
                <option value="มากกว่า 1 เดือน">{isTh ? "มากกว่า 1 เดือน" : "More than a month"}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-800 dark:text-sand-300 mb-1">
                {isTh ? "อาการกำลังลุกลามหรือไม่?" : "Is the issue spreading?"}
              </label>
              <select
                value={isSpreading}
                onChange={(e) => setIsSpreading(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-sand-50 dark:bg-forest-950 border border-sand-300 dark:border-forest-700 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
              >
                <option value="เป็นแค่ใบเดียว ไม่ลาม">{isTh ? "เป็นแค่ใบเดียว ไม่ลาม" : "Only on single leaf"}</option>
                <option value="เริ่มลามไปยังใบข้างเคียง">{isTh ? "เริ่มลามไปยังใบข้างเคียง" : "Spreading to neighboring leaves"}</option>
                <option value="ใบร่วง/ยอดเน่า">{isTh ? "ใบร่วงหรือยอดเน่าแล้ว" : "Leaves dropping or stem softening"}</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleDiagnose}
            disabled={loading}
            className="w-full h-12 rounded-xl bg-forest-800 hover:bg-forest-900 text-sand-50 font-semibold flex items-center justify-center gap-2 shadow-soft transition-all disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{isTh ? "กำลังวิเคราะห์รอยโรค..." : "Analyzing plant health..."}</span>
              </>
            ) : (
              <>
                <Stethoscope className="w-4 h-4" />
                <span>{isTh ? "เริ่มตรวจวินิจฉัยโรคพืช" : "Run Diagnosis"}</span>
              </>
            )}
          </button>
        </div>

        {/* Results Column */}
        <div>
          {result ? (
            <div className="bg-white dark:bg-forest-900 rounded-3xl p-6 border border-emerald-200 dark:border-emerald-800/60 shadow-soft space-y-6 animate-fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-sand-200 dark:border-forest-800">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {isTh ? "ผลการตรวจสุขภาพ" : "Diagnosis Report"}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-medium">
                  {isTh ? `ความมั่นใจ ${result.diagnosis.confidenceScore}%` : `Confidence ${result.diagnosis.confidenceScore}%`}
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-forest-950 dark:text-sand-50">
                  {result.diagnosis.primaryDiagnosis}
                </h3>
              </div>

              {/* Likely Causes */}
              <div>
                <h4 className="text-xs font-semibold uppercase text-sand-600 dark:text-sand-400 mb-2">
                  {isTh ? "สาเหตุที่เป็นไปได้:" : "Likely Causes:"}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-forest-800 dark:text-sand-200">
                  {result.diagnosis.likelyCauses.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-600 dark:text-emerald-400 mt-0.5">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Actions */}
              <div className="p-4 rounded-2xl bg-sand-50 dark:bg-forest-950 border border-sand-200 dark:border-forest-800">
                <h4 className="text-xs font-bold uppercase text-forest-900 dark:text-sand-100 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  {isTh ? "ขั้นตอนการแก้ไขทันที:" : "Immediate Recovery Steps:"}
                </h4>
                <ol className="space-y-2 text-xs sm:text-sm text-forest-800 dark:text-sand-200">
                  {result.diagnosis.recommendedActions.map((a, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-forest-700 dark:text-emerald-400">{idx + 1}.</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Shop Handoff */}
              {result.handoff && (
                <div className="pt-2">
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col gap-2.5">
                    <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                      <ShieldAlert className="w-4 h-4 text-emerald-600" />
                      <span>{isTh ? `ส่งต่อคำปรึกษาให้ร้าน (รหัสอ้างอิง ${result.handoff.refCode})` : `Consultation Ref: ${result.handoff.refCode}`}</span>
                    </div>
                    <p className="text-xs text-sand-700 dark:text-sand-300">
                      {isTh
                        ? "หากไม่แน่ใจเรื่องการตัดแต่งหรือรากเน่า ส่งภาพให้ทีมงานเรือนเพาะชำช่วยวินิจฉัยผ่าน LINE ได้ฟรีครับ"
                        : "Send this diagnosis directly to our nursery team via LINE for personalized advice."}
                    </p>
                    <a
                      href={result.handoff.lineUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white text-xs sm:text-sm font-semibold transition-colors shadow-soft min-h-[44px]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{isTh ? "ส่งรูปให้ที่ร้านช่วยดูทาง LINE" : "Consult Nursery on LINE"}</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-sand-50/70 dark:bg-forest-900/40 rounded-3xl p-8 border border-dashed border-sand-300 dark:border-forest-800 text-center flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-14 h-14 rounded-2xl bg-forest-100 dark:bg-forest-800 text-forest-600 dark:text-sand-200 flex items-center justify-center mb-3">
                <Stethoscope className="w-7 h-7" />
              </div>
              <h3 className="text-base font-semibold text-forest-900 dark:text-sand-100">
                {isTh ? "ผลการวินิจฉัยจะปรากฏที่นี่" : "Diagnosis results will appear here"}
              </h3>
              <p className="text-xs text-sand-600 dark:text-sand-400 max-w-xs mt-1">
                {isTh ? "อัปโหลดภาพใบไม้ด้านซ้ายแล้วกดปุ่มเพื่อเริ่มตรวจรักษา" : "Upload leaf photos on the left and click Run Diagnosis"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

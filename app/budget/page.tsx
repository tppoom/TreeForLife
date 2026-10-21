import { Metadata } from "next";
import { BudgetRecommenderView } from "@/components/ai/BudgetRecommenderView";

export const metadata: Metadata = {
  title: "จัดเซ็ตต้นไม้ตามงบประมาณ | TreeForLife Budget Plant Bundler",
  description: "จัดแพ็กเกจต้นไม้ กระถาง และดินปลูกให้อยู่ในงบประมาณของคุณ พร้อมคำนวณราคาจริงจากแคตตาล็อกร้าน",
};

export default function BudgetPage() {
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <BudgetRecommenderView />
    </main>
  );
}

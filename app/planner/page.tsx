import { Metadata } from "next";
import { SpacePlannerView } from "@/components/ai/SpacePlannerView";

export const metadata: Metadata = {
  title: "ผู้วางแผนจัดมุมต้นไม้ในบ้าน | TreeForLife Space Planner",
  description: "จับคู่ตำแหน่งห้อง ทิศแสง และเงื่อนไขสัตว์เลี้ยง กับพันธุ์ไม้ที่เหมาะสมที่สุดเพื่อสร้างมุมสีเขียวสวยงาม",
};

export default function PlannerPage() {
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <SpacePlannerView />
    </main>
  );
}

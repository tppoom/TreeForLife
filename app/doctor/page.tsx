import { Metadata } from "next";
import { PlantDoctorView } from "@/components/ai/PlantDoctorView";

export const metadata: Metadata = {
  title: "คลินิกหมอต้นไม้อัจฉริยะ ตรวจโรคพืชจากภาพถ่าย | TreeForLife Doctor",
  description: "ถ่ายภาพใบไม้ที่มีอาการผิดปกติเพื่อตรวจวินิจฉัยโรคพืช สาเหตุ และแนวทางแก้ไข พร้อมปรึกษาทีมงานเรือนเพาะชำผ่าน LINE",
};

export default function DoctorPage() {
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <PlantDoctorView />
    </main>
  );
}

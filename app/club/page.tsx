import { Metadata } from "next";
import { GreenClubView } from "@/components/club/GreenClubView";

export const metadata: Metadata = {
  title: "Green Club คลับสะสมแต้มคนรักต้นไม้ | TreeForLife Loyalty",
  description: "สะสมแต้มความใส่ใจจากการดูแลต้นไม้ แลกรับสิทธิ์ตรวจโรคพืช AI ส่วนลดดินปลูก และสิทธิ์จองไม้สะสมหายากก่อนใคร",
};

export default function ClubPage() {
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <GreenClubView />
    </main>
  );
}

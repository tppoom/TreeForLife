import { Metadata } from "next";
import { CommunityView } from "@/components/community/CommunityView";

export const metadata: Metadata = {
  title: "คอมมูนิตี้คนรักต้นไม้ | TreeForLife Community",
  description: "พื้นที่แบ่งปันประสบการณ์การปลูกต้นไม้ อวดฟอร์มใบใหม่ และแลกเปลี่ยนเคล็ดลับการดูแลจากผู้เลี้ยงจริง",
};

export default function CommunityPage() {
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <CommunityView />
    </main>
  );
}

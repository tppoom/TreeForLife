import { Metadata } from "next";
import { AssistantChatView } from "@/components/ai/AssistantChatView";

export const metadata: Metadata = {
  title: "ผู้ช่วยต้นไม้อัจฉริยะ 24 ชม. | TreeForLife AI Assistant",
  description: "ปรึกษาปัญหาการดูแลต้นไม้ ตารางรดน้ำ โรคพืช และการจัดวางมุมบ้านด้วยผู้ช่วย AI อัจฉริยะเชื่อมต่อแคตตาล็อกร้าน",
};

export default function AssistantPage() {
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <AssistantChatView />
    </main>
  );
}

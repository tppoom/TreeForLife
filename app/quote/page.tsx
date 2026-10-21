import { Metadata } from "next";
import { QuoteRequestForm } from "@/components/quote/QuoteRequestForm";

export const metadata: Metadata = {
  title: "ขอใบเสนอราคาจัดสวนระเบียงและพื้นที่สีเขียว | TreeForLife Landscaping",
  description: "บริการออกแบบและจัดสวนระเบียงคอนโด คอร์ทยาร์ดบ้าน คัดพรรณไม้คุณภาพสูงปรับตามสภาพแสงและลมจริง",
};

export default function QuotePage() {
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <QuoteRequestForm />
    </main>
  );
}

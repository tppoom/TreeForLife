import { getAllQuotes } from "@/lib/services/quoteService";
import { AdminQuotesClient } from "@/components/admin/AdminQuotesClient";

export const metadata = {
  title: "จัดการคำขอใบเสนอราคาจัดสวน | TreeForLife Admin",
};

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const initialQuotes = await getAllQuotes();
  return (
    <main className="min-h-screen bg-sand-50 dark:bg-forest-950 transition-colors">
      <AdminQuotesClient initialQuotes={initialQuotes} />
    </main>
  );
}

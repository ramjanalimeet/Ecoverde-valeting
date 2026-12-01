import { isAuthenticated } from "@/lib/auth";
import { getDB } from "@/lib/db";
import Shell from "./Sidebar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Signed out: /login shows the sign-in screen (sub-pages redirect here themselves).
  if (!(await isAuthenticated())) return <>{children}</>;
  const db = await getDB();
  const row = db
    ? await db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'new'").first<{ n: number }>()
    : null;
  return <Shell newLeads={row?.n ?? 0}>{children}</Shell>;
}

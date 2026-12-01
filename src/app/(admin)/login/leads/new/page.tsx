import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { Icons } from "../../ui";
import LeadForm from "./LeadForm";

export const metadata = { title: "Add leads" };

export default async function NewLead({ searchParams }: { searchParams: Promise<{ mode?: string | string[] }> }) {
  await requireAuth();
  const bulk = (await searchParams).mode === "bulk";
  return (
    <div style={{ maxWidth: 680 }}>
      <Link className="back" href="/login/leads"><Icons.back width={16} height={16} /> All leads</Link>
      <div className="main__head">
        <h1>Add a lead</h1>
        <p className="main__hello">For enquiries that came by phone, WhatsApp or word of mouth.</p>
      </div>
      <div className="toolbar">
        <nav className="chips" aria-label="How to add leads">
          <Link href="/login/leads/new" aria-current={!bulk ? "true" : undefined}>One lead</Link>
          <Link href="/login/leads/new?mode=bulk" aria-current={bulk ? "true" : undefined}>Paste several</Link>
          <Link href="/login/leads/import">Import CSV file</Link>
        </nav>
      </div>
      <section className="panel">
        <LeadForm key={bulk ? "bulk" : "single"} bulk={bulk} />
      </section>
    </div>
  );
}

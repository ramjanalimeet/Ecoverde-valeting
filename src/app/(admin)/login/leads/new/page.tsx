import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import LeadForm from "./LeadForm";

export const metadata = { title: "Add leads" };

export default async function NewLead({ searchParams }: { searchParams: Promise<{ mode?: string | string[] }> }) {
  await requireAuth();
  const bulk = (await searchParams).mode === "bulk";
  return (
    <div className="lead-entry">
      <Link className="back" href="/login/leads">← All Leads</Link>
      <div className="main__head"><h1>Add New</h1></div>
      <nav className="chips lead-entry__modes" aria-label="How to add leads">
        <Link href="/login/leads/new" aria-current={!bulk ? "true" : undefined}>Single lead</Link>
        <Link href="/login/leads/new?mode=bulk" aria-current={bulk ? "true" : undefined}>Bulk import</Link>
      </nav>
      <section className="panel">
        <LeadForm key={bulk ? "bulk" : "single"} bulk={bulk} />
      </section>
    </div>
  );
}

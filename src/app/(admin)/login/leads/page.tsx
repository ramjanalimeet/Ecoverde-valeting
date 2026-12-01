import { requireAuth } from "@/lib/auth";
import Link from "next/link";
import { getDB, STATUSES, type Booking } from "@/lib/db";
import { DbMissing, RequestRows } from "../ui";

type RequestSearchParams = Record<string, string | string[] | undefined>;

const PAGE = 25;

export const metadata = { title: "All Leads" };

export default async function Leads({ searchParams }: { searchParams: Promise<RequestSearchParams> }) {
  await requireAuth();
  const sp = await searchParams;
  const db = await getDB();
  if (!db) return <DbMissing />;

  const path = "/login/leads";
  const param = (name: string) => typeof sp[name] === "string" ? sp[name] : undefined;
  const status = STATUSES.find((item) => item.value === param("status"))?.value ?? "";
  const q = (param("q") ?? "").trim().slice(0, 80);
  const service = (param("service") ?? "").slice(0, 120);
  const period = [7, 30, 90].find((days) => String(days) === param("period"));
  const source = param("source") === "csv" ? "csv" : "";
  const requestedPage = Number(param("page"));
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;

  const where: string[] = [];
  const binds: unknown[] = [];
  if (status) {
    where.push("status = ?");
    binds.push(status);
  }
  if (q) {
    where.push("(name LIKE ? OR phone LIKE ? OR email LIKE ? OR car LIKE ? OR address LIKE ? OR service_label LIKE ?)");
    binds.push(...Array(6).fill(`%${q}%`));
  }
  if (service) {
    where.push("service = ?");
    binds.push(service);
  }
  if (source) where.push("id IN (SELECT booking_id FROM csv_leads)");
  if (period) {
    where.push("created_at >= ?");
    binds.push(new Date(Date.now() - period * 86_400_000).toISOString());
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [total, counts, services] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS n FROM bookings ${w}`).bind(...binds).first<{ n: number }>(),
    db.prepare("SELECT status, COUNT(*) AS n FROM bookings GROUP BY status").all<{ status: string; n: number }>(),
    db.prepare("SELECT service, MIN(service_label) AS label FROM bookings GROUP BY service ORDER BY label")
      .all<{ service: string; label: string }>(),
  ]);
  const count = (s: string) => counts.results.find((c) => c.status === s)?.n ?? 0;
  const all = counts.results.reduce((a, c) => a + c.n, 0);
  const pages = Math.max(1, Math.ceil((total?.n ?? 0) / PAGE));
  const currentPage = Math.min(page, pages);
  const rows = await db
    .prepare(`SELECT * FROM bookings ${w} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
    .bind(...binds, PAGE, (currentPage - 1) * PAGE)
    .all<Booking>();
  const filtered = Boolean(status || q || service || period || source);
  const href = (o: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, q, service, period, source, ...o };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, String(v)));
    const s = p.toString();
    return `${path}${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <div className="main__head"><h1>All Leads</h1></div>
      {param("added") && <p className="flash" role="status">Leads saved.</p>}
      <nav className="tabs lead-sources" aria-label="Filter by lead source">
        <Link href={href({ source: undefined, page: undefined })} aria-current={!source ? "true" : undefined}>All sources</Link>
        <Link href={href({ source: "csv", page: undefined })} aria-current={source ? "true" : undefined}>Imported from leads.csv</Link>
      </nav>
      <form className="lead-tools" action={path} role="search" key={href({})}>
        {source && <input type="hidden" name="source" value={source} />}
        <details className="lead-filters" open={Boolean(status || service || period) || undefined}>
          <summary className="abtn abtn--ghost">Filters</summary>
          <div className="panel request-filters lead-filters__fields">
            <label>
              <span>Status</span>
              <select name="status" defaultValue={status}>
                <option value="">All statuses ({all})</option>
                {STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label} ({count(item.value)})</option>)}
              </select>
            </label>
            <label>
              <span>Service</span>
              <select name="service" defaultValue={service}>
                <option value="">All services</option>
                {services.results.map((item) => <option key={item.service} value={item.service}>{item.label}</option>)}
              </select>
            </label>
            <label>
              <span>Received</span>
              <select name="period" defaultValue={period ?? ""}>
                <option value="">Any time</option>
                {[7, 30, 90].map((days) => <option key={days} value={days}>Last {days} days</option>)}
              </select>
            </label>
            <button className="abtn" type="submit">Apply filters</button>
          </div>
        </details>
        <div className="lead-search">
          <input type="search" name="q" defaultValue={q} placeholder="Search leads" aria-label="Search leads" />
          <button className="abtn abtn--ghost" type="submit">Search</button>
        </div>
        <Link className="abtn lead-add" href="/login/leads/new">+ Add New</Link>
      </form>
      <div className="request-results">
        <p>{total?.n ?? 0} {(total?.n ?? 0) === 1 ? "lead" : "leads"}{filtered ? " found" : ""}</p>
        {filtered && <Link href={path}>Clear filters</Link>}
      </div>
      <section className="panel" aria-label="Leads">
        {filtered && !rows.results.length ? <p className="empty-state">No requests match these filters.</p> : <RequestRows items={rows.results} />}
      </section>
      {pages > 1 && (
        <div className="form-a__row">
          {currentPage > 1 && (
            <Link className="abtn abtn--ghost" href={href({ page: currentPage - 1 })}>
              ← Newer
            </Link>
          )}
          <span className="main__hello">
            Page {currentPage} of {pages}
          </span>
          {currentPage < pages && (
            <Link className="abtn abtn--ghost" href={href({ page: currentPage + 1 })}>
              Older →
            </Link>
          )}
        </div>
      )}
    </>
  );
}

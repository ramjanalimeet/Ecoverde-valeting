import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { getDB, STATUSES } from "@/lib/db";
import { LeadRows, type LeadRow } from "../LeadRows";
import { DbMissing, Icons, Pager } from "../ui";
import { ensureCsvTable, IMPORTED_SQL } from "./data";

export const metadata = { title: "Leads" };

const PAGE = 25;
const PATH = "/login/leads";
const SOURCES = [
  { value: "", label: "All sources" },
  { value: "website", label: "Website & added" },
  { value: "csv", label: "Imported CSV" },
] as const;

type Params = Record<string, string | string[] | undefined>;

export default async function Leads({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAuth();
  const sp = await searchParams;
  const db = await getDB();
  if (!db) return <DbMissing />;
  await ensureCsvTable(db);

  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const status = STATUSES.find((s) => s.value === get("status"))?.value ?? "";
  const unread = get("view") === "unread";
  const source = SOURCES.find((s) => s.value && s.value === get("source"))?.value ?? "";
  const q = get("q").trim().slice(0, 80);
  const requested = Number(get("page"));

  // Filters shared by the list and the tab counts (everything except status).
  const base: string[] = [];
  const binds: unknown[] = [];
  if (q) {
    base.push("(name LIKE ? OR phone LIKE ? OR email LIKE ? OR car LIKE ? OR address LIKE ? OR service_label LIKE ? OR message LIKE ? OR notes LIKE ?)");
    binds.push(...Array(8).fill(`%${q}%`));
  }
  if (source === "csv") base.push(IMPORTED_SQL);
  if (source === "website") base.push(`NOT ${IMPORTED_SQL}`);
  if (unread) base.push("message IS NOT NULL AND message != '' AND message_read = 0");

  // "All" leaves spam out; the Spam tab shows it.
  const statusSql = status ? "status = ?" : "status != 'cancelled'";
  const where = `WHERE ${[...base, statusSql].join(" AND ")}`;
  const allBinds = status ? [...binds, status] : binds;
  const baseWhere = base.length ? `WHERE ${base.join(" AND ")}` : "";

  const [total, counts] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS n FROM bookings ${where}`).bind(...allBinds).first<{ n: number }>(),
    db.prepare(`SELECT status, COUNT(*) AS n FROM bookings ${baseWhere} GROUP BY status`).bind(...binds).all<{ status: string; n: number }>(),
  ]);
  const count = (s: string) => counts.results.find((c) => c.status === s)?.n ?? 0;
  const allCount = counts.results.filter((c) => c.status !== "cancelled").reduce((a, c) => a + c.n, 0);
  const found = total?.n ?? 0;
  const pages = Math.max(1, Math.ceil(found / PAGE));
  const page = Math.min(Number.isSafeInteger(requested) && requested > 0 ? requested : 1, pages);
  const rows = await db
    .prepare(`SELECT *, ${IMPORTED_SQL} AS imported FROM bookings ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
    .bind(...allBinds, PAGE, (page - 1) * PAGE)
    .all<LeadRow>();

  const href = (o: { status?: string; q?: string; source?: string; view?: string; page?: number }) => {
    const p = new URLSearchParams();
    const v = { status, q, source, view: unread ? "unread" : "", ...o };
    for (const k of ["status", "source", "view", "q"] as const) if (v[k]) p.set(k, v[k]!);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const s = p.toString();
    return `${PATH}${s ? `?${s}` : ""}`;
  };
  const filtered = Boolean(status || q || source || unread);
  const flash = get("added") ? "Lead saved." : get("deleted") ? "Lead deleted." : "";

  return (
    <>
      <div className="main__head">
        <h1>Leads</h1>
        <div className="head-actions">
          <Link className="abtn abtn--ghost" href="/login/leads/import"><Icons.upload width={16} height={16} /> Import CSV</Link>
          <Link className="abtn" href="/login/leads/new"><Icons.plus width={16} height={16} /> Add lead</Link>
        </div>
        <p className="main__hello">Every quote request from the website, plus leads you add or import.</p>
      </div>
      {flash && <p className="flash" role="status">{flash}</p>}

      <div className="toolbar">
        <nav className="chips" aria-label="Filter by status">
          <Link href={href({ status: "" })} aria-current={!status ? "true" : undefined}>All <b>{allCount}</b></Link>
          {STATUSES.map((s) => (
            <Link key={s.value} href={href({ status: s.value })} aria-current={status === s.value ? "true" : undefined}>
              {s.label} <b>{count(s.value)}</b>
            </Link>
          ))}
        </nav>
      </div>
      <form className="toolbar" action={PATH} role="search" key={href({})}>
        {status && <input type="hidden" name="status" value={status} />}
        {unread && <input type="hidden" name="view" value="unread" />}
        <nav className="chips" aria-label="More filters">
          <Link href={href({ view: unread ? "" : "unread" })} aria-current={unread ? "true" : undefined}>Unread messages</Link>
        </nav>
        <select className="select" name="source" defaultValue={source} aria-label="Source">
          {SOURCES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <label className="search">
          <Icons.search width={16} height={16} />
          <input type="search" name="q" defaultValue={q} placeholder="Search name, phone, car, postcode…" aria-label="Search leads" />
        </label>
        <button className="abtn abtn--ghost" type="submit">Apply</button>
      </form>

      <div className="results">
        <span><strong>{found}</strong> {found === 1 ? "lead" : "leads"}{pages > 1 ? ` · page ${page} of ${pages}` : ""}</span>
        {filtered && <Link href={PATH}>Clear filters</Link>}
      </div>
      <section className="panel" aria-label="Leads">
        <LeadRows
          items={rows.results}
          empty={filtered ? "No leads match these filters." : <>No leads yet. <Link href="/login/leads/import">Import your leads.csv</Link> or wait for the quote form.</>}
        />
      </section>
      <Pager page={page} pages={pages} href={(n) => href({ page: n })} />
    </>
  );
}

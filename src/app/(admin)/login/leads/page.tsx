import { requireAuth } from "@/lib/auth";
import Link from "next/link";
import { getDB, STATUSES, type Booking } from "@/lib/db";
import { DbMissing } from "../ui";
import { DownloadIcon, FilterIcon, SearchIcon } from "../LeadList";
import { LeadList, Pager } from "../LeadList";
import { CONTACTS, leadHref, leadSql, parseLeadQuery, PERIODS, SORTS } from "./query";

type RequestSearchParams = Record<string, string | string[] | undefined>;

const PAGE = 25;
const PATH = "/login/leads";

export const metadata = { title: "All Leads" };

export default async function Leads({ searchParams }: { searchParams: Promise<RequestSearchParams> }) {
  await requireAuth();
  const sp = await searchParams;
  const db = await getDB();
  if (!db) return <DbMissing />;

  const f = parseLeadQuery(sp);
  const { where, binds, order } = leadSql(f);
  // Tab counts respect every filter except the status itself.
  const tabSql = leadSql(f, { withStatus: false });

  const [total, counts, services, stored] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS n FROM bookings ${where}`).bind(...binds).first<{ n: number }>(),
    db
      .prepare(`SELECT status, COUNT(*) AS n FROM bookings ${tabSql.where} GROUP BY status`)
      .bind(...tabSql.binds)
      .all<{ status: string; n: number }>(),
    db.prepare("SELECT service, MIN(service_label) AS label FROM bookings GROUP BY service ORDER BY label")
      .all<{ service: string; label: string }>(),
    db
      .prepare(
        `SELECT COUNT(*) AS n,
           SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS week,
           SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS fresh,
           SUM(CASE WHEN status IN ('booked','completed') THEN 1 ELSE 0 END) AS won
         FROM bookings`
      )
      .bind(new Date(Date.now() - 7 * 86_400_000).toISOString())
      .first<{ n: number; week: number | null; fresh: number | null; won: number | null }>(),
  ]);
  const count = (s: string) => counts.results.find((c) => c.status === s)?.n ?? 0;
  const tabAll = counts.results.reduce((a, c) => a + c.n, 0);
  const found = total?.n ?? 0;
  const pages = Math.max(1, Math.ceil(found / PAGE));
  const page = Math.min(f.page, pages);
  const rows = await db
    .prepare(`SELECT * FROM bookings ${where} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .bind(...binds, PAGE, (page - 1) * PAGE)
    .all<Booking>();

  const extra = [f.service, f.period, f.contact, f.sort && f.sort !== "newest" ? f.sort : ""].filter(Boolean).length;
  const filtered = Boolean(f.status || f.q || extra);
  const allStored = stored?.n ?? 0;
  const conversion = allStored ? Math.round(((stored?.won ?? 0) / allStored) * 100) : 0;

  return (
    <div className="leads-page">
      <div className="main__head leads-head">
        <div>
          <h1>All Leads</h1>
          <p className="main__hello">Every enquiry and lead you&apos;ve saved, in one place.</p>
        </div>
        <div className="leads-head__actions">
          <a className="abtn abtn--ghost" href={leadHref(`${PATH}/export`, f)} download aria-label="Export CSV">
            <DownloadIcon />
            <span>Export CSV</span>
          </a>
          <Link className="abtn" href="/login/leads/new">
            + <span>Add lead</span>
          </Link>
        </div>
      </div>
      {typeof sp.added === "string" && <p className="flash" role="status">Leads saved.</p>}

      <div className="lead-stats">
        <div><strong>{allStored}</strong><span>Leads stored</span></div>
        <div><strong>{stored?.week ?? 0}</strong><span>Last 7 days</span></div>
        <div><strong>{stored?.fresh ?? 0}</strong><span>Need a reply</span></div>
        <div><strong>{conversion}%</strong><span>Booked or done</span></div>
      </div>

      <div className="list-bar">
      <nav className="chips" aria-label="Filter by status">
        <Link href={leadHref(PATH, f, { status: "" })} aria-current={!f.status ? "true" : undefined}>
          All <span>{tabAll}</span>
        </Link>
        {STATUSES.map((s) => (
          <Link key={s.value} href={leadHref(PATH, f, { status: s.value })} aria-current={f.status === s.value ? "true" : undefined}>
            {s.label} <span>{count(s.value)}</span>
          </Link>
        ))}
      </nav>

      <form className="lead-bar" action={PATH} role="search" key={leadHref(PATH, f)}>
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <div className="lead-bar__search">
          <SearchIcon />
          <input type="search" name="q" defaultValue={f.q} placeholder="Search leads…" aria-label="Search leads" />
          <button className="abtn" type="submit">Search</button>
        </div>
        <details className="lead-bar__more" open={extra > 0 || undefined}>
          <summary className="abtn abtn--ghost" aria-label="Filters">
            <FilterIcon />
            <span className="lead-bar__label">Filters</span>{extra > 0 && <span className="lead-bar__count">{extra}</span>}
          </summary>
          <div className="lead-bar__fields">
            <label>
              <span>Service</span>
              <select name="service" defaultValue={f.service}>
                <option value="">All services</option>
                {services.results.map((s) => <option key={s.service} value={s.service}>{s.label}</option>)}
              </select>
            </label>
            <label>
              <span>Received</span>
              <select name="period" defaultValue={f.period}>
                <option value="">Any time</option>
                {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </label>
            <label>
              <span>Contact</span>
              <select name="contact" defaultValue={f.contact}>
                <option value="">Anyone</option>
                {CONTACTS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </label>
            <label>
              <span>Sort</span>
              <select name="sort" defaultValue={f.sort || "newest"}>
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
            <div className="lead-bar__btns">
              <button className="abtn" type="submit">Apply</button>
              <Link className="abtn abtn--ghost" href={PATH}>Reset</Link>
            </div>
          </div>
        </details>
      </form>
      </div>

      <div className="request-results">
        <p>
          <strong>{found}</strong> {found === 1 ? "lead" : "leads"}
          {filtered ? " match" : ""}
          {pages > 1 && <span> · page {page} of {pages}</span>}
        </p>
        {filtered && <Link href={PATH}>Clear all</Link>}
      </div>

      <section className="panel" aria-label="Leads">
        <LeadList
          items={rows.results}
          empty={filtered ? "No leads match these filters." : "No leads yet — add one or wait for the quote form."}
        />
      </section>
      <Pager page={page} pages={pages} href={(n) => leadHref(PATH, f, { page: n })} />
    </div>
  );
}

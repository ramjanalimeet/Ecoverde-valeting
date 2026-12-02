import { unreadByAddress, unreadThreads } from "@/lib/inbox";
import { requireAuth } from "@/lib/auth";
import Link from "next/link";
import { getDB, STATUSES, type Booking } from "@/lib/db";
import { DbMissing } from "../ui";
import { DownloadIcon, LeadList, Pager, SearchIcon } from "../LeadList";
import { leadHref, leadSql, parseLeadQuery } from "./query";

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

  const [total, counts, unreadMail] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS n FROM bookings ${where}`).bind(...binds).first<{ n: number }>(),
    db
      .prepare(`SELECT status, COUNT(*) AS n FROM bookings ${tabSql.where} GROUP BY status`)
      .bind(...tabSql.binds)
      .all<{ status: string; n: number }>(),
    unreadThreads(),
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

  const filtered = Boolean(f.status || f.q || f.source);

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

      <nav className="chips" aria-label="Filter by lead source">
        <Link href={leadHref(PATH, f, { source: "" })} aria-current={!f.source ? "true" : undefined}>All sources</Link>
        <Link href={leadHref(PATH, f, { source: "csv" })} aria-current={f.source === "csv" ? "true" : undefined}>Imported from leads.csv</Link>
      </nav>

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
        {f.source && <input type="hidden" name="source" value={f.source} />}
        {f.status && <input type="hidden" name="status" value={f.status} />}
        <div className="lead-bar__search">
          <SearchIcon />
          <input type="search" name="q" defaultValue={f.q} placeholder="Search leads…" aria-label="Search leads" />
          <button className="abtn" type="submit">Search</button>
        </div>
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
          mailCounts={unreadByAddress(unreadMail)}
          items={rows.results}
          empty={filtered ? "No leads match these filters." : "No leads yet — add one or wait for the quote form."}
        />
      </section>
      <Pager page={page} pages={pages} href={(n) => leadHref(PATH, f, { page: n })} />
    </div>
  );
}

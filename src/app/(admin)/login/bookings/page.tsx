import { unreadByAddress, unreadThreads } from "@/lib/inbox";
import { requireAuth } from "@/lib/auth";
import Link from "next/link";
import { getDB, type Booking } from "@/lib/db";
import { DbMissing } from "../ui";
import { LeadList, Pager, SearchIcon } from "../LeadList";

export const metadata = { title: "Bookings" };

const PAGE = 25;
const PATH = "/login/bookings";

/** The tabs on this page, in order. "All" (no status) comes last. */
const TABS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "booked", label: "Booked" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Spam" },
  { value: "", label: "All" },
] as const;

const EMPTY: Record<string, string> = {
  new: "No new requests — you're all caught up.",
  contacted: "No contacted leads yet.",
  booked: "Nothing booked in yet.",
  completed: "No completed jobs yet.",
  cancelled: "No spam requests.",
  "": "No requests yet — they'll appear here as soon as someone uses the quote form.",
};

export default async function Bookings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAuth();
  const sp = await searchParams;
  const db = await getDB();
  if (!db) return <DbMissing />;

  const param = (name: string) => (typeof sp[name] === "string" ? (sp[name] as string) : "");
  const status = TABS.find((t) => t.value && t.value === param("status"))?.value ?? "";
  const q = param("q").trim().slice(0, 80);
  const requested = Number(param("page"));

  const search: string[] = [];
  const binds: unknown[] = [];
  if (q) {
    search.push("(name LIKE ? OR phone LIKE ? OR email LIKE ? OR car LIKE ? OR address LIKE ? OR service_label LIKE ?)");
    binds.push(...Array(6).fill(`%${q}%`));
  }
  const where = [...search, ...(status ? ["status = ?"] : [])];
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const allBinds = status ? [...binds, status] : binds;

  const [total, counts, unreadMail] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS n FROM bookings ${w}`).bind(...allBinds).first<{ n: number }>(),
    db
      .prepare(`SELECT status, COUNT(*) AS n FROM bookings ${search.length ? `WHERE ${search.join(" AND ")}` : ""} GROUP BY status`)
      .bind(...binds)
      .all<{ status: string; n: number }>(),
    unreadThreads(),
  ]);
  const count = (s: string) =>
    s ? counts.results.find((c) => c.status === s)?.n ?? 0 : counts.results.reduce((a, c) => a + c.n, 0);
  const found = total?.n ?? 0;
  const pages = Math.max(1, Math.ceil(found / PAGE));
  const page = Math.min(Number.isSafeInteger(requested) && requested > 0 ? requested : 1, pages);
  const rows = await db
    .prepare(`SELECT * FROM bookings ${w} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
    .bind(...allBinds, PAGE, (page - 1) * PAGE)
    .all<Booking>();

  const href = (o: { status?: string; q?: string; page?: number }) => {
    const p = new URLSearchParams();
    const s = o.status ?? status;
    const query = o.q ?? q;
    if (s) p.set("status", s);
    if (query) p.set("q", query);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const str = p.toString();
    return `${PATH}${str ? `?${str}` : ""}`;
  };

  return (
    <div className="bookings-page">
      <div className="main__head">
        <div>
          <h1>Bookings</h1>
          <p className="main__hello">
            {count("new")} new · {count("booked")} booked
          </p>
        </div>
      </div>
      {sp.deleted && <p className="flash">Request deleted.</p>}

      <div className="list-bar">
        <nav className="chips" aria-label="Filter by status">
          {TABS.map((t) => (
            <Link
              key={t.label}
              href={href({ status: t.value, page: 1 })}
              aria-current={status === t.value ? "true" : undefined}
            >
              {t.label} <span>{count(t.value)}</span>
            </Link>
          ))}
        </nav>
        <form className="lead-bar__search" action={PATH} role="search" key={href({})}>
          {status && <input type="hidden" name="status" value={status} />}
          <SearchIcon />
          <input type="search" name="q" defaultValue={q} placeholder="Search bookings…" aria-label="Search bookings" />
          <button className="abtn" type="submit">Search</button>
        </form>
      </div>

      <div className="request-results">
        <p>
          <strong>{found}</strong> {found === 1 ? "request" : "requests"}
          {q && <> for &ldquo;{q}&rdquo;</>}
          {pages > 1 && <span> · page {page} of {pages}</span>}
        </p>
        {q && <Link href={href({ q: "" })}>Clear search</Link>}
      </div>

      <section className="panel" aria-label="Bookings">
        <LeadList mailCounts={unreadByAddress(unreadMail)} items={rows.results} empty={q ? "No requests match this search." : EMPTY[status]} />
      </section>
      <Pager page={page} pages={pages} href={(n) => href({ page: n })} />
    </div>
  );
}

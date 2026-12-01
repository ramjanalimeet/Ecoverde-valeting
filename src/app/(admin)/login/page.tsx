import Link from "next/link";
import { isAuthenticated } from "@/lib/auth";
import { getDB, getSetting } from "@/lib/db";
import LoginScreen from "./LoginScreen";
import { LeadRows, type LeadRow } from "./LeadRows";
import { ensureCsvTable, IMPORTED_SQL } from "./leads/data";
import { DbMissing, Icons } from "./ui";

export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const DAYS = 14;

export default async function LoginOrOverview() {
  if (!(await isAuthenticated())) return <LoginScreen />;
  const db = await getDB();
  if (!db) return <DbMissing />;
  await ensureCsvTable(db);

  const owner = (await getSetting("owner_name")) || "there";
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const since = new Date(Date.now() - (DAYS - 1) * 864e5);
  since.setUTCHours(0, 0, 0, 0);

  const [stats, fresh, visits] = await Promise.all([
    db
      .prepare(
        `SELECT
           SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS fresh,
           SUM(CASE WHEN created_at >= ? AND status != 'cancelled' THEN 1 ELSE 0 END) AS week,
           SUM(CASE WHEN status = 'booked' THEN 1 ELSE 0 END) AS booked,
           SUM(CASE WHEN message IS NOT NULL AND message != '' AND message_read = 0 THEN 1 ELSE 0 END) AS unread
         FROM bookings`
      )
      .bind(weekAgo)
      .first<{ fresh: number | null; week: number | null; booked: number | null; unread: number | null }>(),
    db
      .prepare(`SELECT *, ${IMPORTED_SQL} AS imported FROM bookings WHERE status = 'new' ORDER BY created_at DESC LIMIT 6`)
      .all<LeadRow>(),
    db
      .prepare("SELECT substr(ts, 1, 10) AS d, COUNT(DISTINCT vid) AS v FROM events WHERE type = 'pv' AND ts >= ? GROUP BY d")
      .bind(since.toISOString())
      .all<{ d: string; v: number }>(),
  ]);

  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10);
    return { d, v: visits.results.find((r) => r.d === d)?.v ?? 0 };
  });
  const visitors = days.reduce((a, d) => a + d.v, 0);
  const max = Math.max(1, ...days.map((d) => d.v));

  return (
    <>
      <div className="main__head">
        <h1>Hi {owner} 👋</h1>
        <div className="head-actions">
          <Link className="abtn abtn--ghost" href="/login/leads/import"><Icons.upload width={16} height={16} /> Import CSV</Link>
          <Link className="abtn" href="/login/leads/new"><Icons.plus width={16} height={16} /> Add lead</Link>
        </div>
        <p className="main__hello">Here&apos;s what&apos;s happening with your enquiries.</p>
      </div>

      <div className="kpis">
        <Link className="stat stat--hot" href="/login/leads?status=new">
          <strong>{stats?.fresh ?? 0}</strong>
          <span>New — need a reply</span>
        </Link>
        <Link className="stat" href="/login/leads?view=unread">
          <strong>{stats?.unread ?? 0}</strong>
          <span>Unread messages</span>
        </Link>
        <Link className="stat" href="/login/leads?status=booked">
          <strong>{stats?.booked ?? 0}</strong>
          <span>Booked jobs</span>
        </Link>
        <Link className="stat" href="/login/analytics">
          <strong>{visitors}</strong>
          <span>Visitors · last {DAYS} days</span>
        </Link>
      </div>

      <div className="detail">
        <section className="panel">
          <div className="panel__head">
            <h2>New leads to reply to</h2>
            <Link href="/login/leads">All leads →</Link>
          </div>
          <LeadRows items={fresh.results} empty="You're all caught up — no new leads waiting." />
        </section>

        <section className="panel">
          <div className="panel__head">
            <h2>Website visitors</h2>
            <Link href="/login/analytics">Analytics →</Link>
          </div>
          <div className="panel__body">
            <div className="bars" role="img" aria-label={`${visitors} visitors in the last ${DAYS} days`}>
              {days.map((d) => (
                <div key={d.d} style={{ height: `${(d.v / max) * 100}%` }} title={`${d.d}: ${d.v} visitors`} />
              ))}
            </div>
            <div className="bars__axis">
              <span>{days[0].d.slice(5)}</span>
              <span>Today</span>
            </div>
            <p className="note">{stats?.week ?? 0} new enquiries in the last 7 days.</p>
          </div>
        </section>
      </div>
    </>
  );
}

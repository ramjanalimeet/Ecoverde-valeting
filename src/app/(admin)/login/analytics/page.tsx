import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { OPTION_FLOOR_PRICE, QUOTE_OPTIONS, optionFor } from "@/lib/quote";
import { DbMissing } from "../ui";

export const metadata = { title: "Analytics" };

const RANGES = [
  { key: "7d", label: "7 days", days: 7 },
  { key: "30d", label: "30 days", days: 30 },
  { key: "3m", label: "3 months", days: 91 },
  { key: "1y", label: "12 months", days: 365 },
] as const;

const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;
const fmtDur = (ms: number) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
};

function HBars({ items }: { items: [string, number][] }) {
  const max = Math.max(1, ...items.map(([, n]) => n));
  if (!items.length) return <p className="main__hello">No data yet.</p>;
  return (
    <ul className="hbars">
      {items.map(([k, n]) => (
        <li key={k}>
          <span title={k}>{k}</span>
          <span className="hbars__track"><i style={{ width: `${(n / max) * 100}%` }} /></span>
          <span>{n}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function Analytics({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAuth();
  const sp = await searchParams;
  const db = await getDB();
  if (!db) return <DbMissing />;

  const range = RANGES.find((r) => r.key === sp.range) ?? RANGES[1];
  const since = new Date(Date.now() - (range.days - 1) * 864e5);
  since.setUTCHours(0, 0, 0, 0);
  const sinceIso = since.toISOString();
  // Chart buckets: days up to a month, weeks up to three months, then months.
  const bucket = range.days <= 31 ? "day" : range.days <= 91 ? "week" : "month";
  const bucketSql = bucket === "day" ? "substr(ts, 1, 10)" : bucket === "week" ? "strftime('%Y-W%W', ts)" : "substr(ts, 1, 7)";

  const [traffic, avgVisit, wa, series, pages, sources, byService] = await Promise.all([
    db.prepare("SELECT COUNT(DISTINCT vid) AS visitors, COUNT(*) AS views FROM events WHERE type = 'pv' AND ts >= ?")
      .bind(sinceIso).first<{ visitors: number; views: number }>(),
    // Average time on site: total time on pages per visitor per day
    db.prepare("SELECT AVG(t) AS avg FROM (SELECT SUM(dur) AS t FROM events WHERE type = 'pv' AND ts >= ? AND dur > 0 GROUP BY vid, substr(ts, 1, 10))")
      .bind(sinceIso).first<{ avg: number | null }>(),
    db.prepare("SELECT COUNT(DISTINCT vid) AS n FROM events WHERE type = 'wa' AND ts >= ?").bind(sinceIso).first<{ n: number }>(),
    db.prepare(`SELECT ${bucketSql} AS b, COUNT(DISTINCT vid) AS v FROM events WHERE type = 'pv' AND ts >= ? GROUP BY b ORDER BY b`)
      .bind(sinceIso).all<{ b: string; v: number }>(),
    db.prepare("SELECT path AS k, COUNT(*) AS n FROM events WHERE type = 'pv' AND ts >= ? GROUP BY path ORDER BY n DESC LIMIT 8")
      .bind(sinceIso).all<{ k: string; n: number }>(),
    db.prepare("SELECT COALESCE(ref, 'Direct') AS k, COUNT(DISTINCT vid) AS n FROM events WHERE type = 'pv' AND ts >= ? GROUP BY k ORDER BY n DESC LIMIT 8")
      .bind(sinceIso).all<{ k: string; n: number }>(),
    db.prepare("SELECT service, COUNT(*) AS n FROM bookings WHERE created_at >= ? AND status != 'cancelled' GROUP BY service")
      .bind(sinceIso).all<{ service: string; n: number }>(),
  ]);

  // Enquiries by service, each valued at the lowest price of the service chosen.
  const svc = new Map<string, number>();
  for (const r of byService.results) svc.set(optionFor(r.service), (svc.get(optionFor(r.service)) ?? 0) + r.n);
  const services = [...svc.entries()]
    .map(([o, n]) => ({ label: QUOTE_OPTIONS.find((x) => x.value === o)?.label ?? o, n, value: n * (OPTION_FLOOR_PRICE[o] ?? 109) }))
    .sort((a, b) => b.n - a.n);
  const enquiries = services.reduce((a, r) => a + r.n, 0);
  const value = services.reduce((a, r) => a + r.value, 0);

  // Fill every day so the chart has no gaps.
  const bars =
    bucket === "day"
      ? Array.from({ length: range.days }, (_, i) => {
          const d = new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10);
          return { b: d, label: d.slice(5), v: series.results.find((s) => s.b === d)?.v ?? 0 };
        })
      : series.results.map((s) => ({ b: s.b, label: s.b, v: s.v }));
  const max = Math.max(1, ...bars.map((b) => b.v));
  const visitors = traffic?.visitors ?? 0;

  return (
    <>
      <div className="main__head">
        <h1>Analytics</h1>
        <nav className="chips" aria-label="Date range">
          {RANGES.map((r) => (
            <Link key={r.key} href={`/login/analytics?range=${r.key}`} aria-current={r.key === range.key ? "true" : undefined}>{r.label}</Link>
          ))}
        </nav>
        <p className="main__hello">Website visitors and enquiries · last {range.label}</p>
      </div>

      <div className="kpis">
        <div className="stat"><strong>{visitors}</strong><span>Visitors</span></div>
        <div className="stat"><strong>{traffic?.views ?? 0}</strong><span>Page views</span></div>
        <div className="stat"><strong>{enquiries}</strong><span>Enquiries{visitors ? ` · ${((enquiries / visitors) * 100).toFixed(1)}% of visitors` : ""}</span></div>
        <div className="stat"><strong>{wa?.n ?? 0}</strong><span>WhatsApp clicks</span></div>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>Visitors</h2>
          <span className="main__hello">Avg. time on site {avgVisit?.avg ? fmtDur(avgVisit.avg) : "—"}</span>
        </div>
        <div className="panel__body">
          {bars.length ? (
            <>
              <div className="bars" role="img" aria-label={`${visitors} visitors in the last ${range.label}`}>
                {bars.map((b) => <div key={b.b} style={{ height: `${(b.v / max) * 100}%` }} title={`${b.label}: ${b.v} visitors`} />)}
              </div>
              <div className="bars__axis"><span>{bars[0].label}</span><span>{bars[bars.length - 1].label}</span></div>
            </>
          ) : (
            <p className="main__hello">No visits recorded in this period yet.</p>
          )}
        </div>
      </section>

      <div className="grid2">
        <section className="panel">
          <div className="panel__head"><h2>Top pages</h2></div>
          <div className="panel__body"><HBars items={pages.results.map((r) => [r.k || "/", r.n])} /></div>
        </section>
        <section className="panel">
          <div className="panel__head"><h2>Where visitors come from</h2></div>
          <div className="panel__body"><HBars items={sources.results.map((r) => [r.k, r.n])} /></div>
        </section>
      </div>

      <section className="panel">
        <div className="panel__head">
          <h2>Enquiries by service</h2>
          <span className="main__hello">Est. value {gbp(value)}</span>
        </div>
        <div className="panel__body">
          <HBars items={services.map((s) => [s.label, s.n])} />
          <p className="note">
            Spam is left out. The estimated value counts each enquiry at the lowest price of the service chosen — a guide, not confirmed sales.
            Visitors are counted by the website&apos;s own cookie-free tracker.
          </p>
        </div>
      </section>
    </>
  );
}

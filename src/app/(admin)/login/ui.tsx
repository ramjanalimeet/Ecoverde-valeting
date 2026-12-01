import Link from "next/link";
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const icon = (paths: string[]) =>
  function Icon(p: P) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
        {paths.map((d) => <path key={d} d={d} />)}
      </svg>
    );
  };

export const Icons = {
  overview: icon(["M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z"]),
  leads: icon(["M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1", "M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M22 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8"]),
  analytics: icon(["M4 20V10M10 20V4M16 20v-7M22 20H2"]),
  journal: icon(["M4 20h4L19 9l-4-4L4 16v4z", "M14 6l4 4"]),
  settings: icon(["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"]),
  signout: icon(["M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3", "M10 17l5-5-5-5M15 12H3"]),
  phone: icon(["M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"]),
  mail: icon(["M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z", "M3.5 6.5l8.5 6 8.5-6"]),
  whatsapp: icon(["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z", "M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"]),
  search: icon(["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"]),
  upload: icon(["M12 16V4M7 9l5-5 5 5M5 20h14"]),
  plus: icon(["M12 5v14M5 12h14"]),
  back: icon(["M15 18l-6-6 6-6"]),
  external: icon(["M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"]),
};

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", ...opts }).format(new Date(iso));

/** "10 Nov 2026" */
export const fmtDate = (iso: string) => fmt(iso, { day: "numeric", month: "short", year: "numeric" });
/** "7:55am" */
export const fmtTime = (iso: string) => fmt(iso, { hour: "numeric", minute: "2-digit", hour12: true }).replace(" ", "").toLowerCase();
export const fmtDateTime = (iso: string) => `${fmtDate(iso)} · ${fmtTime(iso)}`;

/** "2h ago", "3 days ago", or the date for anything older than a fortnight. */
export function fmtAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days} day${days === 1 ? "" : "s"} ago`;
  return fmtDate(iso);
}

/** Phone number in international form for tel: and WhatsApp links (UK numbers get +44). */
export const intlPhone = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  if (!d) return "";
  if (phone.trim().startsWith("+")) return d;
  if (d.startsWith("00")) return d.slice(2);
  if (d.startsWith("44")) return d;
  return d.startsWith("0") ? `44${d.slice(1)}` : d;
};

export function StatusPill({ status, label }: { status: string; label?: string }) {
  return <span className={`pill pill--${status}`}>{label ?? status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}

export function DbMissing() {
  return (
    <div className="panel">
      <div className="empty-state">
        The database isn&apos;t connected. Make sure the <code>DB</code> D1 binding in <code>wrangler.jsonc</code> is deployed.
      </div>
    </div>
  );
}

/** Numbered pagination: ‹ 1 … 4 5 6 … 12 › */
export function Pager({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? <Link href={href(page - 1)} aria-label="Previous page">‹</Link> : <span aria-hidden="true">‹</span>}
      {out.map((n, i) =>
        n === "gap" ? (
          <span key={`g${i}`} className="pager__gap">…</span>
        ) : (
          <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined}>{n}</Link>
        )
      )}
      {page < pages ? <Link href={href(page + 1)} aria-label="Next page">›</Link> : <span aria-hidden="true">›</span>}
    </nav>
  );
}

export { default as ConfirmSubmit } from "./ConfirmSubmit";

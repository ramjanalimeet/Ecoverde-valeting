import Link from "next/link";
import type { SVGProps } from "react";
import { statusLabel, type Booking } from "@/lib/db";
import { inboxLink, mailboxAddress } from "@/lib/inbox";
import { fmtDate, fmtTime, StatusPill } from "./ui";

type P = SVGProps<SVGSVGElement>;
const icon = (d: string) =>
  function Icon(p: P) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
        <path d={d} />
      </svg>
    );
  };
const Phone = icon("M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2");
const Mail = icon("M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zM3.5 6.5l8.5 6 8.5-6");
const Pin = icon("M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z");
const Car = icon("M5 16H3v-4l2-5h14l2 5v4h-2M5 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 16h6M4 12h16");
const Chat = icon("M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z");

export const SearchIcon = icon("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4");
export const DownloadIcon = icon("M12 4v11M7 10l5 5 5-5M5 20h14");

const tel = (phone: string) => phone.replace(/[^\d+]/g, "");

/** Card-style list of leads/bookings: a table-like row on desktop, a stacked card on phones. */
export function LeadList({ items, empty, mailCounts = {} }: { items: Booking[]; empty: React.ReactNode; mailCounts?: Record<string, number> }) {
  if (!items.length) return <div className="empty-state">{empty}</div>;
  return (
    <ul className="leads">
      {items.map((b) => {
        const unread = Boolean(b.message) && !b.message_read;
        const mailUnread = b.email ? mailCounts[mailboxAddress(b.email)] ?? 0 : 0;
        return (
          <li key={b.id} className="lrow">
            <div className="lrow__who">
              <Link className="lrow__name" href={`/login/bookings/${b.id}`}>
                {b.name}
              </Link>
              <time className="lrow__date" dateTime={b.created_at}>
                {fmtDate(b.created_at)} · {fmtTime(b.created_at)}
              </time>
            </div>
            <div className="lrow__contact">
              {b.phone && (
                <a href={`tel:${tel(b.phone)}`} className="lrow__call" aria-label={`Call ${b.name} on ${b.phone}`} title={b.phone}>
                  <Phone /><span className="lrow__action-label">{b.phone}</span>
                </a>
              )}
              {b.email && (
                <Link href={inboxLink(b.email)} prefetch={false} className="lrow__mail" aria-label={`Email ${b.name}${mailUnread ? `, ${mailUnread} unread` : ""}`} title={b.email}>
                  <Mail /><span className="lrow__action-label">Email</span>
                  {mailUnread > 0 && <span className="mail-counter">{mailUnread}</span>}
                </Link>
              )}
            </div>
            <Link className="lrow__details abtn" href={`/login/bookings/${b.id}`}>View Details →</Link>
            <div className="lrow__job">
              <span className="lrow__service">{b.service_label}</span>
              {b.car && (
                <span className="lrow__car">
                  <Car />
                  {b.car}
                </span>
              )}
              {b.address && (
                <span className="lrow__addr">
                  <Pin />
                  {b.address}
                </span>
              )}
            </div>
            <div className="lrow__state">
              <StatusPill status={b.status} label={statusLabel(b.status)} />
              {unread && (
                <span className="lrow__msg" title="Unread message">
                  <Chat /> New message
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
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
      {page > 1 ? (
        <Link href={href(page - 1)} aria-label="Previous page">‹</Link>
      ) : (
        <span aria-hidden="true">‹</span>
      )}
      {out.map((n, i) =>
        n === "gap" ? (
          <span key={`g${i}`} className="pager__gap">…</span>
        ) : (
          <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined}>
            {n}
          </Link>
        )
      )}
      {page < pages ? (
        <Link href={href(page + 1)} aria-label="Next page">›</Link>
      ) : (
        <span aria-hidden="true">›</span>
      )}
    </nav>
  );
}

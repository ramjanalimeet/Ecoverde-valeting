import Link from "next/link";
import { statusLabel, type Booking } from "@/lib/db";
import { Icons, StatusPill, fmtAgo, fmtDateTime, intlPhone } from "./ui";

export type LeadRow = Booking & { imported?: number | null };

/** Lead list: a table-like row on desktop, a compact card on phones. The whole row opens the lead. */
export function LeadRows({ items, empty }: { items: LeadRow[]; empty: React.ReactNode }) {
  if (!items.length) return <div className="empty-state">{empty}</div>;
  return (
    <ul className="leads">
      {items.map((b) => {
        const unread = Boolean(b.message) && !b.message_read;
        const phone = intlPhone(b.phone);
        return (
          <li key={b.id} className="lrow">
            <div className="lrow__who">
              <Link className="lrow__name" href={`/login/leads/${b.id}`}>
                {unread && <i className="lrow__dot" title="Unread message" />}
                <span>{b.name}</span>
              </Link>
              <span className="lrow__sub">{b.address || b.phone || b.email}</span>
            </div>
            <div className="lrow__job">
              <b>{b.service_label}</b>
              {b.car && <small>{b.car}</small>}
            </div>
            <div className="lrow__state">
              <StatusPill status={b.status} label={statusLabel(b.status)} />
              {b.imported ? <span className="tag">CSV</span> : null}
            </div>
            <time className="lrow__when" dateTime={b.created_at} title={fmtDateTime(b.created_at)}>
              {fmtAgo(b.created_at)}
            </time>
            <div className="lrow__acts">
              {phone && (
                <a className="iconbtn iconbtn--call" href={`tel:+${phone}`} aria-label={`Call ${b.name}`} title={b.phone}>
                  <Icons.phone width={16} height={16} />
                </a>
              )}
              {b.email && (
                <a className="iconbtn" href={`mailto:${b.email}`} aria-label={`Email ${b.name}`} title={b.email}>
                  <Icons.mail width={16} height={16} />
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

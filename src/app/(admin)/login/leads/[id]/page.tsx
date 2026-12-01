import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getDB, getSetting, STATUSES, statusLabel, type Booking, type EmailLog } from "@/lib/db";
import { completeAndRequestReview, deleteBooking, markMessageRead, updateBooking } from "../../actions";
import { ConfirmSubmit, DbMissing, Icons, StatusPill, fmtDateTime, intlPhone } from "../../ui";
import { ensureCsvTable, IMPORTED_SQL } from "../data";

export const metadata = { title: "Lead" };

const REVIEW: Record<string, { ok: boolean; text: string }> = {
  sent: { ok: true, text: "Marked as completed — review request emailed to the customer." },
  noemail: { ok: false, text: "Marked as completed. There's no email on this lead, so no review request was sent — try WhatsApp." },
  skipped: { ok: false, text: "Marked as completed. Review email not sent — email sending isn't switched on yet (RESEND_API_KEY)." },
  failed: { ok: false, text: "Marked as completed, but the review email failed to send." },
};

export default async function LeadDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireAuth();
  const id = Number((await params).id);
  const sp = await searchParams;
  const db = await getDB();
  if (!db) return <DbMissing />;
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  await ensureCsvTable(db);

  const b = await db
    .prepare(`SELECT *, ${IMPORTED_SQL} AS imported FROM bookings WHERE id = ?`)
    .bind(id)
    .first<Booking & { imported: number }>();
  if (!b) notFound();
  const [emails, owner] = await Promise.all([
    db.prepare("SELECT * FROM email_log WHERE booking_id = ? ORDER BY created_at DESC").bind(b.id).all<EmailLog>(),
    getSetting("owner_name"),
  ]);

  // Opening a lead marks its message as read.
  if (b.message && !b.message_read) await db.prepare("UPDATE bookings SET message_read = 1 WHERE id = ?").bind(b.id).run();

  const first = b.name.trim().split(/\s+/)[0];
  const phone = intlPhone(b.phone);
  const wa = `https://wa.me/${phone}?text=${encodeURIComponent(
    `Hi ${first}, it's ${owner || "the team"} from Ecoverde Valeting about your ${b.service_label.toLowerCase()} request${b.car ? ` for your ${b.car}` : ""}.`
  )}`;
  const review = sp.review ? REVIEW[sp.review] ?? REVIEW.failed : null;

  return (
    <>
      <Link href="/login/leads" className="back"><Icons.back width={16} height={16} /> All leads</Link>
      <div className="main__head">
        <div className="lead-head">
          <h1>{b.name}</h1>
          <StatusPill status={b.status} label={statusLabel(b.status)} />
          {b.imported ? <span className="tag">Imported from CSV</span> : null}
        </div>
        <p className="main__hello">Received {fmtDateTime(b.created_at)} · #{b.id}</p>
      </div>

      {sp.saved && <p className="flash" role="status">Saved.</p>}
      {sp.error && <p className="flash flash--err" role="alert">Couldn&apos;t save — please try again.</p>}
      {review && <p className={`flash${review.ok ? "" : " flash--err"}`} role="status">{review.text}</p>}

      <div className="contact-bar">
        {phone && <a className="abtn abtn--green" href={`tel:+${phone}`}><Icons.phone width={16} height={16} /> Call {first}</a>}
        {phone && <a className="abtn abtn--wa" href={wa} target="_blank" rel="noopener noreferrer"><Icons.whatsapp width={16} height={16} /> WhatsApp</a>}
        {b.email && (
          <a className="abtn abtn--ghost" href={`mailto:${b.email}?subject=${encodeURIComponent("Your Ecoverde Valeting quote")}`}>
            <Icons.mail width={16} height={16} /> Email
          </a>
        )}
      </div>

      <div className="detail">
        <div>
          <section className="panel">
            <div className="panel__head"><h2>Request</h2></div>
            <div className="panel__body">
              <dl className="kv">
                <dt>Service</dt>
                <dd><strong>{b.service_label}</strong></dd>
                <dt>Vehicle</dt>
                <dd>{b.car || "—"}</dd>
                <dt>Address / postcode</dt>
                <dd>
                  {b.address ? (
                    <a href={`https://www.google.com/maps/search/${encodeURIComponent(b.address)}`} target="_blank" rel="noopener noreferrer">{b.address}</a>
                  ) : "—"}
                </dd>
                <dt>Phone</dt>
                <dd>{b.phone ? <a href={`tel:+${phone}`}>{b.phone}</a> : "—"}</dd>
                <dt>Email</dt>
                <dd>{b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : "—"}</dd>
                <dt>Pets</dt>
                <dd>{b.pets || "—"}</dd>
                <dt>Photos</dt>
                <dd>{b.photos_count ? `${b.photos_count} — sent with the notification email` : "None"}</dd>
              </dl>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Customer&apos;s message</h2>
              {b.message && (
                <form action={markMessageRead}>
                  <input type="hidden" name="id" value={b.id} />
                  <input type="hidden" name="read" value="0" />
                  <button className="abtn abtn--ghost abtn--sm" type="submit">Mark unread</button>
                </form>
              )}
            </div>
            <div className="panel__body">
              {b.message ? <p className="msg">{b.message}</p> : <p className="main__hello">No message left with this request.</p>}
            </div>
          </section>
        </div>

        <div>
          <section className="panel">
            <div className="panel__head"><h2>Status &amp; notes</h2></div>
            <form action={updateBooking} className="panel__body form-a">
              <input type="hidden" name="id" value={b.id} />
              <label>
                Status
                <select name="status" defaultValue={b.status}>
                  {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
              <label>
                Private notes <span className="hint">Price quoted, booking date, anything to remember</span>
                <textarea name="notes" defaultValue={b.notes ?? ""} rows={5} />
              </label>
              <div className="form-a__row">
                <button className="abtn" type="submit">Save</button>
                <span className="main__hello">Updated {fmtDateTime(b.updated_at)}</span>
              </div>
            </form>
          </section>

          <section className="panel">
            <div className="panel__head"><h2>Job done?</h2></div>
            <form action={completeAndRequestReview} className="panel__body review">
              <input type="hidden" name="id" value={b.id} />
              <button className="abtn abtn--green abtn--lg" type="submit">★ Complete &amp; ask for a review</button>
              <span className="main__hello">
                {b.email ? `Marks the job completed and emails ${b.email} a Google review link.` : "Marks the job completed. No email on file, so no review request is sent."}
              </span>
            </form>
          </section>

          <section className="panel">
            <div className="panel__head"><h2>Notification emails</h2></div>
            <div className="panel__body">
              {emails.results.length ? (
                <ul className="log">
                  {emails.results.map((e) => (
                    <li key={e.id}>
                      <StatusPill status={e.status} /> {fmtDateTime(e.created_at)} → {e.to_addr}
                      {e.error ? ` — ${e.error}` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="main__hello">No email recorded for this lead.</p>
              )}
            </div>
          </section>

          <form action={deleteBooking}>
            <input type="hidden" name="id" value={b.id} />
            <ConfirmSubmit className="abtn abtn--danger" message={`Delete the lead from ${b.name}? This can't be undone.`}>
              Delete lead
            </ConfirmSubmit>
          </form>
        </div>
      </div>
    </>
  );
}

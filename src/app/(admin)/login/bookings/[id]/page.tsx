import { requireAuth } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB, STATUSES, statusLabel, type Booking } from "@/lib/db";
import { completeAndRequestReview, deleteBooking, setBookingStatus, updateBooking } from "../../actions";
import { listPhotos, SHOWABLE } from "@/lib/photos";
import { ConfirmSubmit, DbMissing, StatusPill, fmtDateTime } from "../../ui";

export const metadata = { title: "Request" };

const REVIEW: Record<string, { ok: boolean; text: string }> = {
  sent: { ok: true, text: "Marked as completed — review request emailed to the customer." },
  noemail: { ok: false, text: "Marked as completed. There's no email on this request, so no review email was sent." },
  skipped: { ok: false, text: "Marked as completed. Review email not sent — email sending isn't switched on yet (RESEND_API_KEY)." },
  failed: { ok: false, text: "Marked as completed, but the review email failed to send — see Emails." },
};

export default async function BookingDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireAuth();
  const { id } = await params;
  const sp = await searchParams;
  const db = await getDB();
  if (!db) return <DbMissing />;
  const b = await db.prepare("SELECT * FROM bookings WHERE id = ?").bind(Number(id)).first<Booking>();
  if (!b) notFound();

  // Opening a request marks its message as read.
  if (b.message && !b.message_read) await db.prepare("UPDATE bookings SET message_read = 1 WHERE id = ?").bind(b.id).run();

  const review = sp.review ? REVIEW[sp.review] ?? REVIEW.failed : null;
  const photos = await listPhotos(db, b.id).catch(() => []);
  // Requests sent before photos were kept here only have them in the notification email.
  const photoNote = photos.length
    ? `${photos.length} — shown below`
    : `${b.photos_count} — attached to the notification email`;
  const rows: [string, React.ReactNode][] = [
    ["Phone", b.phone ? <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}>{b.phone}</a> : "—"],
    ["Email", b.email || "—"],
    ["Address", b.address || "—"],
    ["Car", b.car || "—"],
    ["Pets", b.pets || "—"],
    ["Service", b.service_label],
    ...(b.photos_count || photos.length ? [["Photos", photoNote] as [string, React.ReactNode]] : []),
    ["Notes", b.message || "—"],
  ];

  return (
    <>
      <Link href="/login/bookings" className="back">
        ← All requests
      </Link>
      <div className="req-head">
        <h1>{b.name}</h1>
        <StatusPill status={b.status} label={statusLabel(b.status)} />
        <span className="main__hello">{fmtDateTime(b.created_at)}</span>
      </div>
      {sp.saved && <p className="flash">Saved.</p>}
      {sp.error && <p className="flash flash--err">Couldn&apos;t save — please try again.</p>}
      {review && <p className={`flash${review.ok ? "" : " flash--err"}`}>{review.text}</p>}

      <div className="req-grid">
        <section className="panel">
          <div className="panel__head">
            <h2>Request details</h2>
          </div>
          <dl className="req-table">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {photos.length > 0 && (
            <div className="req-photos">
              <h3>Photos</h3>
              <ul>
                {photos.map((p) => (
                  <li key={p.id}>
                    {SHOWABLE.has(p.type) ? (
                      <a href={`/login/photos/${p.id}`} target="_blank" rel="noopener" title={p.name}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/login/photos/${p.id}`} alt={`Photo ${p.name} from ${b.name}`} loading="lazy" />
                      </a>
                    ) : (
                      <a href={`/login/photos/${p.id}?download=1`} className="req-photos__file" title={p.name}>
                        <span>{p.name.split(".").pop()?.toUpperCase()}</span>
                        Download
                      </a>
                    )}
                    <a className="req-photos__save" href={`/login/photos/${p.id}?download=1`}>Save</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <div className="req-side">
          <section className="panel req-review">
            <h2>Complete &amp; request review</h2>
            <p>Emails the customer a thank-you with a link to leave a Google review, and marks this request complete.</p>
            <form action={completeAndRequestReview}>
              <input type="hidden" name="id" value={b.id} />
              <button className="abtn req-btn" type="submit" disabled={!b.email}>
                ✓ Complete &amp; request review
              </button>
            </form>
            <p>{b.email ? <>Will email <strong>{b.email}</strong>.</> : "No email on this request — use “Mark complete” below."}</p>
          </section>

          <form action={setBookingStatus}>
            <input type="hidden" name="id" value={b.id} />
            <input type="hidden" name="status" value="completed" />
            <button className="abtn abtn--ghost req-btn" type="submit">
              Mark complete (no email)
            </button>
          </form>
          <form action={setBookingStatus}>
            <input type="hidden" name="id" value={b.id} />
            <input type="hidden" name="status" value="cancelled" />
            <button className="abtn abtn--ghost req-btn req-btn--spam" type="submit">
              Mark as spam
            </button>
          </form>
          <p className="req-hint">Use this to remove test or junk submissions — it keeps your analytics accurate.</p>

          <details className="req-more">
            <summary>More options</summary>
            <form action={updateBooking} className="form-a">
              <input type="hidden" name="id" value={b.id} />
              <label>
                Status
                <select name="status" defaultValue={b.status}>
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Private notes
                <textarea name="notes" defaultValue={b.notes ?? ""} rows={4} />
              </label>
              <button className="abtn" type="submit">
                Save
              </button>
            </form>
            <form action={deleteBooking}>
              <input type="hidden" name="id" value={b.id} />
              <ConfirmSubmit className="abtn abtn--danger" message={`Delete the request from ${b.name}? This can't be undone.`}>
                Delete request
              </ConfirmSubmit>
            </form>
          </details>
        </div>
      </div>
    </>
  );
}

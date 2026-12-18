import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { getDB, getEnv, type EmailLog } from "@/lib/db";
import { quoteConfirmation, quoteNotification, recentDeliveryStates, reviewEmail, reviewUrl } from "@/lib/email";
import { StatusPill, fmtDateTime } from "../ui";

export const metadata = { title: "Emails" };

export default async function Emails() {
  await requireAuth();
  const db = await getDB();
  const templates = [
    { title: "New enquiry notification", html: quoteNotification([["Name", "Sarah"], ["Vehicle", "Volkswagen Golf"], ["Service", "Mini / Full Valet"]], "https://ecoverdevaleting.co.uk/login/bookings").html },
    { title: "Customer enquiry confirmation", html: quoteConfirmation("Sarah", "07123 456789").html },
    { title: "Review request", html: reviewEmail("Sarah", await reviewUrl()).html },
  ];
  const key = await getEnv("RESEND_API_KEY");
  const log = db ? (await db.prepare("SELECT * FROM email_log ORDER BY created_at DESC LIMIT 50").all<EmailLog>()).results : [];

  const delivery = key && log.some((e) => e.resend_id) ? await recentDeliveryStates(key) : new Map<string, string>();

  return (
    <>
      <div className="main__head">
        <h1>Emails</h1>
        <span className="main__hello">The templates currently in use (preview only)</span>
      </div>
      {!key && (
        <p className="flash flash--err">
          Email sending isn&apos;t switched on yet — add the <code>RESEND_API_KEY</code> secret on the Cloudflare Worker.
        </p>
      )}
      {templates.map(({ title, html }) => (
        <section className="panel" key={title}>
          <div className="panel__head"><h2>{title}</h2></div>
          <div className="panel__body">
            <div className="email-prev">
              <iframe title={title} srcDoc={html} sandbox="" loading="lazy" />
            </div>
          </div>
        </section>
      ))}

      <section className="panel">
        <div className="panel__head">
          <h2>Recently sent</h2>
        </div>
        {log.length === 0 ? (
          <div className="empty-state">No emails sent yet.</div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Subject</th>
                  <th>To</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {log.map((e) => {
                  const state = (e.resend_id && delivery.get(e.resend_id)) || e.status;
                  const label = state === "sent" || state === "queued" ? "Accepted" : state.replaceAll("_", " ");
                  const tone = state === "delivered" ? "sent" : ["bounced", "failed", "suppressed", "complained"].includes(state) ? "failed" : "skipped";
                  return (
                  <tr key={e.id}>
                    <td>{fmtDateTime(e.created_at)}</td>
                    <td>
                      {e.booking_id ? <Link href={`/login/bookings/${e.booking_id}`}>{e.subject}</Link> : e.subject}
                      {e.error && <div className="main__hello">{e.error}</div>}
                    </td>
                    <td>{e.to_addr}</td>
                    <td>
                      <StatusPill status={tone} label={label.charAt(0).toUpperCase() + label.slice(1)} />
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

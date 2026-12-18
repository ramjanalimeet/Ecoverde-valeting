import { SITE } from "@/data/site";
import { getDB, getEnv } from "./db";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Where "Leave us a Google review" points. Set GOOGLE_REVIEW_URL on the Worker to your Google "write a review" link. */
export async function reviewUrl() {
  return (await getEnv("GOOGLE_REVIEW_URL")) || "https://search.google.com/local/writereview?placeid=ChIJv4mdCykNdkgRBMaDLJ9M0Cw";
}

function emailLayout(content: string) {
  return `<!doctype html><html><body style="margin:0;padding:20px 12px;background:#f4f7f5;font-family:Arial,Helvetica,sans-serif;color:#1b2a24">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e1ebe5;border-radius:14px;overflow:hidden">
<tr><td style="padding:20px 24px;background:#0e4a35;color:#fff;font-size:20px;font-weight:bold">Ecoverde Valeting</td></tr>
<tr><td style="padding:24px;font-size:14px;line-height:1.65">${content}</td></tr>
</table></body></html>`;
}

function emailButton(url: string, label: string) {
  return `<p style="margin:20px 0 0"><a href="${esc(url)}" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#1b7a54;color:#fff;text-decoration:none;font-weight:bold">${esc(label)}</a></p>`;
}

export function quoteNotification(rows: [string, string][], dashboardUrl: string) {
  const html = emailLayout(`<h1 style="font-size:21px;line-height:1.3;margin:0 0 14px">New quote request</h1>
<table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">
${rows.map(([label, value]) => `<tr><th align="left" valign="top" style="width:30%;padding:8px 8px 8px 0;border-bottom:1px solid #e1ebe5;color:#36594a">${esc(label)}</th><td style="padding:8px 0;border-bottom:1px solid #e1ebe5;overflow-wrap:anywhere">${esc(value).replace(/\n/g, "<br>")}</td></tr>`).join("")}
</table>${emailButton(dashboardUrl, "Open request in dashboard")}`);
  return { html, text: `New quote request\n\n${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nOpen request: ${dashboardUrl}` };
}

/** Customer copy of the thank-you message shown in the quote pop-up. */
export function quoteConfirmation(name: string, phone: string) {
  const wa = `https://wa.me/${SITE.whatsapp}`;
  const waDisplay = "07495 400369";
  return {
    subject: "Your Ecoverde quote request",
    html: emailLayout(`<h1 style="font-size:21px;line-height:1.3;margin:0 0 14px">Your quote request is in</h1>
<p style="margin:0 0 14px">Thanks, ${esc(name)}, your quote request is in. John will call or WhatsApp you on <strong>${esc(phone)}</strong> as soon as he can (7am–8pm, 7 days a week) to confirm your price and time.</p>
<p style="margin:0 0 14px">Nothing is booked yet and there’s nothing to pay now.</p>
<p style="margin:0 0 14px">In a hurry? Message us on WhatsApp: <a href="${wa}" style="color:#1b7a54;font-weight:bold">${waDisplay}</a></p>
<p style="margin:0">Thanks,<br><strong>John — Ecoverde Valeting</strong></p>`),
    text: `Thanks, ${name}, your quote request is in. John will call or WhatsApp you on ${phone} as soon as he can (7am–8pm, 7 days a week) to confirm your price and time.\n\nNothing is booked yet and there’s nothing to pay now.\n\nIn a hurry? Message us on WhatsApp: ${waDisplay} (${wa})\n\nThanks,\nJohn — Ecoverde Valeting`,
  };
}

/** Also used for the dashboard preview. */
export function reviewEmail(firstName: string, url: string) {
  const name = firstName || "there";
  const html = emailLayout(`<p style="margin:0 0 14px">Hi ${esc(name)},</p>
<p style="margin:0 0 14px">Thank you for choosing Ecoverde Valeting. It was a pleasure taking care of your car.</p>
<p style="margin:0">If you have a moment, we’d appreciate a quick Google review.</p>
${emailButton(url, "Leave us a Google review")}
<p style="margin:20px 0 0">Thanks again,<br><strong>John — Ecoverde Valeting</strong></p>`);
  const text = `Hi ${name},\n\nThank you for choosing Ecoverde Valeting. It was a pleasure taking care of your car.\n\nIf you have a moment, we’d appreciate a quick Google review: ${url}\n\nThanks again,\nJohn — Ecoverde Valeting`;
  return { subject: "Thank you from Ecoverde Valeting — how did we do?", html, text };
}

/** Send via Resend and record it in the email log. Returns "sent" | "skipped" | "failed". */
export async function sendEmail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string; from?: string; bookingId?: number | null }) {
  const db = await getDB();
  const key = await getEnv("RESEND_API_KEY");
  const from = opts.from || `Ecoverde Valeting <${SITE.email}>`;
  const log = async (status: string, error?: string, resendId?: string) =>
    db
      ?.prepare("INSERT INTO email_log (booking_id, to_addr, subject, status, error, resend_id) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(opts.bookingId ?? null, opts.to, opts.subject, status, error ?? null, resendId ?? null)
      .run()
      .catch(() => {});
  if (!key) {
    await log("skipped", "RESEND_API_KEY is not set");
    return "skipped" as const;
  }
  try {
    const res = await fetch((await getEnv("RESEND_API_URL")) || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [opts.to], reply_to: opts.replyTo || SITE.email, subject: opts.subject, html: opts.html, text: opts.text }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const { id } = await res.json() as { id?: string };
    await log("sent", undefined, id);
    return "sent" as const;
  } catch (e) {
    await log("failed", e instanceof Error ? e.message : String(e));
    return "failed" as const;
  }
}


/** Fetch current delivery states with a single Resend request for the email log. */
export async function recentDeliveryStates(key: string) {
  const status = new Map<string, string>();
  try {
    const endpoint = new URL((await getEnv("RESEND_API_URL")) || "https://api.resend.com/emails");
    endpoint.searchParams.set("limit", "100");
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return status;
    const result = await response.json() as { data?: { id: string; last_event?: string }[] };
    for (const item of result.data ?? []) {
      if (item.last_event) status.set(item.id, item.last_event.replace(/^email\./, ""));
    }
  } catch {
    // The log remains usable with its locally recorded status.
  }
  return status;
}

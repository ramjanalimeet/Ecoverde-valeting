import { NextResponse } from "next/server";
import { SITE } from "@/data/site";
import { getDB, getEnv, getSetting } from "@/lib/db";
import { quoteConfirmation, quoteNotification, sendEmail } from "@/lib/email";
import { savePhotos } from "@/lib/photos";
import { serviceLabel, validatePhotos, validateQuote, type QuoteFields } from "@/lib/quote";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Light per-isolate rate limit (5 requests / 10 min / IP). For hard limits add a Cloudflare WAF rate-limiting rule on /api/quote.
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid submission." }, { status: 400 });
  }

  // Hidden spam-trap field. Autofill or a screen reader can fill it for a real customer, so we never
  // drop or block the request: it is saved and emailed as normal, only flagged "[Possible spam]".
  const possibleSpam = Boolean(String(form.get("ecv_hp") ?? "").trim());

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, message: "Too many requests — please call or WhatsApp us instead." },
      { status: 429 }
    );
  }

  const str = (k: string) => String(form.get(k) ?? "").trim();
  const fields: QuoteFields = {
    name: str("name"),
    phone: str("phone"),
    address: str("address"),
    email: str("email"),
    car: str("car"),
    pets: str("pets"),
    service: str("service"),
    message: str("message"),
  };
  // Structured details from the quote pop-up (all optional; older clients only send `car` / `message`).
  const carSize = str("car_size").slice(0, 80);
  const pkgName = str("package").slice(0, 120);
  const preferredTime = str("preferred_time").slice(0, 120);
  const note = str("note").slice(0, 300);
  const photos = form.getAll("photos").filter((p): p is File => p instanceof File && p.size > 0);

  const errors = { ...validateQuote(fields) };
  const photoErr = validatePhotos(photos);
  if (photoErr) Object.assign(errors, { photos: photoErr });
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors, message: "Please check the highlighted fields." }, { status: 422 });
  }

  const label = serviceLabel(fields.service, str("service_detail").slice(0, 80));

  // Only acknowledge a request after it has been saved to the dashboard.
  const db = await getDB();
  let bookingId: number;
  try {
    if (!db) throw new Error("D1 binding unavailable");
    const result = await db
      .prepare(
        `INSERT INTO bookings (name, phone, address, email, car, pets, service, service_label, message, photos_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(fields.name, fields.phone, fields.address, fields.email || null, fields.car, fields.pets || null, fields.service, label, fields.message || null, photos.length)
      .run();
    if (!result.success || !result.meta.last_row_id) throw new Error("D1 insert did not return a booking ID");
    bookingId = result.meta.last_row_id;
  } catch (error) {
    console.error("[quote] failed to save booking", error);
    return NextResponse.json(
      { ok: false, message: "Sorry — we couldn't save your request just now. Please try again, call, or WhatsApp us." },
      { status: 503 }
    );
  }

  // Keep the photos for the dashboard too (best effort — the request is already saved).
  const savedPhotos = await savePhotos(db, bookingId, photos);

  // 2) Email the business (with photos attached).
  const apiKey = await getEnv("RESEND_API_KEY");
  const to = (await getSetting("notify_email")) || (await getEnv("QUOTE_TO_EMAIL")) || SITE.email;
  const from = (await getEnv("QUOTE_FROM_EMAIL")) || "Ecoverde Website <quotes@ecoverdevaleting.co.uk>";
  const subject = `${possibleSpam ? "[Possible spam] " : ""}New quote request — ${fields.name} (${fields.car}, ${label})`;
  const logEmail = async (status: string, error?: string, resendId?: string) => {
    await db
      .prepare("INSERT INTO email_log (booking_id, to_addr, subject, status, error, resend_id) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(bookingId, to, subject, status, error ?? null, resendId ?? null)
      .run()
      .catch((e: unknown) => console.error("[quote] email log failed", e));
  };

  const popup = Boolean(carSize || pkgName || preferredTime);
  const rows: [string, string][] = [
    ["Name", fields.name],
    ["Phone", fields.phone],
    ["Email", fields.email || "Not given"],
    ["Postcode / area", fields.address],
    ...(popup
      ? ([
          ["Car size", carSize || "Not sure, please advise"],
          ["Package", pkgName || label],
          ["Preferred time", preferredTime || "No preference"],
          ["Car model / note", note || "—"],
          ["Service", label],
        ] as [string, string][])
      : ([
          ["Car", fields.car],
          ["Service", label],
          ["Message", fields.message],
        ] as [string, string][])),
    ["Pets", fields.pets],
    [
      "Photos",
      photos.length
        ? `${photos.length} attached to this email${savedPhotos ? ` (also in the dashboard)` : ""}`
        : "None",
    ],
    ...(possibleSpam
      ? ([["Spam check", "The hidden spam-trap field was filled in. This may be a bot, or a real customer whose browser autofilled it. Please check before ignoring."]] as [string, string][])
      : []),
  ];

  if (!apiKey) {
    console.error("[quote] RESEND_API_KEY is not set — notification email skipped.");
    await logEmail("skipped", "RESEND_API_KEY is not set");
  } else {
    try {
      const attachments = await Promise.all(
        photos.map(async (p, i) => ({
          filename: p.name.replace(/[^\w.\-]+/g, "_").slice(-80) || `photo-${i + 1}.jpg`,
          content: Buffer.from(await p.arrayBuffer()).toString("base64"),
        }))
      );
      const site = (await getEnv("NEXT_PUBLIC_SITE_URL")) || SITE.url;
      const content = quoteNotification(rows.filter(([, value]) => Boolean(value)), `${site}/login/bookings/${bookingId}`);
      // Resend HTTP API — works on Cloudflare Workers (no raw SMTP sockets needed).
      const res = await fetch((await getEnv("RESEND_API_URL")) || "https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: fields.email || undefined,
          subject,
          ...content,
          attachments: attachments.length ? attachments : undefined,
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
      const { id } = await res.json() as { id?: string };
      await logEmail("sent", undefined, id);
    } catch (e) {
      console.error("[quote] email send failed", e);
      await logEmail("failed", e instanceof Error ? e.message : String(e));
    }
  }

  if (fields.email && ![SITE.email, to].some((address) => address.toLowerCase() === fields.email.toLowerCase())) {
    await sendEmail({ to: fields.email, ...quoteConfirmation(fields.name, fields.phone), bookingId });
  }

  return NextResponse.json({ ok: true, id: bookingId });
}

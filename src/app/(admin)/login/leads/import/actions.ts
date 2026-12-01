"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth";
import { requireDB, STATUSES } from "@/lib/db";
import { NOT_SURE, QUOTE_OPTIONS } from "@/lib/quote";
import { ensureCsvTable } from "../data";
import { parseCsv } from "./csv";

export type ImportState =
  | { ok: true; imported: number; skipped: number; spam: number; warnings: string[] }
  | { ok: false; error: string };

const MAX_BYTES = 900_000; // stays under the 1 MB request limit for server actions
const MAX_ROWS = 5_000;
const CHUNK = 50;
const NOTE_TAG = "Imported from leads.csv";

/** Column names accepted for each field (first match wins). */
const COLUMNS = {
  sourceId: ["id"],
  date: ["date_received", "created_at", "date", "received"],
  name: ["name", "full_name"],
  phone: ["phone", "telephone", "mobile"],
  email: ["email", "e-mail"],
  address: ["address", "postcode"],
  car: ["car", "vehicle"],
  pets: ["pets"],
  service: ["service", "service_label"],
  message: ["notes", "message"],
  photos: ["photo_files", "photos"],
  status: ["status"],
} as const;

const clip = (s: string, max: number) => s.trim().slice(0, max);
const digits = (s: string) => s.replace(/\D/g, "");
const key = (name: string, phone: string, iso: string) => `${name.trim().toLowerCase()}|${digits(phone)}|${iso.slice(0, 16)}`;

function toStatus(raw: string) {
  const v = raw.trim().toLowerCase();
  if (v === "spam") return "cancelled";
  return STATUSES.find((s) => s.value === v || s.label.toLowerCase() === v)?.value ?? "new";
}

function toService(raw: string) {
  const v = raw.trim();
  const option = QUOTE_OPTIONS.find((o) => o.label.toLowerCase() === v.toLowerCase() || o.value === v.toLowerCase());
  if (option) return { service: option.value, label: option.label };
  const fallback = QUOTE_OPTIONS.find((o) => o.value === NOT_SURE)!;
  return { service: NOT_SURE, label: v ? clip(v, 120) : fallback.label };
}

export async function importLeads(_prev: ImportState | undefined, form: FormData): Promise<ImportState> {
  await requireAuth();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose your leads.csv file first." };
  if (file.size > MAX_BYTES) return { ok: false, error: "That file is too big. Split it into files under 900 KB and import them one at a time." };

  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { ok: false, error: "The file has no leads in it." };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = Object.fromEntries(
    Object.entries(COLUMNS).map(([field, names]) => [field, names.map((n) => header.indexOf(n)).find((i) => i >= 0) ?? -1])
  ) as Record<keyof typeof COLUMNS, number>;
  if (col.name < 0) return { ok: false, error: "The first row must be the column names, including a “name” column." };
  if (rows.length - 1 > MAX_ROWS) return { ok: false, error: `Import up to ${MAX_ROWS} leads at a time.` };

  const db = await requireDB();
  await ensureCsvTable(db);

  // What's already in the dashboard, so importing the same file twice adds nothing.
  const existing = await db
    .prepare("SELECT name, phone, created_at, notes FROM bookings")
    .all<{ name: string; phone: string; created_at: string; notes: string | null }>();
  const seenKeys = new Set(existing.results.map((r) => key(r.name, r.phone, r.created_at)));
  const seenIds = new Set(
    existing.results.flatMap((r) => (r.notes?.includes(NOTE_TAG) ? [...r.notes.matchAll(/old #(\d+)/g)].map((m) => m[1]) : []))
  );

  const warnings: string[] = [];
  const leads: unknown[][] = [];
  let skipped = 0;
  let spam = 0;

  rows.slice(1).forEach((cells, i) => {
    const cell = (field: keyof typeof COLUMNS) => (col[field] >= 0 ? (cells[col[field]] ?? "") : "");
    const line = i + 2;
    const name = clip(cell("name"), 100);
    if (!name) {
      warnings.push(`Row ${line}: no name, skipped.`);
      return;
    }
    const sourceId = digits(cell("sourceId"));
    const parsed = new Date(cell("date").trim());
    const created = Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
    const phone = clip(cell("phone"), 40);
    const k = key(name, phone, created);
    if ((sourceId && seenIds.has(sourceId)) || seenKeys.has(k)) {
      skipped++;
      return;
    }
    seenKeys.add(k);
    if (sourceId) seenIds.add(sourceId);

    const { service, label } = toService(cell("service"));
    const status = toStatus(cell("status"));
    if (status === "cancelled") spam++;
    const photos = cell("photos").split(/[;\n]/).map((p) => p.trim()).filter(Boolean);
    const note = [`${NOTE_TAG}${sourceId ? ` (old #${sourceId})` : ""}.`, photos.length ? `Photos: ${photos.join(", ")}` : ""]
      .filter(Boolean)
      .join(" ");
    const email = clip(cell("email"), 254);

    leads.push([
      created,
      created,
      name,
      phone,
      clip(cell("address"), 300),
      email || null,
      clip(cell("car"), 120),
      clip(cell("pets"), 40) || null,
      service,
      label,
      clip(cell("message"), 5000) || null,
      photos.length,
      status,
      note,
    ]);
  });

  try {
    for (let i = 0; i < leads.length; i += CHUNK) {
      const statements = leads.slice(i, i + CHUNK).flatMap((values) => [
        db
          .prepare(
            `INSERT INTO bookings (created_at, updated_at, name, phone, address, email, car, pets, service, service_label, message, photos_count, status, notes, message_read)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
          )
          .bind(...values),
        db.prepare("INSERT OR IGNORE INTO csv_leads (booking_id) VALUES (last_insert_rowid())"),
      ]);
      const results = await db.batch(statements);
      if (results.some((r) => !r.success)) throw new Error("D1 write failed");
    }
  } catch (error) {
    console.error("[import] failed", error);
    return { ok: false, error: "Couldn't save the leads. Nothing after the last saved batch was imported — try again; leads already saved will be skipped." };
  }

  revalidatePath("/login", "layout");
  return { ok: true, imported: leads.length, skipped, spam, warnings: warnings.slice(0, 10) };
}

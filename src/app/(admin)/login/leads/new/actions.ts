"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { requireDB } from "@/lib/db";
import { NOT_SURE, serviceLabel } from "@/lib/quote";

const columns = ["name", "phone", "email", "address", "car", "notes"] as const;
type Lead = Record<(typeof columns)[number], string>;
type EntryState = { error: string; values: Record<string, string>; attempt: number };

export async function addLeads(previous: EntryState | undefined, form: FormData): Promise<EntryState> {
  await requireAuth();
  const field = (name: string) => String(form.get(name) ?? "");
  const bulk = field("mode") === "bulk";
  const raw = field("rows");
  const single = Object.fromEntries(columns.map((key) => [key, field(key).trim()])) as Lead;
  const values: Record<string, string> = bulk ? { rows: raw.slice(0, 64_000) } : { ...single, service: field("service") };
  const fail = (error: string) => ({ error, values, attempt: (previous?.attempt ?? 0) + 1 });
  if (bulk && raw.length > 64_000) return fail("Paste a smaller batch, up to 50 leads at a time.");

  const lines = raw.split(/\r?\n/).map((line, index) => ({ cells: line.split("\t").map((cell) => cell.trim()), row: index + 1 }));
  const entries = bulk ? lines.filter(({ cells }) => cells.some(Boolean)) : [];
  if (entries[0]?.cells.slice(0, 3).map((cell) => cell.toLowerCase()).join(",") === "name,phone,email") entries.shift();
  if (bulk && (entries.length === 0 || entries.length > 50)) return fail("Paste between 1 and 50 leads.");
  if (entries.some(({ cells }) => cells.length > columns.length)) return fail("Use up to six columns in the order shown.");

  const leads = bulk ? entries.map(({ cells, row }) => ({
    lead: Object.fromEntries(columns.map((key, i) => [key, cells[i] ?? ""])) as Lead,
    row,
  })) : [{ lead: single, row: 1 }];
  const service = bulk ? NOT_SURE : field("service") || NOT_SURE;
  const label = serviceLabel(service);
  if (!label) return fail("Choose a valid service.");

  for (const { lead, row } of leads) {
    const prefix = bulk ? `Row ${row}: ` : "";
    if (!lead.name || lead.name.length > 100) return fail(prefix + "Enter a name up to 100 characters.");
    if (!lead.phone && !lead.email) return fail(prefix + "Enter a phone number or email address.");
    if (lead.phone && (!/^\+?[\d ()-]{7,35}$/.test(lead.phone) || lead.phone.replace(/\D/g, "").length < 7)) {
      return fail(prefix + "Enter a valid phone number.");
    }
    if (lead.email && (lead.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))) {
      return fail(prefix + "Enter a valid email address.");
    }
    if (lead.address.length > 200 || lead.car.length > 100 || lead.notes.length > 1000) {
      return fail(prefix + "Keep the address under 200 characters, the vehicle under 100, and notes under 1,000.");
    }
  }

  try {
    const db = await requireDB();
    const results = await db.batch(leads.map(({ lead }) => db.prepare(
      "INSERT INTO bookings (name, phone, email, address, car, service, service_label, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(lead.name, lead.phone, lead.email || null, lead.address, lead.car, service, label, lead.notes || null)));
    if (results.some((result) => !result.success)) throw new Error("D1 write failed");
  } catch (error) {
    console.error("[leads] failed to save", error);
    return fail("Couldn't save the leads. Please try again.");
  }
  revalidatePath("/login", "layout");
  redirect("/login/leads?added=1");
}

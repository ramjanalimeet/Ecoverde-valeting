import { isAuthenticated } from "@/lib/auth";
import { getDB, statusLabel, type Booking } from "@/lib/db";
import { leadSql, parseLeadQuery } from "../query";

export const dynamic = "force-dynamic";

const MAX_ROWS = 10_000;

const COLUMNS: [string, (b: Booking) => string | number | null][] = [
  ["ID", (b) => b.id],
  ["Received", (b) => b.created_at],
  ["Name", (b) => b.name],
  ["Phone", (b) => b.phone],
  ["Email", (b) => b.email],
  ["Address", (b) => b.address],
  ["Vehicle", (b) => b.car],
  ["Service", (b) => b.service_label],
  ["Status", (b) => statusLabel(b.status)],
  ["Pets", (b) => b.pets],
  ["Message", (b) => b.message],
  ["Private notes", (b) => b.notes],
];

/** Quotes a CSV cell and defuses spreadsheet formulas (phone numbers like "+44 …" are left alone). */
function cell(value: string | number | null) {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s) && !/^\+?[\d ()-]+$/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Downloads the leads matching the current filters as a CSV file. */
export async function GET(request: Request) {
  if (!(await isAuthenticated())) return new Response("Unauthorised", { status: 401 });
  const db = await getDB();
  if (!db) return new Response("Database not connected", { status: 503 });

  const { where, binds, order } = leadSql(parseLeadQuery(new URL(request.url).searchParams));
  const rows = await db
    .prepare(`SELECT * FROM bookings ${where} ORDER BY ${order} LIMIT ?`)
    .bind(...binds, MAX_ROWS)
    .all<Booking>();

  const lines = [COLUMNS.map(([h]) => h).join(","), ...rows.results.map((b) => COLUMNS.map(([, get]) => cell(get(b))).join(","))];
  const date = new Date().toISOString().slice(0, 10);
  return new Response(`﻿${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ecoverde-leads-${date}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

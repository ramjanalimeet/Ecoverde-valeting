import type { D1Database } from "@/lib/db";

let ready: Promise<unknown> | null = null;

/**
 * Leads imported from leads.csv are tracked in `csv_leads` (migration 0004).
 * Creating it here too means the dashboard keeps working if that migration hasn't run yet.
 */
export function ensureCsvTable(db: D1Database) {
  ready ??= db
    .prepare("CREATE TABLE IF NOT EXISTS csv_leads (booking_id INTEGER PRIMARY KEY REFERENCES bookings(id) ON DELETE CASCADE)")
    .run()
    .catch((error) => {
      ready = null;
      throw error;
    });
  return ready;
}

/** SQL expression: 1 when the booking row came from a CSV import. */
export const IMPORTED_SQL = "EXISTS (SELECT 1 FROM csv_leads c WHERE c.booking_id = bookings.id)";

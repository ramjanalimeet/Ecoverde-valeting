import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "./db";

/** Minimal typing for the Cloudflare R2 binding we use. */
export interface R2ObjectBody {
  body: ReadableStream;
  size: number;
  httpMetadata?: { contentType?: string };
}
export interface R2Bucket {
  put(key: string, value: ArrayBuffer, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectBody | null>;
  delete(keys: string | string[]): Promise<void>;
}

export type BookingPhoto = {
  id: number;
  booking_id: number;
  r2_key: string;
  name: string;
  type: string;
  size: number;
  created_at: string;
};

/** Image types the quote form accepts, keyed by file extension (some browsers send no MIME type). */
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};
/** Types every browser can show inline; HEIC/HEIF are offered as downloads instead. */
export const SHOWABLE = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Returns the R2 bucket for customer photos, or null when the PHOTOS binding isn't available. */
export async function getPhotoBucket(): Promise<R2Bucket | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return ((env as { PHOTOS?: R2Bucket }).PHOTOS as R2Bucket | undefined) ?? null;
  } catch {
    return null;
  }
}

let ready: Promise<unknown> | null = null;
/** Same table as migrations/0005; created here too so photos work before that migration is applied. */
export function ensurePhotoTable(db: D1Database) {
  ready ??= db
    .prepare(
      `CREATE TABLE IF NOT EXISTS booking_photos (
         id INTEGER PRIMARY KEY AUTOINCREMENT,
         booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
         r2_key TEXT NOT NULL UNIQUE,
         name TEXT NOT NULL,
         type TEXT NOT NULL,
         size INTEGER NOT NULL DEFAULT 0,
         created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
       )`
    )
    .run()
    .then(() => db.prepare("CREATE INDEX IF NOT EXISTS idx_booking_photos_booking ON booking_photos (booking_id)").run())
    .catch((error) => {
      ready = null;
      throw error;
    });
  return ready;
}

const safeName = (name: string, i: number) => {
  const clean = name.replace(/[^\w.\-]+/g, "_").replace(/^_+/, "").slice(-80);
  return clean || `photo-${i + 1}.jpg`;
};

const typeOf = (file: File) => {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return Object.values(TYPES).includes(file.type) ? file.type : TYPES[ext] ?? "image/jpeg";
};

/**
 * Stores a booking's photos in R2 and records them. Returns how many were saved;
 * never throws, so a storage problem can't lose the customer's request.
 */
export async function savePhotos(db: D1Database, bookingId: number, files: File[]): Promise<number> {
  if (!files.length) return 0;
  const bucket = await getPhotoBucket();
  if (!bucket) {
    console.error("[photos] PHOTOS R2 binding is missing — photos were not stored.");
    return 0;
  }
  let saved = 0;
  try {
    await ensurePhotoTable(db);
    const stamp = Date.now().toString(36);
    for (const [i, file] of files.entries()) {
      const name = safeName(file.name, i);
      const type = typeOf(file);
      const key = `bookings/${bookingId}/${stamp}-${i + 1}-${name}`;
      try {
        await bucket.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: type } });
        await db
          .prepare("INSERT INTO booking_photos (booking_id, r2_key, name, type, size) VALUES (?, ?, ?, ?, ?)")
          .bind(bookingId, key, name, type, file.size)
          .run();
        saved++;
      } catch (error) {
        console.error("[photos] failed to store", key, error);
      }
    }
  } catch (error) {
    console.error("[photos] could not prepare photo storage", error);
  }
  return saved;
}

export async function listPhotos(db: D1Database, bookingId: number): Promise<BookingPhoto[]> {
  await ensurePhotoTable(db);
  const rows = await db.prepare("SELECT * FROM booking_photos WHERE booking_id = ? ORDER BY id").bind(bookingId).all<BookingPhoto>();
  return rows.results;
}

/** Removes a booking's photos from R2 and the database (used when a request is deleted). */
export async function deletePhotos(db: D1Database, bookingId: number) {
  try {
    const photos = await listPhotos(db, bookingId);
    if (!photos.length) return;
    const bucket = await getPhotoBucket();
    if (bucket) await bucket.delete(photos.map((p) => p.r2_key));
    await db.prepare("DELETE FROM booking_photos WHERE booking_id = ?").bind(bookingId).run();
  } catch (error) {
    console.error("[photos] failed to delete photos for booking", bookingId, error);
  }
}

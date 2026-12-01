import { isAuthenticated } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { ensurePhotoTable, getPhotoBucket, SHOWABLE, type BookingPhoto } from "@/lib/photos";

export const dynamic = "force-dynamic";

/** Serves a customer photo to the signed-in dashboard user only. Add ?download=1 to save it. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAuthenticated())) return new Response("Unauthorised", { status: 401 });
  const id = Number((await params).id);
  const db = await getDB();
  const bucket = await getPhotoBucket();
  if (!db || !bucket || !Number.isSafeInteger(id)) return new Response("Not found", { status: 404 });

  await ensurePhotoTable(db);
  const photo = await db.prepare("SELECT * FROM booking_photos WHERE id = ?").bind(id).first<BookingPhoto>();
  const object = photo ? await bucket.get(photo.r2_key) : null;
  if (!photo || !object) return new Response("Not found", { status: 404 });

  const download = new URL(request.url).searchParams.has("download") || !SHOWABLE.has(photo.type);
  return new Response(object.body, {
    headers: {
      "Content-Type": photo.type.startsWith("image/") ? photo.type : "application/octet-stream",
      "Content-Length": String(object.size),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${photo.name.replace(/"/g, "")}"`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

import { isAuthenticated } from "@/lib/auth";
import { unreadThreads } from "@/lib/inbox";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await isAuthenticated()) return new Response(null, { status: 401 });
  return Response.json({ count: (await unreadThreads()).length }, { headers: { "Cache-Control": "no-store" } });
}

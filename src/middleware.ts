import { NextResponse, type NextRequest } from "next/server";

/**
 * Every page URL on this site is lowercase, so a mistyped or hand-shared link such as /About or
 * /Car-Detailing would otherwise be a 404. Send it to the lowercase page with a permanent redirect,
 * which also passes on any link value. The matcher only lets paths that contain a capital letter,
 * and no file extension, reach this, so ordinary requests never run it.
 *
 * Kept as `middleware` (Edge runtime) rather than the newer `proxy` file: Proxy always runs on the
 * Node.js runtime, which OpenNext supports on Cloudflare only experimentally.
 */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const lower = url.pathname.toLowerCase();
  if (lower === url.pathname) return NextResponse.next();
  url.pathname = lower;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: [
    // A capital letter somewhere in the path; not Next.js internals, the API, or files with an extension
    "/((?!_next/|api/)(?:[^.]*[A-Z][^.]*))",
  ],
};

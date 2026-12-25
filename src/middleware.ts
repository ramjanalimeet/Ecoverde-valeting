import { NextResponse, type NextRequest } from "next/server";
import { REDIRECT_MAP } from "@/data/live-urls";

/**
 * One permanent (301) redirect to the clean URL of a page, in a single hop:
 *
 * - Trailing slash: /chiswick/ → /chiswick. The sitemap, canonicals and internal links all use the
 *   slashless form. next.config.ts sets skipTrailingSlashRedirect, so Next.js no longer answers these
 *   with its own 308 (which, for an old URL, used to land on a 404 or start a redirect chain).
 * - Capital letters: /About → /about. Every page URL on this site is lowercase.
 * - A tracking query written without its "?": /ladbroke-grove-w10/utm_source=google&… → /ladbroke-grove-w10.
 * - Then the tidy path is looked up in REDIRECT_MAP, so /book-mobile-car-valeting/ goes straight to /contact.
 *
 * public/_redirects answers some of these first on Cloudflare; this covers everything else, and `next dev`.
 * Kept as `middleware` (Edge runtime) rather than the newer `proxy` file: Proxy always runs on the
 * Node.js runtime, which OpenNext supports on Cloudflare only experimentally.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let path = pathname.toLowerCase().replace(/\/utm_[a-z]+=.*$/, "");
  if (path.length > 1) path = path.replace(/\/+$/, "") || "/";
  const dest = REDIRECT_MAP[path] ?? path;
  if (dest === pathname) return NextResponse.next();

  // A plain URL, not nextUrl.clone(): with skipTrailingSlashRedirect, NextURL keeps the request's trailing
  // slash and would put it back on the new path (/chiswick/ → /chiswick/, a loop).
  const url = new URL(request.url);
  const [destPath, hash] = dest.split("#");
  url.pathname = destPath || "/";
  if (hash) url.hash = hash;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: [
    // Page paths only: not Next.js internals, the API, or files with an extension
    "/((?!_next/|api/)[^.]*)",
  ],
};

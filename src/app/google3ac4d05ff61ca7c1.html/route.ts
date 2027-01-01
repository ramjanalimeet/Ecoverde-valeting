/**
 * Google Search Console ownership file. Keep it: removing it un-verifies the property.
 * A route rather than a file in public/, because Cloudflare redirects public/*.html to the address without .html.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response("google-site-verification: google3ac4d05ff61ca7c1.html", {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

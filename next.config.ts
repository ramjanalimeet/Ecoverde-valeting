import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { LEGACY_REDIRECTS } from "./src/data/live-urls";

const nextConfig: NextConfig = {
  images: {
    // Images in /public are already optimised WebP/PNG. Serving them as-is avoids needing
    // a Cloudflare Images binding for on-the-fly resizing.
    unoptimized: true,
  },
  poweredByHeader: false,
  // Trailing slashes are removed with a single 301 in src/middleware.ts (straight to the final page for old
  // URLs), instead of Next.js's own 308 to the slashless path.
  skipTrailingSlashRedirect: true,
  // The dashboard now lives at /login — keep old links (incl. notification emails) working.
  async redirects() {
    return [
      { source: "/dashboard", destination: "/login", permanent: true },
      { source: "/dashboard/:path*", destination: "/login/:path*", permanent: true },
      ...LEGACY_REDIRECTS.map((r) => ({ ...r, statusCode: 301 as const })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;

// Makes Cloudflare bindings / .dev.vars available during `next dev`.
initOpenNextCloudflareForDev();

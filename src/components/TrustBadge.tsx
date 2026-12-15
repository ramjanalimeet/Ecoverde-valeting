"use client";

import { useEffect } from "react";
import { afterInteraction } from "@/lib/defer";

const CERT_SRC = "https://cdn.trustindex.io/loader-cert.js?8eef63b1534d0868cd56d60c3e9";

/**
 * Trustindex's floating "Excellent Service" badge, on every page of the site. It lives in the site
 * layout, so it loads once and stays put across page changes. The script is kept out of start-up:
 * it loads after the visitor first interacts, or a few seconds after the page has finished loading.
 *
 * The badge (.ti-sticky-button) is pinned to the bottom of the viewport; globals.css lifts it above
 * the phone sticky contact bar and hides it over the footer.
 */
export default function TrustBadge() {
  useEffect(() => {
    let delay: ReturnType<typeof setTimeout> | undefined;
    const cancel = afterInteraction(() => {
      // a short pause, so the script doesn't compete with whatever the visitor just did
      delay = setTimeout(() => {
        if (document.getElementById("ti-badge")) return;
        const holder = document.createElement("div");
        holder.id = "ti-badge";
        const s = document.createElement("script");
        s.async = true;
        s.src = CERT_SRC;
        holder.appendChild(s);
        document.body.appendChild(holder);
      }, 1000);
    }, 3000);
    return () => {
      cancel();
      clearTimeout(delay);
    };
  }, []);
  return null;
}

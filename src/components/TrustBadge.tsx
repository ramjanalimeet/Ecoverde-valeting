"use client";

import { useEffect } from "react";
import { afterInteraction } from "@/lib/defer";

const CERT_SRC = "https://cdn.trustindex.io/loader-cert.js?8eef63b1534d0868cd56d60c3e9";

/**
 * Trustindex's floating "Excellent Service" badge, on every page of the site. It lives in the site
 * layout, so it loads once and stays put across page changes. The script is kept out of start-up:
 * it loads after the visitor first interacts, or a few seconds after the page has finished loading.
 *
 * The badge is pinned to the bottom of the viewport, where it would cover the phone sticky contact
 * bar; whatever fixed element it creates is tagged [data-ti-float] so CSS can lift it above the bar
 * and hide it over the footer (see globals.css).
 */
export default function TrustBadge() {
  useEffect(() => {
    let queued = false;
    const tag = () => {
      queued = false;
      document.querySelectorAll<HTMLElement>(".ti-sticky-button").forEach((el) => {
        for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) {
          if (n.hasAttribute("data-ti-float")) break;
          if (getComputedStyle(n).position === "fixed") {
            n.setAttribute("data-ti-float", "");
            break;
          }
        }
      });
    };
    const mo = new MutationObserver(() => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(tag);
      }
    });
    let delay: ReturnType<typeof setTimeout> | undefined;
    let stop: ReturnType<typeof setTimeout> | undefined;
    const cancel = afterInteraction(() => {
      // a short pause, so the script doesn't compete with whatever the visitor just did
      delay = setTimeout(() => {
        if (document.querySelector(`script[src="${CERT_SRC}"]`)) return;
        mo.observe(document.body, { childList: true, subtree: true });
        const holder = document.createElement("div");
        holder.id = "ti-badge";
        const s = document.createElement("script");
        s.async = true;
        s.src = CERT_SRC;
        holder.appendChild(s);
        document.body.appendChild(holder);
        // the badge appears within a few seconds of the script loading; stop watching after that
        stop = setTimeout(() => {
          tag();
          mo.disconnect();
        }, 30000);
      }, 1000);
    }, 3000);
    return () => {
      cancel();
      clearTimeout(delay);
      clearTimeout(stop);
      mo.disconnect();
    };
  }, []);
  return null;
}

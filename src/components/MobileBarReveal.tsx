"use client";

import { useEffect } from "react";

/**
 * Shows the sticky contact bar (phones & tablets) only after the visitor scrolls down, and hides it
 * again — together with the floating WhatsApp button and the Trustindex "Excellent Service" badge —
 * once the footer comes into view, so nothing covers the footer (html.mbar-on / html.ft-on).
 */
export default function MobileBarReveal() {
  useEffect(() => {
    const root = document.documentElement;
    let ticking = false;
    const update = () => {
      ticking = false;
      root.classList.toggle("mbar-on", scrollY > Math.min(320, innerHeight * 0.4));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    onScroll(); // first check in the next frame, so it doesn't force a layout during hydration
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });

    // Footer in view → hide the floating extras. Re-attaches if the footer element is replaced
    // (e.g. the 404 page renders its own).
    const io = new IntersectionObserver((entries) => root.classList.toggle("ft-on", entries.some((e) => e.isIntersecting)), {
      rootMargin: "0px 0px -40px 0px",
    });
    let footer: Element | null = null;
    const watchFooter = () => {
      const f = document.querySelector("footer.ft");
      if (f === footer) return;
      if (footer) io.unobserve(footer);
      footer = f;
      if (f) io.observe(f);
      else root.classList.remove("ft-on");
    };
    watchFooter();
    const mo = new MutationObserver(watchFooter);
    mo.observe(document.body, { childList: true });

    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      io.disconnect();
      mo.disconnect();
      root.classList.remove("mbar-on", "ft-on");
    };
  }, []);
  return null;
}

"use client";

import { useEffect } from "react";

/**
 * Turns on smooth scrolling (html.smooth-scroll, see globals.css) only once the page has loaded.
 *
 * A page opened with a hash (/#faq, /services → /#services) then jumps straight to its section
 * instead of animating there. While the browser animates that first jump it aims at where the
 * section was when the animation started, so anything that grows above it meanwhile made it land
 * short, and Chrome reported the landing as a layout shift. In-page links (footer "How It Works",
 * the hero's scroll cue…) still glide.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const enable = () => {
      frame = requestAnimationFrame(() => root.classList.add("smooth-scroll"));
    };
    if (document.readyState === "complete") enable();
    else addEventListener("load", enable, { once: true });
    return () => {
      removeEventListener("load", enable);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}

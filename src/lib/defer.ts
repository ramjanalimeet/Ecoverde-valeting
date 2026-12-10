/**
 * Runs `fn` once, after the visitor first interacts with the page (touch, click, wheel, key), or,
 * when `idleAfterLoadMs` is given, once the page has finished loading and that many ms have passed
 * (in an idle moment). Used to keep heavy third-party scripts (Google Analytics, Trustindex) out of
 * the page's start-up, where they block the main thread while the page is becoming usable.
 * Returns a cancel function.
 */
// Not "scroll": the browser fires it for its own scrolling too (e.g. gliding to a #link on load),
// and a real scroll by the visitor always starts with touch, wheel, a key or the scrollbar (pointer).
const EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

export function afterInteraction(fn: () => void, idleAfterLoadMs?: number): () => void {
  let done = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let idle: number | undefined;

  const cleanup = () => {
    EVENTS.forEach((e) => removeEventListener(e, run, true));
    removeEventListener("load", onLoad);
    clearTimeout(timer);
    if (idle !== undefined && "cancelIdleCallback" in window) cancelIdleCallback(idle);
  };
  function run() {
    if (done) return;
    done = true;
    cleanup();
    fn();
  }
  function onLoad() {
    timer = setTimeout(() => {
      if ("requestIdleCallback" in window) idle = requestIdleCallback(run, { timeout: 2000 });
      else run();
    }, idleAfterLoadMs);
  }

  EVENTS.forEach((e) => addEventListener(e, run, { capture: true, passive: true, once: true }));
  if (idleAfterLoadMs !== undefined) {
    if (document.readyState === "complete") onLoad();
    else addEventListener("load", onLoad, { once: true });
  }
  return () => {
    done = true;
    cleanup();
  };
}

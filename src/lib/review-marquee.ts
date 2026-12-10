import data from "@/content/clone/reviews.json";

type Review = { n: string; d: string; t: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function reviewCard(r: Review, hidden: boolean) {
  return (
    `<article class="rcard"${hidden ? ' aria-hidden="true"' : ""}><div class="rc-top"><span class="av">${esc(r.n.charAt(0))}</span>` +
    `<div class="who"><b>${esc(r.n)}</b><small>${esc(r.d)} · Google</small></div>${data.gicon}</div>` +
    `<div class="stars">★★★★★</div><p>${esc(r.t)}</p></article>`
  );
}

/** One marquee row: the cards twice over (for a seamless loop); the repeat is hidden from screen readers. */
function track(list: Review[]) {
  return list.map((r) => reviewCard(r, false)).join("") + list.map((r) => reviewCard(r, true)).join("");
}

/**
 * Fills the homepage review marquee (#mqTop / #mqBot) on the server. They used to be filled after
 * hydration, which made the page ~440px taller while an anchor link (/#faq, /#areas…) was
 * already scrolling, so it landed short of its section.
 */
export function fillReviewMarquee(html: string) {
  const half = Math.ceil(data.reviews.length / 2);
  return html
    .replace('<div class="mq-track" id="mqTop"></div>', () => `<div class="mq-track" id="mqTop">${track(data.reviews.slice(0, half))}</div>`)
    .replace('<div class="mq-track rev" id="mqBot"></div>', () => `<div class="mq-track rev" id="mqBot">${track(data.reviews.slice(half))}</div>`);
}

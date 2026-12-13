/**
 * Shared markup for the hand-written service pages (/steam-cleaning, /car-interior-deep-clean-west-london).
 * Everything uses the live site's own classes (page-hero, block, band-paper, article-prose, faq, imgband…),
 * so these pages pick up the normal site styles from clone.css and sit inside the usual header and footer.
 */

export const BASE = "https://ecoverdevaleting.co.uk";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const ARROW =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
const PHONE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:17px;height:17px"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"></path></svg>';
const WHATSAPP =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"></path></svg>';

/** Buttons. `quote` opens the site's quote pop-up (any [data-book] element does). */
export const btn = {
  quote: (label: string, cls = "btn btn-primary") => `<button class="${cls}" data-book="">${esc(label)} ${ARROW}</button>`,
  call: (label: string, tel: string, cls = "btn btn-outline") => `<a class="${cls}" href="tel:${tel}">${PHONE} ${esc(label)}</a>`,
  whatsapp: (label: string) =>
    `<a class="btn btn-wa" href="https://wa.me/447495400369" target="_blank" rel="noopener">${WHATSAPP} ${esc(label)}</a>`,
  link: (label: string, href: string, cls = "btn btn-primary") => `<a class="${cls}" href="${href}">${esc(label)} ${ARROW}</a>`,
};

/** Responsive <picture> for a photo with pre-built size variants in /assets/img/opt (+ avif). */
export function picture(name: string, ext: string, w: number, h: number, widths: number[], alt: string, sizes: string, extra = 'loading="lazy" decoding="async"') {
  const all = [...widths.map((x) => ({ x, opt: true })), { x: w, opt: false }];
  const avif = all.map(({ x, opt }) => (opt ? `/assets/img/avif/opt/${name}-${x}.avif ${x}w` : `/assets/img/avif/${name}.avif ${x}w`)).join(", ");
  const webp = all.map(({ x, opt }) => (opt ? `/assets/img/opt/${name}-${x}.webp ${x}w` : `/assets/img/${name}.${ext} ${x}w`)).join(", ");
  return `<picture><source type="image/avif" srcset="${avif}" sizes="${sizes}"><img src="/assets/img/${name}.${ext}" alt="${esc(alt)}" width="${w}" height="${h}" srcset="${webp}" sizes="${sizes}" ${extra}></picture>`;
}

/** Page hero: background photo, breadcrumb, eyebrow, H1, intro, trust badges and buttons. */
export function hero(o: { photo: string; crumb: string; eyebrow: string; h1: string; intro: string; trust: string[]; actions: string }) {
  return `<section class="page-hero"><div class="page-hero-bg">${o.photo}</div><div class="wrap">
  <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>${esc(o.crumb)}</nav>
  <span class="eyebrow">${esc(o.eyebrow)}</span>
  <h1>${esc(o.h1)}</h1>
  <p>${o.intro}</p>
  <ul class="sp-trust">${o.trust.map((t) => `<li>${t}</li>`).join("")}</ul>
  <div class="hero-cta" style="margin-top:26px">${o.actions}</div>
</div></section>`;
}

/** A content section in the site's readable article style. `paper` gives the pale green band. */
export const section = (inner: string, o: { paper?: boolean; id?: string } = {}) =>
  `<section class="block${o.paper ? " band-paper" : ""}"${o.id ? ` id="${o.id}"` : ""}><div class="wrap narrow article-prose sp-prose">${inner}</div></section>`;

export type Faq = { q: string; a: string };

/** FAQ accordion (one open at a time, handled by CloneEnhancer). Answers may contain links. */
export const faqSection = (faqs: Faq[], o: { paper?: boolean } = {}) =>
  `<section class="block${o.paper ? " band-paper" : ""}" id="faq"><div class="wrap">
  <div class="section-head reveal" style="margin-bottom:30px"><h2 class="title">Frequently asked questions</h2></div>
  <div class="faq-grid">
    ${faqs.map((f) => `<details class="faq"><summary>${esc(f.q)}<span class="pm"></span></summary><div class="ans"><p>${f.a}</p></div></details>`).join("\n    ")}
  </div>
</div></section>`;

/** The site's photo-backed booking band (id="quote-cta", so blog helpers can find it). */
export const bookBand = (o: { h2: string; text: string; actions: string; after: string }) =>
  `<section class="imgband cta-band-img" id="quote-cta"><div class="imgband-bg">${picture(
    "cta-band",
    "webp",
    1440,
    804,
    [640, 760, 960],
    "Mobile car valeting",
    "100vw",
  )}</div><div class="wrap"><div class="reveal sp-book"><h2>${esc(o.h2)}</h2><p>${o.text}</p><div class="cta-actions">${o.actions}</div><p>${o.after}</p></div></div></section>`;

import pages from "@/content/clone/pages.json";
import { LIVE_AREA_URLS, RETIRED_URLS } from "@/data/live-urls";
import { SITE } from "@/data/site";

/**
 * Blog SEO layer: topic clusters for every guide, used to
 *  - add a table of contents to long articles,
 *  - end each article with its most relevant service and three related guides,
 *  - give every service and location page a "Helpful guides" block (links into the blog),
 *  - list the Journal posts (database, /journal/…) on the /blog index with the other guides (withJournalPosts),
 *  - fill gaps in the article schema (description, author/publisher URLs, FAQPage).
 */

type Topic =
  | "valeting" | "detailing" | "cost" | "choosing" | "eco" | "wash" | "paint" | "ceramic" | "interior" | "mould"
  | "leather" | "restoration" | "classic" | "lease" | "sale" | "seasonal" | "softtop" | "local";

type GuideMeta = { topics: Topic[]; service: string };

/** Cloned articles (root URLs) — topics and the service page each one supports. */
const ARTICLES: Record<string, GuideMeta> = {
  "7-benefits-of-mobile-car-valeting-service": { topics: ["valeting", "choosing"], service: "/valeting-service" },
  "8-trust-checks-to-verify-insured-mobile-car-detailing-technicians-london-before-you-book": { topics: ["choosing", "detailing"], service: "/car-detailing" },
  "affordable-valeting-service-guide": { topics: ["cost", "valeting", "local"], service: "/valeting-service" },
  "can-a-rusty-car-be-restored": { topics: ["restoration", "classic"], service: "/car-restoration" },
  "car-detailing-2026-west-londons-best-mobile-service": { topics: ["detailing", "paint"], service: "/car-detailing" },
  "car-restoration-increase-resale-value": { topics: ["restoration", "sale"], service: "/car-restoration" },
  "car-valet-cost-guide": { topics: ["cost", "valeting"], service: "/valeting-service" },
  "eco-car-detailing-tips-west-london": { topics: ["detailing", "eco", "paint", "local"], service: "/car-detailing" },
  "everything-about-car-valeting": { topics: ["valeting", "cost"], service: "/valeting-service" },
  "exterior-detailing-complete-guide": { topics: ["detailing", "paint"], service: "/car-detailing" },
  "how-to-choose-car-valeting-in-london": { topics: ["choosing", "valeting"], service: "/valeting-service" },
  "how-to-choose-the-best-mobile-car-wash-near-me-london-a-busy-drivers-eco-friendly-checklist": { topics: ["wash", "choosing", "eco"], service: "/mobile-car-wash" },
  "interior-car-valeting-service-guide": { topics: ["interior", "valeting"], service: "/car-interior-deep-clean-west-london" },
  "joy-of-professional-car-valeting": { topics: ["valeting"], service: "/valeting-service" },
  "london-weather-car-detailing": { topics: ["seasonal", "paint", "detailing"], service: "/car-detailing" },
  "role-of-ceramic-coating": { topics: ["ceramic", "paint", "cost"], service: "/car-ceramic-coating" },
  "summer-car-care-guide": { topics: ["seasonal", "paint"], service: "/valeting-service" },
  "how-to-remove-mould-and-damp-smell-from-your-car": { topics: ["mould", "interior"], service: "/car-interior-mould-removal" },
  "mobile-valeting-luxury-classic-cars": { topics: ["classic", "detailing"], service: "/classic-car-detailing" },
  "mobile-ceramic-coating-explained": { topics: ["ceramic", "paint"], service: "/car-ceramic-coating" },
  "how-to-check-mobile-car-valet-reviews": { topics: ["choosing"], service: "/valeting-service" },
  "car-paint-protection-options-compared": { topics: ["ceramic", "paint"], service: "/car-ceramic-coating" },
  "interior-deep-clean-vs-upholstery-shampoo": { topics: ["interior"], service: "/car-interior-deep-clean-west-london" },
  "eco-friendly-mobile-car-valeting-checks": { topics: ["eco", "choosing"], service: "/valeting-service" },
  "mobile-car-valeting-at-home-or-office": { topics: ["valeting"], service: "/valeting-service" },
  "car-restoration-vs-detailing": { topics: ["restoration", "detailing"], service: "/car-restoration" },
  "car-valeting-vs-detailing": { topics: ["valeting", "detailing"], service: "/car-detailing" },
  "car-detailing-west-london-guide": { topics: ["detailing", "paint", "ceramic"], service: "/car-detailing" },
  "machine-polishing-explained": { topics: ["paint"], service: "/paint-correction-london" },
  "mobile-valeting-vs-car-wash": { topics: ["wash", "valeting"], service: "/mobile-car-wash" },
  "car-cleaning-myths": { topics: ["wash", "paint"], service: "/paint-correction-london" },
  "leather-car-seat-care": { topics: ["leather", "interior"], service: "/car-leather-upholstery-detailing" },
  "end-of-lease-car-prep": { topics: ["lease", "sale", "valeting"], service: "/car-lease-return-valet-in-london" },
  "convertible-roof-cleaning": { topics: ["softtop", "classic"], service: "/soft-top-cleaning-proofing-in-london" },
  "pet-hair-removal-car": { topics: ["interior"], service: "/car-interior-deep-clean-west-london" },
  "water-log-detailing": { topics: ["mould", "interior"], service: "/car-interior-mould-removal" },
  "how-often-wash-car": { topics: ["wash", "paint"], service: "/mobile-car-wash" },
  "winter-car-care-road-salt": { topics: ["seasonal", "paint"], service: "/valeting-service" },
  "car-valeting-gift-vouchers-christmas": { topics: ["seasonal", "valeting"], service: "/gift-vouchers" },
  "why-car-windows-mist-up-inside": { topics: ["interior", "seasonal", "mould"], service: "/car-interior-deep-clean-west-london" },
};

/** Journal posts (database, seeded from content/blog/*.md). Keep in step with those files. */
const JOURNAL: (GuideMeta & {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  date: string;
  cat: string;
  area?: string[];
  /** Title tag, when it should differ from the post's H1. */
  seoTitle?: string;
  /** Alt text for this post's main photo, when the photo's usual alt doesn't fit the post. */
  coverAlt?: string;
})[] = [
  { slug: "car-mould-aftercare-tips", title: "Car mould aftercare: how to keep the damp away", seoTitle: "Car Mould Aftercare: Stop Damp Coming Back | Ecoverde", excerpt: "Had your car treated for mould? Simple aftercare tips to keep it dry, how to use dehumidifier bags, and the signs of a leak. From a West London valeter.", cover: "/images/dehumidifier-bags-car-footwell-illustration.webp", coverAlt: "Illustration of two reusable dehumidifier bags on the floor behind the front seats of a car", date: "2027-01-01", cat: "Valeting", topics: ["mould", "interior"], service: "/car-interior-mould-removal" },
  { slug: "should-i-valet-my-car-before-selling", title: "Should I valet my car before selling it?", seoTitle: "Should I Valet My Car Before Selling It? | Ecoverde", excerpt: "Selling your car? When a valet is worth paying for, when a simple clean will do, and what to fix first. Honest advice from a West London valeter.", cover: "/images/hero-green-bmw-valeted-west-london-1440.webp", coverAlt: "Freshly valeted car ready to be photographed for sale in West London", date: "2026-12-26", cat: "Valeting", topics: ["sale", "valeting"], service: "/ultimate-pre-sale-valet-in-london" },
  { slug: "how-much-does-a-car-valet-cost-in-london", title: "How Much Does a Car Valet Cost in London? (2026 Prices)", excerpt: "What car valeting really costs in London in 2026 — mini valet, full valet, deep clean and detailing prices, what changes the price, and how to get a quote.", cover: "/images/hand-wash-mini-full-valet.webp", date: "2026-11-10", cat: "Valeting", topics: ["cost", "valeting"], service: "/valeting-service" },
  { slug: "mobile-car-valeting-west-london-guide", title: "Mobile Car Valeting in West London: 2026 Guide", excerpt: "How mobile car valeting works in West London — services, areas covered, what happens on the day, prices and how to choose a valeter you can trust.", cover: "/images/bmw-i3-snow-foam-ecoverde-van.webp", date: "2026-11-06", cat: "Valeting", topics: ["valeting", "choosing", "local"], service: "/valeting-service" },
  { slug: "mini-valet-vs-full-valet", title: "Mini Valet vs Full Valet: Which Does Your Car Need?", excerpt: "Mini valet vs full valet compared — what each includes, how long they take, typical UK prices and which one your car actually needs.", cover: "/images/menu-valeting-clean-car-interior.webp", date: "2026-11-02", cat: "Valeting", topics: ["valeting", "cost"], service: "/valeting-service" },
  { slug: "end-of-lease-car-valet-avoid-charges", title: "End of Lease Car Valet: Avoid Return Charges (2026)", excerpt: "Returning a lease car? How fair wear and tear works, what inspectors check, a handback checklist and how a lease return valet avoids charges.", cover: "/images/snow-foam-valet-brentford.webp", date: "2026-10-29", cat: "Valeting", topics: ["lease", "sale", "valeting"], service: "/car-lease-return-valet-in-london" },
  { slug: "ceramic-coating-london-cost-guide", title: "Ceramic Coating London: Cost, Lifespan & Is It Worth It?", excerpt: "Ceramic coating in London explained — how it works, how long it lasts, what drives the cost, ceramic vs wax vs sealant and how to make it last.", cover: "/images/ceramic-coating-water-beading-red-paint.webp", date: "2026-10-24", cat: "Detailing", topics: ["ceramic", "paint", "cost"], service: "/car-ceramic-coating" },
  { slug: "paint-correction-london-swirl-mark-removal", title: "Paint Correction London: Swirl Mark Removal Guide", excerpt: "What causes swirl marks, how single and multi-stage paint correction works, what it costs in London and how to keep paint swirl-free.", cover: "/images/machine-polish-paint-correction-red-car.webp", date: "2026-10-19", cat: "Detailing", topics: ["paint"], service: "/paint-correction-london" },
  { slug: "car-valeting-chiswick-w4", title: "Car Valeting Chiswick (W4): Mobile Valets at Your Door", excerpt: "Mobile car valeting in Chiswick W4 — services, street parking tips, prices and how to book an eco-friendly valet at home or work.", cover: "/images/john-muriel-founder-ecoverde-van.webp", date: "2026-10-09", cat: "Local", topics: ["valeting", "local"], service: "/valeting-service", area: ["/chiswick"] },
  { slug: "mobile-car-wash-ealing-eco-friendly", title: "Mobile Car Wash Ealing: Eco-Friendly Washes at Home", excerpt: "Eco-friendly mobile car wash in Ealing — water use compared, our maintenance washes and how to book a wash at home, at work or on the street.", cover: "/images/snow-foam-pre-wash-cta.webp", date: "2026-10-03", cat: "Local", topics: ["wash", "eco", "local"], service: "/mobile-car-wash", area: ["/ealing"] },
  { slug: "car-detailing-kensington-notting-hill", title: "Car Detailing in Kensington & Notting Hill", excerpt: "Mobile car detailing in Kensington, Notting Hill and Holland Park — supercar and classic care, paint correction, ceramic coating and soft-top proofing.", cover: "/images/porsche-taycan-valet-at-home.webp", date: "2026-09-26", cat: "Local", topics: ["detailing", "classic", "local"], service: "/car-detailing", area: ["/mobile-car-valeting-kensington", "/mobile-car-valeting-notting-hill", "/car-valeting-holland-park", "/south-kensington"] },
];

/** Topics each service page's guides should cover. */
const SERVICE_TOPICS: Record<string, Topic[]> = {
  "/valeting-service": ["valeting", "cost"],
  "/car-detailing": ["detailing", "paint"],
  "/mobile-car-wash": ["wash", "eco"],
  "/car-restoration": ["restoration", "classic"],
  "/car-ceramic-coating": ["ceramic", "paint"],
  "/paint-correction-london": ["paint", "ceramic"],
  "/car-interior-deep-clean-west-london": ["interior"],
  "/car-interior-mould-removal": ["mould", "interior"],
  "/classic-car-detailing": ["classic", "restoration"],
  "/supercar-detailing": ["classic", "paint", "ceramic"],
  "/car-leather-upholstery-detailing": ["leather", "interior"],
  "/car-lease-return-valet-in-london": ["lease", "sale"],
  "/ultimate-pre-sale-valet-in-london": ["sale", "lease"],
  "/used-car-valet-london": ["interior", "mould", "sale"],
  "/soft-top-cleaning-proofing-in-london": ["softtop", "classic"],
  "/alloy-wheel-refurbishment-london": ["paint", "detailing"],
  "/bodywork-paint-respraying-london": ["paint", "restoration"],
  "/dent-removal-panel-repair": ["paint", "sale"],
  "/bumper-scuff-repair": ["paint", "lease"],
  "/fleet-and-commercial-vehicle-valeting": ["valeting", "choosing"],
  "/monthly-car-valeting-service": ["valeting", "wash", "seasonal"],
  "/gift-vouchers": ["seasonal", "valeting"],
};

/** Evergreen guides shared out across the location pages (three per page, chosen by URL). */
const LOCAL_POOL = [
  "/car-valet-cost-guide", "/car-valeting-vs-detailing", "/how-to-choose-car-valeting-in-london", "/mobile-valeting-vs-car-wash",
  "/journal/mini-valet-vs-full-valet", "/mobile-car-valeting-at-home-or-office", "/how-often-wash-car", "/eco-friendly-mobile-car-valeting-checks",
  "/8-trust-checks-to-verify-insured-mobile-car-detailing-technicians-london-before-you-book", "/journal/mobile-car-valeting-west-london-guide",
  "/how-to-check-mobile-car-valet-reviews", "/7-benefits-of-mobile-car-valeting-service",
];

// ---------------------------------------------------------------------------------------------

type Guide = GuideMeta & { href: string; title: string; date: string; card: string; area?: string[] };

const P = pages as Record<string, { title: string; description?: string; html: string; jsonLd: string[] }>;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const isoDate = (d: string) => {
  const m = /^(\d{1,2}) (\w+) (\d{4})$/.exec(d.trim());
  return m ? `${m[3]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}` : "";
};
const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const text = (h: string) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

/** The /blog index cards, reused verbatim (with an <h3>) wherever a guide is listed. */
const INDEX_CARDS = new Map(
  [...P.blog.html.matchAll(/<a class="blog-card" href="(\/[^"]+)">[\s\S]*?<\/a>/g)].map((m) => [
    m[1],
    // the grid has 3 columns on desktop, so a card image is ~380px wide there, not half the screen
    m[0].replaceAll(
      'sizes="(max-width: 640px) calc(100vw - 40px), 50vw"',
      'sizes="(max-width: 640px) calc(100vw - 40px), (max-width: 1100px) 50vw, 380px"',
    ),
  ]),
);

type JournalCard = { slug: string; title: string; excerpt: string; cover: string; date: string; cat: string };
const journalCard = (j: JournalCard) =>
  `<a class="blog-card" href="/journal/${j.slug}"><span class="bc-img"><img src="${esc(j.cover)}" alt="${esc(j.title)}" loading="lazy" width="800" height="500"></span>` +
  `<span class="bc-body"><span class="bc-meta"><span class="cat">${j.cat}</span><span class="date">${longDate(j.date)}</span></span>` +
  `<h2>${esc(j.title)}</h2><p>${esc(j.excerpt)}</p><span class="bc-more">Read article →</span></span></a>`;

const GUIDES: Guide[] = [
  ...Object.entries(ARTICLES).map(([slug, meta]) => {
    const html = P[slug].html;
    const href = `/${slug}`;
    const card = INDEX_CARDS.get(href);
    if (!card) throw new Error(`Blog index has no card for ${href}`);
    return {
      ...meta,
      href,
      title: text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? slug),
      date: isoDate(/class="date">([^<]+)/.exec(card)?.[1] ?? ""),
      card,
    };
  }),
  ...JOURNAL.map((j) => ({ ...j, href: `/journal/${j.slug}`, card: journalCard(j) })),
];
const BY_HREF = new Map(GUIDES.map((g) => [g.href, g]));

const overlap = (a: Topic[], b: Topic[]) => a.filter((t) => b.includes(t)).length;

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Best-scoring guides; ties are broken by a stable per-page hash so links spread across the whole archive. */
function pick(score: (g: Guide) => number, exclude: string, n: number): Guide[] {
  return GUIDES.filter((g) => g.href !== exclude)
    .map((g) => ({ g, s: score(g), t: hash(exclude + g.href) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.t - b.t)
    .slice(0, n)
    .map((x) => x.g);
}

/** The three guides most related to a guide (shared topics, then same service, then newest). */
export function relatedGuides(href: string, n = 3): Guide[] {
  const me = BY_HREF.get(href);
  if (!me) return [];
  return pick((g) => overlap(g.topics, me.topics) * 3 + (g.service === me.service ? 2 : 0), href, n);
}

const cards = (gs: Guide[]) => gs.map((g) => g.card.replace(/<h2>([\s\S]*?)<\/h2>/, "<h3>$1</h3>")).join("\n");

function serviceCard(href: string): string {
  const page = P[href.slice(1)];
  if (!page) return "";
  const name = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(page.html)?.[1] ?? "").replace(/\s+in (?:West )?London.*$/i, "");
  return `<aside class="related-service"><span class="eyebrow">Related service</span><h3>${name}</h3>` +
    (page.description ? `<p>${page.description}</p>` : "") +
    `<div class="rs-actions"><a class="btn btn-primary" href="${href}">View the service</a>` +
    `<button class="btn btn-outline" data-book="">Get a free quote</button></div></aside>`;
}

const QUOTE_CTA = '<section class="imgband cta-band-img" id="quote-cta">';
const insertBeforeCta = (html: string, block: string) =>
  html.includes(QUOTE_CTA) ? html.replace(QUOTE_CTA, `${block}\n${QUOTE_CTA}`) : html + block;

/** "In this guide" contents for articles with enough sections to need one. */
function addToc(html: string): string {
  const start = html.indexOf('<div class="article-prose">');
  const end = html.lastIndexOf("</article>");
  const prose = html.slice(start, end);
  const items = [...prose.matchAll(/<h2[^>]*\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)]
    .map((m) => ({ id: m[1], label: text(m[2]).replace(/&nbsp;/g, " ").replace(/:$/, "") }))
    .filter((h) => h.label && !/^(?:frequently asked|faqs?\b|get a free estimate|book your|a final thought)/i.test(h.label));
  const words = text(prose).split(" ").length;
  if (items.length < 4 || words < 700) return html;
  const toc =
    `<nav class="article-toc" aria-label="In this guide"><p class="toc-title">In this guide</p><ol>` +
    items.map((h) => `<li><a href="#${h.id}">${h.label}</a></li>`).join("") +
    `</ol></nav>`;
  const open = '<div class="article-prose">';
  return html.slice(0, start) + open + toc + html.slice(start + open.length);
}

/** Related service + "Keep reading" after an article. */
function addRelated(html: string, href: string): string {
  const me = BY_HREF.get(href)!;
  const block =
    `<section class="block band-paper related-guides"><div class="wrap">` +
    serviceCard(me.service) +
    `<div class="section-head"><span class="eyebrow">Keep reading</span><h2 class="title">Related guides</h2></div>` +
    `<div class="blog-grid">${cards(relatedGuides(href))}</div>` +
    `<p class="all-guides"><a href="/blog">Browse all car care guides →</a></p></div></section>`;
  return insertBeforeCta(html, block);
}

function guidesBlock(gs: Guide[], heading: string): string {
  if (!gs.length) return "";
  return `<section class="block band-paper related-guides"><div class="wrap">` +
    `<div class="section-head"><span class="eyebrow">From the Journal</span><h2 class="title">${heading}</h2></div>` +
    `<div class="blog-grid">${cards(gs)}</div>` +
    `<p class="all-guides"><a href="/blog">Browse all car care guides →</a></p></div></section>`;
}

const AREA_HREFS = new Set(Object.values(LIVE_AREA_URLS));

/** Guides for a service or location page. */
export function guidesForPage(href: string): Guide[] {
  const topics = SERVICE_TOPICS[href];
  if (topics) return pick((g) => overlap(g.topics, topics) * 3 + (g.service === href ? 4 : 0), href, 3);
  if (AREA_HREFS.has(href)) {
    const local = GUIDES.filter((g) => g.area?.includes(href));
    const start = hash(href) % LOCAL_POOL.length;
    const pool = [...LOCAL_POOL.slice(start), ...LOCAL_POOL.slice(0, start)].map((h) => BY_HREF.get(h)!);
    return [...local, ...pool].slice(0, 3);
  }
  return [];
}

/** The WhatsApp button the article pages carry in their quote band, reused on the index. */
const WHATSAPP_BTN = /<a href="https:\/\/wa\.me\/\d+" class="btn btn-outline"[^>]*>[\s\S]*?WhatsApp Us<\/a>/.exec(P["pet-hair-removal-car"].html)?.[0] ?? "";

/** WhatsApp logo, as in the footer's "Continue on WhatsApp" button. */
const WHATSAPP_ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8.1 8.1 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.5-.6.3-.5a.5.5 0 0 0 0-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.5 13.5 0 0 0 5.2 4.6c.7.3 1.3.5 1.7.6a4.2 4.2 0 0 0 1.9.1 3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.5-.3zM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM20.5 3.5A11.8 11.8 0 0 0 1.9 17.8L.2 24l6.3-1.7A11.8 11.8 0 0 0 24 12a11.7 11.7 0 0 0-3.5-8.5z"></path></svg>';

/** Blog quote band: Quote, Call, then "Continue on WhatsApp". */
function blogQuoteBand(html: string): string {
  return html.replace(/<section class="imgband cta-band-img" id="quote-cta">[\s\S]*?<\/section>/, (band) =>
    band
      .replace(/(<a href="https:\/\/wa\.me\/\d+"[^>]*>)[\s\S]*?WhatsApp Us<\/a>/, `$1${WHATSAPP_ICON} Continue on WhatsApp</a>`),
  );
}

/** The /blog index: Journal posts listed in date order with the other guides; WhatsApp in the quote band. */
const slugCat = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function blogIndex(html: string): string {
  html = html.replace('<section class="page-hero">', '<section class="page-hero blog-index-hero">');
  if (WHATSAPP_BTN && !html.includes("wa.me/"))
    html = html.replace(/(<section class="imgband cta-band-img" id="quote-cta">[\s\S]*?Call 07495 400369<\/a>)/, `$1${WHATSAPP_BTN}`);
  return blogGrid(html, GUIDES);
}

/** Fills the index with these guides, newest first, under the topic filter (replacing any already there). */
function blogGrid(html: string, guides: Pick<Guide, "date" | "card">[]): string {
  html = html.replace(/<div class="blog-filter"[\s\S]*?<\/div>\n/, "");
  return html.replace(/(<div class="blog-grid">)([\s\S]*?)(\n  <\/div>\n<\/div><\/section>)/, (_, open: string, _inner: string, close: string) => {
    const all = [...guides].sort((a, b) => b.date.localeCompare(a.date));
    // Each card is tagged with its topic, for the filter buttons (handled in CloneEnhancer.tsx)
    const cards = all.map((g) => {
      const cat = /<span class="cat">([^<]+)<\/span>/.exec(g.card)?.[1] ?? "";
      return { cat, card: g.card.replace('<a class="blog-card"', `<a class="blog-card" data-cat="${slugCat(cat)}"`) };
    });
    const counts = new Map<string, number>();
    cards.forEach((c) => c.cat && counts.set(c.cat, (counts.get(c.cat) ?? 0) + 1));
    const btn = (key: string, label: string, n: number, on = false) =>
      `<button type="button" data-filter="${key}" aria-pressed="${on}">${label} <span>${n}</span></button>`;
    const filter =
      `<div class="blog-filter" role="group" aria-label="Show articles by topic">` +
      btn("all", "All", cards.length, true) +
      [...counts].sort((a, b) => b[1] - a[1]).map(([c, n]) => btn(slugCat(c), c, n)).join("") +
      `</div>\n`;
    return filter + open + "\n" + cards.map((c) => c.card).join("\n") + close;
  });
}

export type PublishedPost = { slug: string; title: string; excerpt: string | null; cover: string | null; published_at: string };

/**
 * The /blog index with the Journal posts as they are in the database now, so a post published, edited or
 * unpublished in the dashboard shows (or goes) straight away. JOURNAL above only supplies the topic label;
 * posts not listed there are labelled "Journal".
 */
export function withJournalPosts(html: string, posts: PublishedPost[]): string {
  const live = posts
    .filter((p) => !(`/journal/${p.slug}` in RETIRED_URLS))
    .map((p) => {
      const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date(p.published_at)); // yyyy-mm-dd
      const cat = JOURNAL.find((j) => j.slug === p.slug)?.cat ?? "Journal";
      const cover = p.cover || "/images/hero-green-bmw-valeted-west-london-1440.webp";
      return { date, card: journalCard({ slug: p.slug, title: p.title, excerpt: p.excerpt ?? "", cover, date, cat }) };
    });
  return blogGrid(html, [...GUIDES.filter((g) => !g.href.startsWith("/journal/")), ...live]);
}

/** Page-level enhancements, applied to every cloned page before internal linking. */
export function enhanceBlogHtml(slug: string, html: string): string {
  const href = `/${slug}`;
  if (slug === "blog") return blogQuoteBand(blogIndex(html));
  if (ARTICLES[slug]) return blogQuoteBand(addRelated(addToc(articleCrumb(html)), href));
  const gs = guidesForPage(href);
  if (gs.length) return insertBeforeCta(html, guidesBlock(gs, AREA_HREFS.has(href) ? "Car care guides" : "Helpful guides"));
  return html;
}

/**
 * Every article, at the root or under /journal/, has the same trail: Home › Journal › article title.
 * The cloned articles ended theirs on a category ("Valeting", "Detailing") that has no page of its own;
 * end it on the article instead (the category is still shown in the eyebrow above the title).
 */
function articleCrumb(html: string): string {
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1];
  if (!h1) return html;
  return html.replace(/<div class="breadcrumb">([\s\S]*?)<\/div>/, (_, inner: string) => {
    const cut = inner.lastIndexOf("<span>/</span>");
    if (cut < 0) return _;
    return (
      `<nav class="breadcrumb" aria-label="Breadcrumb">${inner.slice(0, cut)}<span>/</span>` +
      `<span class="bc-cur" aria-current="page">${text(h1)}</span></nav>`
    );
  });
}

/** Schema gaps: description, author/publisher URLs, FAQPage for Q&A sections without one; and the
 *  BreadcrumbList in step with the visible trail (Home › Journal › article title). */
export function enhanceBlogJsonLd(slug: string, jsonLd: string[], html: string, description?: string): string[] {
  if (!ARTICLES[slug]) return jsonLd;
  const headline =
    jsonLd.map((j) => JSON.parse(j)).find((o) => o["@type"] === "BlogPosting")?.headline ??
    text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "");
  const out = jsonLd.map((j) => {
    const o = JSON.parse(j);
    if (o["@type"] === "BreadcrumbList" && headline) {
      o.itemListElement = [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
        { "@type": "ListItem", position: 2, name: "Journal", item: `${SITE.url}/blog` },
        { "@type": "ListItem", position: 3, name: headline, item: `${SITE.url}/${slug}` },
      ];
      return JSON.stringify(o);
    }
    if (o["@type"] !== "BlogPosting") return j;
    if (description && !o.description) o.description = description;
    if (o.author && !o.author.url) o.author.url = `${SITE.url}/about`;
    if (o.publisher && !o.publisher.url) o.publisher.url = SITE.url;
    o.isPartOf ??= { "@type": "Blog", name: "The Ecoverde Journal", url: `${SITE.url}/blog` };
    return JSON.stringify(o);
  });
  if (!jsonLd.some((j) => j.includes('"FAQPage"'))) {
    const faq = html.split(/<h2[^>]*>(?:Frequently Asked Questions|FAQs?)[^<]*<\/h2>/i)[1]?.split(/<h2|<\/div>/)[0] ?? "";
    const pairs = [
      ...faq.matchAll(/<p><strong>(?:Q\d+:\s*)?([^<]+?)<\/strong><br>\s*([\s\S]*?)<\/p>/g), // <p><strong>Q</strong><br>A</p>
      ...faq.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g), // <h3>Q</h3><p>A</p>
    ];
    const qa = pairs.map((m) => ({
      "@type": "Question",
      name: text(m[1]),
      acceptedAnswer: { "@type": "Answer", text: text(m[2]) },
    }));
    if (qa.length >= 2) out.push(JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa }));
  }
  return out;
}

/** Related guides (any kind) for a Journal post, for /journal/[slug]. */
export const journalRelated = (slug: string) =>
  relatedGuides(`/journal/${slug}`).map((g) => ({
    href: g.href,
    title: g.title,
    image: /<img[^>]*\ssrc="([^"]+)"/.exec(g.card)?.[1] ?? "",
    excerpt: text(/<p>([\s\S]*?)<\/p>/.exec(g.card)?.[1] ?? "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "’"),
  }));

/** Title tag and main-photo alt overrides for a Journal post. */
export const journalSeo = (slug: string) => {
  const j = JOURNAL.find((x) => x.slug === slug);
  return { title: j?.seoTitle, coverAlt: j?.coverAlt };
};

/** The service page a Journal post supports. */
export const journalService = (slug: string) => {
  const j = JOURNAL.find((x) => x.slug === slug);
  const page = j && P[j.service.slice(1)];
  if (!j || !page) return undefined;
  const name = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(page.html)?.[1] ?? "").replace(/\s+in (?:West )?London.*$/i, "").replace(/&amp;/g, "&");
  return { href: j.service, name };
};

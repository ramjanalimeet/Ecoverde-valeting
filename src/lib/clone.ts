import type { Metadata } from "next";
import pages from "@/content/clone/pages.json";
import { QUALITY_CHECKLIST_PAGE } from "@/content/quality-checklist";
import { STEAM_CLEANING_PAGE } from "@/content/steam-cleaning";
import { INTERIOR_DEEP_CLEAN_PAGE } from "@/content/interior-deep-clean";
import { RETIRED_URLS } from "@/data/live-urls";
import FAQ_SCHEMA from "@/data/faq-schema.json";
import { addInternalLinks } from "@/lib/internal-links";
import { enhanceBlogHtml, enhanceBlogJsonLd } from "@/lib/blog";

/**
 * Pages cloned from the live ecoverdevaleting.co.uk site: same URL, same <head> SEO
 * (title, description, canonical, Open Graph, Twitter, JSON-LD) and the same page body.
 * Regenerate with `node scripts/clone-live-site.mjs` (see README).
 */
export type ClonePage = {
  title: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  og: Record<string, string>;
  twitter: Record<string, string>;
  jsonLd: string[];
  html: string;
};

/**
 * Accessibility: some live pages skip heading levels (e.g. an <h4> card title straight after an <h2>).
 * Keep the tags (the live CSS styles them by tag) and give skipped headings the correct aria-level.
 * Every page body follows an <h1> (the page or homepage hero), so the outline starts at level 1.
 */
function fixHeadingOrder(html: string): string {
  let prevTag = 1; // tag level of the previous heading
  let prevEff = 1; // its effective (announced) level
  return html.replace(/<h([1-6])(\s[^>]*)?>/g, (tag, lvl: string, attrs = "") => {
    const level = Number(lvl);
    let eff: number;
    if (level === prevTag) eff = prevEff; // sibling of the previous heading
    else if (level > prevTag) eff = Math.min(level, prevEff + 1); // one level deeper at most
    else eff = Math.min(level, prevEff); // back up the outline
    prevTag = level;
    prevEff = eff;
    return eff === level ? tag : `<h${level}${attrs} aria-level="${eff}">`;
  });
}

/** Pages written for this site (not cloned), served at the same root-level URLs. An entry here replaces a
 *  cloned page with the same slug (the Interior Deep Clean rewrite). */
const OWN_PAGES: Record<string, ClonePage> = {
  "quality-checklist": QUALITY_CHECKLIST_PAGE,
  "steam-cleaning": STEAM_CLEANING_PAGE,
  "car-interior-deep-clean-west-london": INTERIOR_DEEP_CLEAN_PAGE,
};

/** Retired URLs 301 elsewhere (public/_redirects), so their old cloned pages are not built. */
const RETIRED_SLUGS = new Set(Object.keys(RETIRED_URLS).map((u) => u.slice(1)));

/** Links to a retired URL (relative or absolute, with or without a trailing slash) go straight to its new page. */
const RETIRED_HREF = new RegExp(
  `href="(?:https?://(?:www\\.)?ecoverdevaleting\\.co\\.uk)?(${Object.keys(RETIRED_URLS).join("|")})/?(?=["#?])`,
  "g",
);
const fixRetiredLinks = (html: string) => html.replace(RETIRED_HREF, (_, path: string) => `href="${RETIRED_URLS[path]}`);

/** Small hand-made additions to cloned pages, kept here so a live-site re-sync doesn't lose them. */
const STEAM_LINK = '<a href="/steam-cleaning">steam cleaning</a>';
const LEASE_HREF = 'href="/car-lease-return-valet-in-london"';
const LEASE_STEP4 = (q: string) => [
  // "Step 4: Enjoy the Results" on the area pages that share the old live template
  `preparing for a lease return, you${q}ll enjoy a vehicle that looks its very best — with no stress or hassle on your end.`,
  `preparing for a lease return, you${q}ll enjoy a vehicle that looks its very best — with no stress or hassle on your end. Handing a lease car back? See our <a ${LEASE_HREF}>lease return valet</a>.`,
] as [string, string];
const PAGE_PATCHES: Record<string, [string, string][]> = {
  // Internal links to /steam-cleaning from the two bases and Kingston (anchor text "steam cleaning"), and to the
  // lease return page from Chiswick, Ealing, Hammersmith, Brentford and Ladbroke Grove (December 2026 brief).
  "car-valeting-brentford": [
    [
      "all delivered to your home, workplace, or car park:</p>",
      `all delivered to your home, workplace, or car park. For engine bays and chemical-free interiors, see our ${STEAM_LINK} service. Handing a lease car back? Book an <a ${LEASE_HREF}>end of lease valet</a>.</p>`,
    ],
  ],
  "ladbroke-grove-w10": [
    [
      "covers steam sanitisation, upholstery and odour removal in more depth.</p>",
      `covers steam sanitisation, upholstery and odour removal in more depth. For engine bays and chemical-free interiors, see our ${STEAM_LINK} service.</p>`,
    ],
    LEASE_STEP4("'"),
  ],
  chiswick: [["no stress or hassle on your end..</p>", "no stress or hassle on your end.</p>"], LEASE_STEP4("’")],
  ealing: [["no stress or hassle on your end..</p>", "no stress or hassle on your end.</p>"], LEASE_STEP4("’")],
  "mobile-car-valeting-hammersmith": [
    [
      `Also available in Hammersmith: <a ${LEASE_HREF}>lease return valets</a>, <a href="/ultimate-pre-sale-valet-in-london">pre-sale valets</a>, <a href="/used-car-valet-london">used car valets</a> and <a href="/monthly-car-valeting-service">monthly maintenance plans</a>.</p>`,
      `Also available in Hammersmith: <a href="/ultimate-pre-sale-valet-in-london">pre-sale valets</a>, <a href="/used-car-valet-london">used car valets</a> and <a href="/monthly-car-valeting-service">monthly maintenance plans</a>. Handing a lease car back? Book a <a ${LEASE_HREF}>lease return valet</a>.</p>`,
    ],
  ],
  "mobile-car-valeting-kingston": [
    [
      "after a muddy walk in Richmond Park.</p>",
      `after a muddy walk in Richmond Park. Engine bay too? See our ${STEAM_LINK} service.</p>`,
    ],
  ],
};
function patchPage(slug: string, html: string): string {
  for (const [find, replace] of PAGE_PATCHES[slug] ?? []) {
    if (!html.includes(find)) throw new Error(`clone.ts: patch for /${slug} no longer matches the page`);
    html = html.replace(find, replace);
  }
  return html;
}

/** The "Just bought a used car?" block on the live site lost its opening <p class="lead">. */
const fixUsedCarLead = (html: string) =>
  html.replace(/(<h2 class="title">Just bought a used car\?<\/h2>\s*)(?!<p)(Have you purchased)/g, '$1<p class="lead">$2');

/**
 * Tables scroll sideways inside their own box on narrow screens. Without one, a wide table was cut off
 * by the page wrapper (.lv hides horizontal overflow), so its last columns could not be read on a phone.
 * Tables already in a scrolling box (.cmp, .sp-table) are left alone.
 */
const wrapTables = (html: string) =>
  html.replace(/(<div class="(?:cmp|sp-table)\b[^"]*">\s*)?(<table[\s\S]*?<\/table>)/g, (m, inBox?: string, table?: string) =>
    inBox ? m : `<div class="tbl-scroll">${table}</div>`,
  );

/**
 * FAQPage schema written for a page (src/data/faq-schema.json, keyed by slug) replaces any stored with it.
 * The questions and answers in it are shown on the page word for word.
 *
 * FAQPage schema built from the FAQ accordion that is on the page (<details class="faq">), so every question
 * and answer in the schema matches the visible text word for word. Used on the pages listed here instead of
 * the FAQPage schema stored with the page.
 */
const FAQ_FROM_HTML = new Set(["car-lease-return-valet-in-london"]);
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", ndash: "–", mdash: "—", pound: "£" };
const plainText = (h: string) =>
  h
    .replace(/<[^>]+>/g, "")
    .replace(/&(#?\w+);/g, (m, e: string) => ENTITIES[e] ?? m)
    .replace(/\s+/g, " ")
    .trim();
function faqJsonLd(html: string): string | undefined {
  // The shared "Just bought a used car?" block (id="used-car-valet") is about another service: not in this page's FAQs.
  const own = html.replace(/<section[^>]*id="used-car-valet"[\s\S]*?<\/section>/, "");
  const qa = [...own.matchAll(/<details class="faq[^"]*">\s*<summary>([\s\S]*?)<\/summary>\s*<div class="ans">([\s\S]*?)<\/div>\s*<\/details>/g)].map(
    (m) => ({ "@type": "Question", name: plainText(m[1]), acceptedAnswer: { "@type": "Answer", text: plainText(m[2]) } }),
  );
  return qa.length ? JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa }) : undefined;
}
function withFaqFromHtml(slug: string, jsonLd: string[], html: string): string[] {
  const given = (FAQ_SCHEMA as Record<string, object>)[slug];
  if (!given && !FAQ_FROM_HTML.has(slug)) return jsonLd;
  const faq = given ? JSON.stringify(given) : faqJsonLd(html);
  const rest = jsonLd.filter((j) => JSON.parse(j)["@type"] !== "FAQPage");
  return faq ? [...rest, faq] : rest;
}

const PAGES = Object.fromEntries(
  Object.entries({ ...(pages as Record<string, ClonePage>), ...OWN_PAGES })
    .filter(([slug]) => !RETIRED_SLUGS.has(slug))
    .map(([slug, p]) => {
      const html = wrapTables(addInternalLinks(fixHeadingOrder(enhanceBlogHtml(slug, patchPage(slug, fixRetiredLinks(fixUsedCarLead(p.html))))), slug));
      return [slug, { ...p, html, jsonLd: withFaqFromHtml(slug, enhanceBlogJsonLd(slug, p.jsonLd, p.html, p.description), html) }];
    }),
);

/** Slug without leading slash; "" is the homepage. */
export const CLONE_SLUGS = Object.keys(PAGES);

export const getClonePage = (slug: string): ClonePage | undefined =>
  Object.prototype.hasOwnProperty.call(PAGES, slug) ? PAGES[slug] : undefined;

const LIVE = "https://ecoverdevaleting.co.uk";
/** Absolute live URLs become root-relative so they resolve against metadataBase (SITE.url). */
const rel = (u?: string) => (u && u.startsWith(LIVE) ? u.slice(LIVE.length) || "/" : u);

export function cloneMetadata(page: ClonePage): Metadata {
  const { og, twitter } = page;
  const image = og.image
    ? [
        {
          url: rel(og.image)!,
          ...(og["image:width"] ? { width: Number(og["image:width"]) } : {}),
          ...(og["image:height"] ? { height: Number(og["image:height"]) } : {}),
          ...(og["image:alt"] ? { alt: og["image:alt"] } : {}),
          ...(og["image:type"] ? { type: og["image:type"] } : {}),
        },
      ]
    : undefined;
  return {
    title: { absolute: page.title },
    description: page.description,
    ...(page.keywords ? { keywords: page.keywords } : {}),
    alternates: { canonical: rel(page.canonical) },
    openGraph: {
      type: (og.type as "website" | "article") || "website",
      title: og.title,
      description: og.description,
      url: rel(og.url),
      siteName: og.site_name,
      locale: "en_GB",
      images: image,
    },
    twitter: {
      card: (twitter.card as "summary_large_image") || "summary_large_image",
      ...(twitter.title ? { title: twitter.title } : {}),
      ...(twitter.description ? { description: twitter.description } : {}),
      ...(twitter.image
        ? { images: [{ url: rel(twitter.image)!, ...(twitter["image:alt"] ? { alt: twitter["image:alt"] } : {}) }] }
        : {}),
    },
  };
}

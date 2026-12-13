import { LIVE_AREA_URLS, LIVE_SERVICE_URLS } from "@/data/live-urls";

/**
 * Contextual internal links for the cloned pages.
 *
 * 1. Prose (text inside <p>, <li>, <td>, <dd>): the first mention of a service, area or guide topic
 *    on a page links to its page — once per page, never to the page itself, never inside headings,
 *    buttons, FAQ questions or existing links.
 * 2. Area chips (.area-tags / .area-list): plain <span> chips become links to their location page.
 * 3. Existing class-less internal links in prose get the `ilink` class so they look like links.
 */

const S = LIVE_SERVICE_URLS;
const A = LIVE_AREA_URLS;
const APOS = "(?:'|’|&#39;|&#x27;|&rsquo;|&apos;)";

/** [pattern (regex source, matched case-insensitively at word boundaries), href]. Longest/most specific first. */
const TERMS: [string, string][] = [
  // Services
  ["(?:used|second-hand) car valet(?:ing)?", S["used-car-valet"]],
  ["pre-sale valet(?:ing)?", S["pre-sale-valet"]],
  ["(?:lease[- ]return|end[- ]of[- ]lease) valet(?:ing)?", S["lease-return-valet"]],
  ["interior deep clean(?:ing)?", S["interior-deep-clean"]],
  ["(?:car |engine |interior )?steam clean(?:ing)?", S["steam-cleaning"]],
  ["mould (?:and (?:odour|damp smell) )?removal", S["mould-odour-removal"]],
  ["ceramic coatings?", S["ceramic-coating"]],
  ["paint correction", S["paint-correction"]],
  ["alloy wheel (?:refurbishment|refurb|repair)s?", S["alloy-wheel-refurb"]],
  ["soft[- ]top (?:cleaning|proofing)", S["soft-top-cleaning"]],
  ["convertible roof cleaning", S["soft-top-cleaning"]],
  ["leather (?:upholstery|seat) (?:cleaning|detailing|care)", S["leather-upholstery"]],
  ["leather upholstery", S["leather-upholstery"]],
  ["dent removal", S["dent-removal"]],
  ["bumper scuff repairs?", S["bumper-scuff-repair"]],
  ["(?:bodywork|paint) respray(?:ing|s)?", S["bodywork-respray"]],
  ["(?:fleet|commercial vehicle) valeting", S["fleet-commercial"]],
  ["supercar detailing", S["supercar-detailing"]],
  ["classic car detailing", S["classic-car-detailing"]],
  ["car restoration", S["car-restoration"]],
  ["mobile car wash(?:ing)?", S["mobile-car-wash"]],
  ["gift vouchers?", S["gift-vouchers"]],
  ["(?:monthly|regular) (?:car )?valeting(?: plans?| service)?", S["maintenance-packages"]],
  ["maintenance (?:plans?|packages?)", S["maintenance-packages"]],
  ["(?:mobile )?car detailing", S["car-detailing"]],
  ["(?:mobile )?car valeting", S["valeting-service"]],
  ["(?:mini|full|deluxe) valets?", S["valeting-service"]],
  // Guides
  ["pet hair", "/pet-hair-removal-car"],
  ["road salt", "/winter-car-care-road-salt"],
  ["machine polish(?:ing)?", "/machine-polishing-explained"],
  ["paint protection", "/car-paint-protection-options-compared"],
  // Contact
  ["(?:get in touch|contact us)", "/contact"],
  // Areas
  ["Ladbroke Grove", A["ladbroke-grove"]],
  ["Brentford", A.brentford],
  ["Chelsea", A.chelsea],
  ["Kilburn", A.kilburn],
  ["Kensal (?:Rise|Green)", A["kensal-rise"]],
  ["Highbury", A.highbury],
  ["Highgate", A.highgate],
  ["Paddington", A.paddington],
  ["Battersea", A.battersea],
  ["South Kensington", A["south-kensington"]],
  ["Kensington", A.kensington],
  ["Maida Vale", A["maida-vale"]],
  ["Holland Park", A["holland-park"]],
  ["Notting Hill", A["notting-hill"]],
  [`Queen${APOS}?s Park`, A["queens-park"]],
  [`St\\.? John${APOS}?s Wood`, A["st-johns-wood"]],
  ["West Hampstead", A["west-hampstead"]],
  ["Westminster", A.westminster],
  [`Shepherd${APOS}?s Bush`, A["shepherds-bush"]],
  ["Hammersmith", A.hammersmith],
  ["Fulham", A.fulham],
  ["Richmond", A.richmond],
  ["Kew", A.kew],
  ["Chiswick", A.chiswick],
  ["Ealing", A.ealing],
  ["Acton", A.acton],
  ["Hounslow", A.hounslow],
  ["Hanwell", A.hanwell],
  ["(?:East )?Sheen", A.sheen],
  ["Barnes", A.barnes],
  ["Wimbledon", A.wimbledon],
  ["Teddington", A.teddington],
  ["Wandsworth", A.wandsworth],
  ["Hampton", A.hampton],
  ["Perivale", A.perivale],
  ["Harrow", A.harrow],
  ["Twickenham", A.twickenham],
  ["Uxbridge", A.uxbridge],
  ["Kingston", A.kingston],
];

const TERM_RES = TERMS.map(([src, href]) => ({ re: new RegExp(`^(?:${src})$`, "i"), href }));
const ANY_TERM = new RegExp(`(?<![\\w-])(?:${TERMS.map(([s]) => s).join("|")})(?![\\w-])`, "gi");
const hrefFor = (text: string) => TERM_RES.find((t) => t.re.test(text))?.href;

/** Chip label ("Hammersmith W6", "Kensal Rise & Green") → location page. */
function areaHref(label: string): string | undefined {
  const name = label.replace(/&amp;/g, "&").replace(/\s+[A-Z]{1,2}\d{1,2}[A-Z]?$/, "").trim();
  const href = hrefFor(name) ?? hrefFor(name.split(/\s*&\s*/)[0]);
  return href && Object.values(A).includes(href) ? href : undefined;
}

/** Pages left untouched. */
const SKIP = new Set(["privacy-policy", "refund-policy"]);
/** Hand-written pages whose links were chosen in the brief: existing links are styled, none are added. */
const AUTHORED = new Set(["steam-cleaning", "car-interior-deep-clean-west-london"]);
/** Injected links per page, and per paragraph. */
const MAX_PER_PAGE = 12;
const MAX_PER_BLOCK = 2;

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const PROSE = new Set(["p", "li", "td", "dd"]);
const BLOCKED_TAGS = new Set(["a", "button", "h1", "h2", "h3", "h4", "h5", "h6", "summary", "script", "style", "label", "select", "option", "nav", "svg", "figcaption", "blockquote", "form", "table"]);
const BLOCKED_CLASS = /\b(?:related-service|article-toc|btn|eyebrow|svc-tag|svc-price|price-pill|area-tags|area-list|breadcrumb|vc-tag|business-contact|contact-info|stepn|badge|rs-|review)/;

type Frame = { tag: string; blocked: boolean; block?: { links: number } };

const TOKEN = /(<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>)|([^<]+)/g;

/**
 * Walk the HTML, tracking open elements. `onLink` sees each opening <a> tag inside prose (and may
 * rewrite it); `onText` sees each text run inside prose that is not in a blocked element.
 */
function walk(
  html: string,
  onLink: (tag: string, href: string | undefined, direct: boolean, block: { links: number }) => string,
  onText: (text: string, block: { links: number }) => string,
): string {
  const stack: Frame[] = [];
  const block = () => {
    for (let i = stack.length - 1; i >= 0; i--) if (stack[i].block) return stack[i].block;
    return undefined;
  };
  const blocked = () => stack.some((f) => f.blocked);
  return html.replace(TOKEN, (whole, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      if (tag.startsWith("<!--")) return tag;
      const m = /^<(\/?)([a-zA-Z0-9]+)/.exec(tag)!;
      const name = m[2].toLowerCase();
      if (m[1]) {
        // Close the nearest matching element (tolerates sloppy markup).
        for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === name) { stack.length = i; break; }
        return tag;
      }
      if (VOID.has(name) || tag.endsWith("/>")) return tag;
      const cls = /\sclass="([^"]*)"/.exec(tag)?.[1] ?? "";
      let out = tag;
      const b = block();
      if (name === "a" && b && !blocked()) {
        const href = /\shref="(\/(?!\/)[^"#?]*)/.exec(tag)?.[1];
        out = onLink(tag, href && (href.replace(/\/$/, "") || "/"), !!stack[stack.length - 1]?.block && !cls, b);
      }
      stack.push({
        tag: name,
        blocked: BLOCKED_TAGS.has(name) || BLOCKED_CLASS.test(cls),
        ...(PROSE.has(name) ? { block: { links: 0 } } : {}),
      });
      return out;
    }
    const b = block();
    return text && b && !blocked() ? onText(text, b) : whole;
  });
}

export function addInternalLinks(html: string, slug: string): string {
  if (SKIP.has(slug)) return html;
  const self = `/${slug}`;
  html = linkAreaChips(html, self);

  // Pass 1: links already in the page's prose count as used, so they are never repeated.
  const used = new Set<string>([self]);
  walk(html, (tag, href) => (href && used.add(href), tag), (t) => t);

  // Pass 2: style existing bare internal links, then link first mentions.
  let added = 0;
  return walk(
    html,
    (tag, href, direct, block) => {
      block.links++;
      return href && direct ? tag.replace(/^<a\b/, '<a class="ilink"') : tag;
    },
    (text, block) =>
      added >= MAX_PER_PAGE || AUTHORED.has(slug)
        ? text
        : text.replace(ANY_TERM, (match) => {
            if (added >= MAX_PER_PAGE || block.links >= MAX_PER_BLOCK) return match;
            const href = hrefFor(match);
            if (!href || used.has(href)) return match;
            used.add(href);
            added++;
            block.links++;
            return `<a class="ilink" href="${href}">${match}</a>`;
          }),
  );
}

/** `<span>Chiswick W4</span>` inside an area chip list → `<a href="/chiswick">Chiswick W4</a>`. */
function linkAreaChips(html: string, self: string): string {
  return html.replace(/(<div class="area-(?:tags|list)\b[^"]*">)([\s\S]*?)(<\/div>)/g, (_, open: string, inner: string, close: string) => {
    const linked = inner.replace(/<span>([^<]+)<\/span>/g, (span, label: string) => {
      const href = /^Greater London$/i.test(label.trim()) ? (self === "/" ? undefined : "/#areas") : areaHref(label);
      return href && href !== self ? `<a href="${href}">${label}</a>` : span;
    });
    return open + linked + close;
  });
}

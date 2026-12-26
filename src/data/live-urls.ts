// Where the app's service and area slugs live on ecoverdevaleting.co.uk. The header menus link
// straight to these URLs, and the old /services/* and /areas/* paths 301 here (next.config.ts),
// so every page keeps the URL it already ranks under.

export const LIVE_SERVICE_URLS: Record<string, string> = {
  "valeting-service": "/valeting-service",
  "car-detailing": "/car-detailing",
  "mobile-car-wash": "/mobile-car-wash",
  "car-restoration": "/car-restoration",
  "lease-return-valet": "/car-lease-return-valet-in-london",
  "pre-sale-valet": "/ultimate-pre-sale-valet-in-london",
  "used-car-valet": "/used-car-valet-london",
  "maintenance-packages": "/monthly-car-valeting-service",
  "gift-vouchers": "/gift-vouchers",
  "interior-deep-clean": "/car-interior-deep-clean-west-london",
  "steam-cleaning": "/steam-cleaning",
  "mould-odour-removal": "/car-interior-mould-removal",
  "supercar-detailing": "/supercar-detailing",
  "classic-car-detailing": "/classic-car-detailing",
  "leather-upholstery": "/car-leather-upholstery-detailing",
  "ceramic-coating": "/car-ceramic-coating",
  "paint-correction": "/paint-correction-london",
  "soft-top-cleaning": "/soft-top-cleaning-proofing-in-london",
  "alloy-wheel-refurb": "/alloy-wheel-refurbishment-london",
  "dent-removal": "/dent-removal-panel-repair",
  "bumper-scuff-repair": "/bumper-scuff-repair",
  "bodywork-respray": "/bodywork-paint-respraying-london",
  "fleet-commercial": "/fleet-and-commercial-vehicle-valeting",
};

export const LIVE_AREA_URLS: Record<string, string> = {
  "ladbroke-grove": "/ladbroke-grove-w10",
  brentford: "/car-valeting-brentford",
  chelsea: "/chelsea",
  kilburn: "/mobile-car-valeting-kilburn",
  "kensal-rise": "/kensal-rise",
  highbury: "/car-valeting-highbury",
  highgate: "/car-valeting-highgate",
  paddington: "/paddington",
  battersea: "/battersea",
  kensington: "/mobile-car-valeting-kensington",
  "maida-vale": "/mobile-car-valeting-maida-vale",
  "holland-park": "/car-valeting-holland-park",
  "notting-hill": "/mobile-car-valeting-notting-hill",
  "south-kensington": "/south-kensington",
  "queens-park": "/queens-park",
  victoria: "/victoria",
  "st-johns-wood": "/st-johns-wood",
  "west-hampstead": "/west-hampstead",
  westminster: "/westminster",
  "shepherds-bush": "/shepherds-bush",
  hammersmith: "/mobile-car-valeting-hammersmith",
  fulham: "/mobile-car-wash-fulham",
  richmond: "/mobile-car-detailing-richmond",
  kew: "/kew",
  chiswick: "/chiswick",
  ealing: "/ealing",
  acton: "/mobile-car-wash-acton",
  hounslow: "/hounslow",
  hanwell: "/mobile-car-valeting-hanwell",
  sheen: "/sheen",
  barnes: "/mobile-car-valet-barnes",
  wimbledon: "/mobile-car-valeting-wimbledon",
  teddington: "/teddington",
  wandsworth: "/wandsworth",
  hampton: "/hampton",
  perivale: "/car-valeting-perivale",
  harrow: "/car-valeting-harrow",
  twickenham: "/mobile-car-valeting-twickenham",
  uxbridge: "/uxbridge",
  kingston: "/mobile-car-valeting-kingston",
};

/**
 * Dead WordPress-era URLs (December 2026 brief) → final page. Old steam blog posts are not reposted; their
 * value goes to /steam-cleaning. These are served as 301s by public/_redirects, which Cloudflare applies before
 * the Worker runs, so the trailing-slash form also redirects in one hop (Next.js alone would first 308 it to
 * the slashless path). Keep public/_redirects in step with this list; clone.ts also uses it to drop the old
 * pages and point internal links straight at the new URLs.
 */
export const RETIRED_URLS: Record<string, string> = {
  "/steam-car-wash-benefits-and-tips": "/steam-cleaning",
  "/steam-cleaning-car-engine": "/steam-cleaning",
  "/steam-cleaning-is-replacing-chemical-car-cleaning": "/steam-cleaning",
  "/interior-eco-friendly-steam-sanitisation-in-london": "/steam-cleaning",
  "/engine-steam-cleaning-london": "/steam-cleaning",
  "/benefits-of-steam-car-cleaning": "/steam-cleaning",
  "/is-engine-steam-cleaning-safe-for-your-car": "/steam-cleaning",
  "/vehicle-steam-cleaning": "/steam-cleaning",
  "/interior-steam-clean": "/steam-cleaning",
  "/interior-deep-clean-valet": "/car-interior-deep-clean-west-london",
  // Old Journal mould post, merged into the mould guide (December 2026 brief)
  "/journal/how-to-remove-mould-from-car-interior": "/how-to-remove-mould-and-damp-smell-from-your-car",
  // Old links from Google Business Profile posts and the previous site (Search Console, December 2026)
  "/book-mobile-car-valeting": "/contact",
  "/mobile-car-wash-2": "/mobile-car-wash",
  "/transform-your-workday": "/valeting-service",
  "/pricing": "/car-valet-cost-guide",
  "/paint-car-repair": "/bodywork-paint-respraying-london",
  "/winter-car-care-essential-tips-to-prepare-your-vehicle-for-harsh-conditions": "/winter-car-care-road-salt",
  "/car-ceramic-coating-and-detailing-benefits": "/role-of-ceramic-coating",
  // Old Brentford area page; /car-valeting-brentford is the one in the menu
  "/brentford-tw8-mobile-car-valeting": "/car-valeting-brentford",
};

/** Old paths from the previous build of this app → live URL (permanent redirects). */
export const LEGACY_REDIRECTS: { source: string; destination: string }[] = [
  ...Object.entries(LIVE_SERVICE_URLS).map(([slug, url]) => ({ source: `/services/${slug}`, destination: url })),
  ...Object.entries(LIVE_AREA_URLS).map(([slug, url]) => ({ source: `/areas/${slug}`, destination: url })),
  { source: "/services", destination: "/#services" },
  { source: "/areas", destination: "/#areas" },
  { source: "/journal", destination: "/blog" },
  // Misspelled area URL from the old site (also in public/_redirects, which answers first on Cloudflare)
  { source: "/sheperds-bush", destination: "/shepherds-bush" },
  { source: "/cancellation-refund-policy", destination: "/refund-policy" },
  // East London post rewritten for West London (December 2026)
  {
    source: "/east-london-car-detailing-11-mobile-eco-friendly-secrets-busy-drivers-swear-by",
    destination: "/eco-car-detailing-tips-west-london",
  },
  // Retired WordPress URLs (also in public/_redirects, which answers first on Cloudflare)
  ...Object.entries(RETIRED_URLS).map(([source, destination]) => ({ source, destination })),
  // .php / index variants of the old static site
  { source: "/index", destination: "/" },
  { source: "/index.php", destination: "/" },
  { source: "/index.html", destination: "/" },
];

/**
 * Every exact redirect above, plus the next.config.ts ones, as one lookup for src/middleware.ts. The middleware
 * tidies a URL (lowercase, no trailing slash, no stray "/utm_source=…" segment) and then looks the tidy path up
 * here, so a messy old link reaches its final page in a single 301 rather than a chain.
 */
export const REDIRECT_MAP: Record<string, string> = Object.fromEntries([
  ["/dashboard", "/login"],
  ...LEGACY_REDIRECTS.map((r) => [r.source, r.destination]),
]);

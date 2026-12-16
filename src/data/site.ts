import { LIVE_AREA_URLS, LIVE_SERVICE_URLS } from "./live-urls";

// Single source of truth for site content. Verify prices, review counts and
// contact details with the business before publishing — see README.

export const SITE = {
  name: "Ecoverde Valeting & Detailing",
  legalName: "Ecoverde Valeting & Detailing Service",
  tagline: "Eco-friendly mobile car valeting & detailing · West London",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://ecoverdevaleting.co.uk",
  reviewsUrl: process.env.NEXT_PUBLIC_REVIEWS_URL || "",
  trustindexId: process.env.NEXT_PUBLIC_TRUSTINDEX_ID || "",
  email: "info@ecoverdevaleting.co.uk",
  hours: "Mon–Sun 7am–8pm",
  phones: [
    // area / page / googleName must match each Google Business Profile exactly.
    {
      display: "07495 400369",
      tel: "+447495400369",
      label: "Brentford · Call or WhatsApp",
      area: "Brentford (TW8)",
      page: "/car-valeting-brentford",
      googleName: "Ecoverde Valeting & Detailing Service",
    },
    {
      display: "07871 553827",
      tel: "+447871553827",
      label: "Ladbroke Grove · Call or WhatsApp",
      area: "Ladbroke Grove (W10)",
      page: "/ladbroke-grove-w10",
      googleName: "Ecoverde Valeting Service",
    },
  ],
  whatsapp: "447495400369",
  founder: "John Muriel",
};

export const PRIMARY_PHONE = SITE.phones[0];

export type Phone = (typeof SITE.phones)[number];
/** Each base answers its own areas: Brentford (TW8) on 07495 400369, Ladbroke Grove (W10) on 07871 553827. */
export const BASE_PHONES: Record<string, Phone> = {
  brentford: SITE.phones[0],
  "ladbroke-grove": SITE.phones[1],
};

/** wa.me digits for a phone, e.g. "+447871553827" → "447871553827". */
export const waNumber = (p: Phone) => p.tel.replace(/\D/g, "");

export function whatsappLink(message = "Hi Ecoverde, I'd like a free quote for my car.", phone?: Phone) {
  return `https://wa.me/${phone ? waNumber(phone) : SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const REVIEWS = {
  total: "600+",
  rating: "5.0",
  breakdown: [
    { source: "Google", count: 374 },
    { source: "Checkatrade", count: 109 },
    { source: "Bark", count: 40 },
    { source: "Trustindex", count: 40 },
    { source: "Facebook", count: 22 },
    { source: "Yell", count: 14 },
  ],
};

export type MenuService = { label: string; slug: string };

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The four service categories (cards at the top of the Services menu). */
export const SERVICE_CATEGORIES = [
  {
    slug: "valeting-service",
    label: "Valeting Service",
    blurb: "A full deep clean inside & out — vacuum, steam, shampoo & protect.",
    image: "/images/menu-valeting-clean-car-interior.webp",
  },
  {
    slug: "car-detailing",
    label: "Car Detailing",
    blurb: "Paint correction, machine polish & ceramic coating for a flawless finish.",
    image: "/images/menu-car-detailing-machine-polish.webp",
  },
  {
    slug: "car-restoration",
    label: "Car Restoration",
    blurb: "Alloy refurb, dent & scuff repair and bodywork respray.",
    image: "/images/menu-alloy-wheel-restoration.webp",
  },
  {
    // Listed after valeting & detailing on purpose: it's an add-on, not the headline service.
    slug: "mobile-car-wash",
    label: "Exterior Hand Wash & Protection",
    blurb: "A careful snow-foam hand wash with a protective finish — we come to you.",
    image: "/images/menu-mobile-car-wash-pressure-rinse.webp",
  },
];

/** Link columns under the category cards in the Services menu. */
export const SERVICE_GROUPS: { title: string; category: string; items: MenuService[] }[] = [
  {
    title: "Valeting Extras",
    category: "valeting-service",
    items: [
      { label: "Lease Return Valet", slug: "lease-return-valet" },
      { label: "Pre-Sale Valet", slug: "pre-sale-valet" },
      { label: "Used Car Valet", slug: "used-car-valet" },
      { label: "Maintenance Packages", slug: "maintenance-packages" },
      { label: "Gift Vouchers", slug: "gift-vouchers" },
      { label: "Interior Deep Clean", slug: "interior-deep-clean" },
      { label: "Steam Cleaning", slug: "steam-cleaning" },
      { label: "Mould & Odour Removal", slug: "mould-odour-removal" },
    ],
  },
  {
    title: "Detailing & Protection",
    category: "car-detailing",
    items: [
      { label: "Supercar Detailing", slug: "supercar-detailing" },
      { label: "Classic Car Detailing", slug: "classic-car-detailing" },
      { label: "Leather & Upholstery", slug: "leather-upholstery" },
      { label: "Ceramic Coating", slug: "ceramic-coating" },
      { label: "Paint Correction", slug: "paint-correction" },
      { label: "Soft-Top Cleaning", slug: "soft-top-cleaning" },
    ],
  },
  {
    title: "Restoration & Repair",
    category: "car-restoration",
    items: [
      { label: "Alloy Wheel Refurb", slug: "alloy-wheel-refurb" },
      { label: "Dent Removal & Panel Repair", slug: "dent-removal" },
      { label: "Bumper Scuff & Scratch", slug: "bumper-scuff-repair" },
      { label: "Bodywork & Respray", slug: "bodywork-respray" },
      { label: "Fleet & Commercial", slug: "fleet-commercial" },
    ],
  },
];

/** Every bookable service (categories + individual services) — used by the quote form. */
export const ALL_MENU_SERVICES: MenuService[] = [
  ...SERVICE_CATEGORIES.map((c) => ({ label: c.label, slug: c.slug })),
  ...SERVICE_GROUPS.flatMap((g) => g.items),
];

export const serviceHref = (slug: string) => LIVE_SERVICE_URLS[slug] ?? `/services/${slug}`;

/** Our two bases and the areas each one covers (Service Areas menu + area pages). */
export const AREA_BASES = [
  {
    name: "Ladbroke Grove",
    postcode: "W10",
    slug: "ladbroke-grove",
    areas: [
      "Chelsea", "Kilburn", "Kensal Rise", "Highbury", "Highgate", "Paddington", "Battersea", "Kensington",
      "Maida Vale", "Holland Park", "Notting Hill", "South Kensington", "Queen's Park", "Victoria",
      "St John's Wood", "West Hampstead", "Westminster", "Shepherd's Bush", "Hammersmith", "Fulham",
    ],
  },
  {
    name: "Brentford",
    postcode: "TW8",
    slug: "brentford",
    areas: [
      "Richmond", "Kew", "Chiswick", "Ealing", "Acton", "Hounslow", "Hanwell", "Sheen", "Barnes", "Wimbledon",
      "Teddington", "Wandsworth", "Hampton", "Perivale", "Harrow", "Twickenham", "Uxbridge", "Kingston",
    ],
  },
];

export type Area = { name: string; slug: string; base: (typeof AREA_BASES)[number]; isBase: boolean };
export const ALL_AREAS: Area[] = AREA_BASES.flatMap((b) => [
  { name: b.name, slug: b.slug, base: b, isBase: true },
  ...b.areas.map((n) => ({ name: n, slug: slugify(n), base: b, isBase: false })),
]);
export const areaHref = (slug: string) => LIVE_AREA_URLS[slug] ?? `/areas/${slug}`;

/**
 * Blog posts written about one base's areas → that base, so their call / WhatsApp buttons use its number.
 * General and mixed-area guides are left out and keep the main line.
 */
export const BLOG_POST_BASES: Record<string, string> = {
  "/journal/car-detailing-kensington-notting-hill": "ladbroke-grove", // Kensington, Notting Hill, Holland Park
};

/** Location page path (e.g. "/chelsea", "/areas/chelsea") or local blog post → the base that covers it. */
const BASE_BY_PATH: Record<string, string> = {
  ...Object.fromEntries(
    ALL_AREAS.flatMap((a) => [
      [areaHref(a.slug), a.base.slug],
      [`/areas/${a.slug}`, a.base.slug],
    ]),
  ),
  ...BLOG_POST_BASES,
};

/**
 * The phone (calls + WhatsApp) for a page: on a location page or a local blog post, that base's number only;
 * everywhere else null, meaning the site-wide default (PRIMARY_PHONE, both numbers in the footer).
 */
export function locationPhone(pathname: string | null | undefined): Phone | null {
  if (!pathname) return null;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const base = BASE_BY_PATH[path];
  return base ? BASE_PHONES[base] : null;
}

/**
 * Point every other base's number in a page body at this phone: tel: and wa.me links, and the number as
 * written ("07495 400369" or "07495400369").
 */
export function localisePhones(html: string, phone: Phone): string {
  const digits = waNumber(phone);
  const national = phone.display.replace(/\s/g, "");
  return SITE.phones
    .filter((p) => p.tel !== phone.tel)
    .reduce(
      (h, p) =>
        h
          .replaceAll(`wa.me/${waNumber(p)}`, `wa.me/${digits}`)
          .replaceAll(`tel:${p.tel}`, `tel:${phone.tel}`)
          .replaceAll(p.display, phone.display)
          .replaceAll(p.display.replace(/\s/g, ""), national),
      html,
    );
}

/** Link that preselects a service in the quote form. */
export const quoteHref = (slug?: string) => (slug ? `/?service=${slug}#quote` : "/#quote");

export type ServiceCard = {
  title: string;
  price: string;
  category: string;
  description: string;
  image: string;
  alt: string;
  formValue: string;
  /** Service page slug the card title links to. */
  page: string;
};

export const SERVICES: ServiceCard[] = [
  {
    title: "Deep & Full Valets",
    price: "From £95",
    category: "Valeting",
    description:
      "Inside-and-out valets — from our deep valet with steam and upholstery shampoo to the deluxe full valet. Vacuum, steam, deep clean, protect and finish.",
    image: "/images/hand-wash-mini-full-valet.webp",
    alt: "Ecoverde valeter hand-washing a black car with a sheepskin wash mitt during a mobile valet",
    formValue: "valeting-service",
    page: "valeting-service",
  },
  {
    title: "Premium & Supercar Detailing",
    price: "From £289",
    category: "Detailing",
    description:
      "Meticulous, multi-stage detailing for classics, supercars and high-end vehicles — the perfectionist's choice.",
    image: "/images/premium-detailing-snow-foam-black-car.webp",
    alt: "Black saloon covered in pH-neutral snow foam during a premium detail",
    formValue: "supercar-detailing",
    page: "supercar-detailing",
  },
  {
    title: "Paint Correction & Ceramic",
    price: "From £360",
    category: "Paintwork",
    description:
      "Machine polishing, swirl & scratch removal, paint enhancement and long-lasting ceramic coating protection.",
    image: "/images/ceramic-coating-water-beading-red-paint.webp",
    alt: "Water beading on red paintwork after a ceramic coating",
    formValue: "paint-correction",
    page: "ceramic-coating",
  },
  {
    title: "Interior Deep Clean & Steam",
    price: "From £189",
    category: "Interior",
    description:
      "Steam sanitisation, stain & odour removal, mould treatment and ozone — a fresh, hygienic, allergy-friendly cabin.",
    image: "/images/interior-deep-clean-steering-wheel.webp",
    alt: "Valeter cleaning the steering wheel and dashboard during an interior deep clean",
    formValue: "interior-deep-clean",
    page: "interior-deep-clean",
  },
  {
    title: "Soft-Top Cleaning & Proofing",
    price: "From £149",
    category: "Specialist",
    description:
      "Convertible roof deep clean, re-colour and re-proofing to keep fabric tops protected from the British weather.",
    image: "/images/soft-top-convertible-roof-cleaning.webp",
    alt: "Gloved hand cleaning a convertible fabric soft-top roof on a red sports car",
    formValue: "soft-top-cleaning",
    page: "soft-top-cleaning",
  },
  {
    title: "Restoration & Refurb",
    price: "Quote on request",
    category: "Restoration",
    description:
      "Alloy wheel refurbishment, dent & scuff repair and bodywork respraying — restore resale value before you sell.",
    image: "/images/alloy-wheel-refurbishment-ferrari.webp",
    alt: "Refurbished Ferrari alloy wheel with a red brake caliper",
    formValue: "bodywork-respray",
    page: "car-restoration",
  },
  {
    title: "Lease Return Valet",
    price: "From £165",
    category: "Valeting",
    description:
      "Handing a lease back? We deep clean the areas inspectors check to help you avoid end-of-lease charges, with a showroom-ready finish for the handback inspection.",
    image: "/images/snow-foam-valet-brentford.webp",
    alt: "Valeter spraying eco-friendly snow foam over a car before a lease return valet",
    formValue: "lease-return-valet",
    page: "lease-return-valet",
  },
  {
    title: "Mould & Odour Removal",
    price: "From £189",
    category: "Interior",
    description:
      "Mould thrives in damp cabins — we remove it at the source with eco-friendly steam sanitisation, stain treatment and ozone for stubborn, deeply embedded odours.",
    image: "/images/mould-car-interior-before-cleaning.webp",
    alt: "Mould-covered car seats and dashboard before an eco steam clean",
    formValue: "mould-odour-removal",
    page: "mould-odour-removal",
  },
  {
    title: "Machine Polishing & Paint Protection",
    price: "From £189",
    category: "Paintwork",
    description:
      "Single or multi-stage machine polish to lift swirls and restore gloss — finished with wax, sealant or ceramic to lock in the shine.",
    image: "/images/machine-polish-paint-correction-red-car.webp",
    alt: "Machine polisher restoring gloss to red paintwork",
    formValue: "paint-correction",
    page: "paint-correction",
  },
];

export const BRANDS = [
  { name: "IGL Coatings", logo: "/images/brand-igl.png", w: 150, h: 64 },
  { name: "Ecover", logo: "/images/brand-ecover.png", w: 109, h: 64 },
  { name: "Gtechniq", logo: "/images/brand-gtechniq.png", w: 146, h: 64 },
  { name: "Bilt Hamber", logo: "/images/brand-bilt-hamber.png", w: 160, h: 64 },
  { name: "Autoglym", logo: "/images/brand-autoglym.png", w: 70, h: 64 },
];

// Google reviews shown on the homepage (from the live site).
export const REVIEW_CARDS = [
  { name: "Elizabeth Dias", date: "7 Jun 2026", text: "My car looks absolutely spotless — like new! Very professional, punctual, and paid great attention to detail. I highly recommend this company." },
  { name: "Rufus Olins", date: "6 Jun 2026", text: "John did a very good job, was a pleasure to talk to — and went beyond what he had to in order to tackle some light scratches." },
  { name: "Dorian Needs", date: "1 Jun 2026", text: "Outstanding service! I will definitely be using them again and can highly recommend them." },
  { name: "Mikio Ikeda", date: "29 May 2026", text: "My car looked like it belonged in a showroom. The transformation was remarkable." },
  { name: "Paul Rolles", date: "27 May 2026", text: "It looks SPECTACULAR! Superb service, will use again." },
  { name: "Nat Han", date: "15 May 2026", text: "John did an excellent job. Very convenient having a mobile service come to my home." },
  { name: "Ibrahim Busharat", date: "14 May 2026", text: "John came quickly and did the service very well. Friendly and reliable." },
  { name: "Sharon Singh", date: "8 May 2026", text: "He worked tirelessly to extract cigarette smoke odour. Stellar job — highly recommending." },
  { name: "Eugene Miskelly", date: "6 May 2026", text: "John arrived on time and worked neatly to produce an excellent valet service." },
  { name: "Ben Harris", date: "30 Apr 2026", text: "He did an amazing job with my filthy car and got it gleaming. Thoroughly nice dude." },
];

// Social profiles — icons only render for entries with a URL.
export const SOCIAL: { label: string; icon: "facebook" | "instagram" | "x" | "youtube" | "linkedin" | "tiktok"; href: string }[] = [
  { label: "Facebook", icon: "facebook", href: "https://www.facebook.com/EcoverdeValetingServices" },
  { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/ecoverdevaletingservice/" },
  { label: "X (Twitter)", icon: "x", href: "https://x.com/ecoverdevalet" },
  { label: "YouTube", icon: "youtube", href: "https://www.youtube.com/@ecoverdevaletingservice" },
  { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/company/ecoverde-valeting-services/" },
  { label: "TikTok", icon: "tiktok", href: "https://www.tiktok.com/@ecoverdevaleting" },
]

export const WHY = [
  {
    icon: "drop",
    title: "Low-water & waterless techniques",
    text: "Steam and rinseless washing lift dirt with a fraction of the water — no run-off, no waste.",
  },
  {
    icon: "leaf",
    title: "Plant-based, biodegradable products",
    text: "Solvent-free, pH-balanced, non-toxic shampoos and interior cleaners — safe for allergy-sensitive clients.",
  },
  {
    icon: "bolt",
    title: "Hybrid van — self-contained",
    text: "We arrive fully self-contained in our hybrid van, so there's no noisy generator on your driveway.",
  },
  {
    icon: "sparkle",
    title: "Meticulous, perfectionist finish",
    text: "Attention to detail on every panel — the high standard that earns 600+ five-star reviews.",
  },
] as const;

export const STEPS = [
  {
    n: "01",
    title: "Request a visit",
    text: "Send a few photos or a short video, choose a time that suits you, and tell us what you need.",
  },
  {
    n: "02",
    title: "Free, tailored quote",
    text: "We assess the size and condition and call you with a no-obligation quote — we work around your budget.",
  },
  {
    n: "03",
    title: "We come to you",
    text: "Our fully-mobile, eco-friendly setup arrives at your home or office — no driving, no waiting rooms.",
  },
  {
    n: "04",
    title: "Spotless & protected",
    text: "Meticulous results, every time. Loved it? Easy reminders keep your car looking its best year-round.",
  },
];

export const STATS = [
  { value: "600+", label: "Verified reviews" },
  { value: "5.0★", label: "Average rating" },
  { value: "2019", label: "Serving West London since" },
  { value: "100%", label: "Mobile & eco-friendly" },
];

// Real Ecoverde job photos (cropped from the live site — swap for full-resolution originals when available).
export const GALLERY = [
  { src: "/images/fiat-500-eco-valet-driveway.webp", alt: "White Fiat 500 after a full eco valet", caption: "Car interior deep clean after an eco valet in West London", span: "tall" },
  { src: "/images/soft-top-roof-before-after.webp", alt: "Convertible soft-top roof, half cleaned, showing before and after", caption: "Soft-top roof clean before and after in West London", span: "wide" },
  { src: "/images/porsche-taycan-valet-at-home.webp", alt: "Red Porsche Taycan valeted on a residential street beside the Ecoverde van", caption: "Porsche valeted at home by Ecoverde's mobile van", span: "" },
  { src: "/images/bmw-i3-snow-foam-ecoverde-van.webp", alt: "BMW i3 covered in snow foam beside the Ecoverde hybrid van", caption: "Eco-friendly snow foam car wash beside the Ecoverde van", span: "wide" },
  { src: "/images/land-rover-defender-snow-foam.webp", alt: "Land Rover Defender being snow-foamed on a driveway", caption: "Exterior car detailing result in West London", span: "" },
  { src: "/images/toyota-4x4-mobile-valet-snow-foam.webp", alt: "Toyota SUV covered in snow foam during a mobile valet", caption: "Mobile car valeting in progress", span: "" },
  { src: "/images/mould-car-interior-before-cleaning.webp", alt: "Car interior covered in mould before a deep clean", caption: "Interior mould removal and deep clean", span: "wide" },
  { src: "/images/machine-polish-paint-correction-red-car.webp", alt: "Machine polishing red paintwork to remove scratches", caption: "Paint enhancement and scratch removal", span: "" },
];


// Real Ecoverde jobs (from the business's Google reviews), shown under the gallery.
export const JOBS = [
  { src: "/images/job-honda-civic-type-r-valet.webp", alt: "Yellow Honda Civic Type R after a mobile valet outside a West London home", caption: "Honda Civic Type R valet" },
  { src: "/images/job-machine-polishing-silver-bmw.webp", alt: "Ecoverde valeter machine polishing the rear of a silver BMW hatchback", caption: "Machine polish on a BMW" },
  { src: "/images/job-red-porsche-718-detail.webp", alt: "Red Porsche 718 gleaming after a full detail on a West London street", caption: "Porsche 718 detail" },
  { src: "/images/job-audi-a4-avant-valet.webp", alt: "Grey Audi A4 Avant estate after a full valet on a residential driveway", caption: "Audi A4 Avant full valet" },
  { src: "/images/job-audi-hatchback-full-valet.webp", alt: "Blue-grey Audi hatchback with fresh gloss after a full valet on a block-paved driveway", caption: "Audi hatchback full valet" },
  { src: "/images/job-subaru-impreza-sti-detail.webp", alt: "Blue Subaru Impreza WRX STI with rear wing after an exterior detail", caption: "Subaru Impreza STI detail" },
  { src: "/images/job-tesla-model-s-detailing.webp", alt: "Detailer polishing the side of a dark blue Tesla Model S at the kerbside", caption: "Tesla Model S detailing" },
  { src: "/images/job-toyota-mr2-classic-valet.webp", alt: "Silver classic Toyota MR2 after a valet, with the Ecoverde valeter beside it", caption: "Classic Toyota MR2 valet" },
  { src: "/images/job-nissan-300zx-classic-detail.webp", alt: "Red classic Nissan 300ZX freshly detailed on a block-paved drive", caption: "Nissan 300ZX classic detail" },
  { src: "/images/job-blue-paint-gloss-finish.webp", alt: "Mirror-like reflections in deep blue paintwork after machine polishing", caption: "Mirror gloss finish" },
  { src: "/images/job-yellow-supercar-hand-finish.webp", alt: "Gloved hand wiping down the yellow bodywork of a supercar with a microfibre cloth", caption: "Supercar hand finish" },
  { src: "/images/job-black-porsche-911-cabriolet.webp", alt: "Black Porsche 911 Cabriolet valeted on a white stucco street in West London", caption: "Porsche 911 Cabriolet valet" },
];

export const PRIMARY_AREAS = [
  { name: "Brentford", postcode: "TW8" },
  { name: "Ladbroke Grove", postcode: "W10" },
];

export const AREAS = [
  "Chiswick W4", "Ealing W5", "Hammersmith W6", "Shepherd's Bush W12", "Notting Hill W11",
  "Kensington SW7", "Maida Vale W9", "Kensal Rise & Green", "Acton", "Westminster", "South Kensington",
  "Chelsea", "Fulham", "Barnes", "Richmond", "Twickenham", "West Hampstead", "Kingston", "Greater London",
];

export const MORE_AREAS = [
  "Kilburn", "Highbury", "Highgate", "Paddington", "Battersea", "Holland Park", "Queen's Park", "Victoria",
  "St John's Wood", "Wimbledon", "Teddington", "Wandsworth", "Hampton", "Perivale", "Harrow", "Uxbridge",
  "Sheen", "Hanwell", "Hounslow",
];

export const FAQS = [
  {
    q: "Can a mobile car valeting service come to my home or office?",
    a: "Yes — Ecoverde is a fully mobile service covering West London, including Brentford (TW8), Ladbroke Grove (W10), Chiswick and surrounding areas. We arrive at your home, office car park or outdoor space with all the equipment and eco-friendly products we need.",
  },
  {
    q: "Which mobile car valeting companies use eco-friendly cleaning products?",
    a: "We use biodegradable, non-toxic, pH-balanced products exclusively. We employ low-water and waterless wash techniques, solvent-free formulations that are safe for paintwork, and we responsibly dispose of all waste materials.",
  },
  {
    q: "Where can I find a mobile car valeting service with great reviews nearby?",
    a: "Ecoverde has earned 600+ five-star reviews across Google, Checkatrade, Bark, Facebook and Yell. We're Checkatrade verified and consistently praised for attention to detail, punctuality and professionalism.",
  },
  {
    q: "Do you offer ceramic coating treatments?",
    a: "Yes — we apply professional ceramic coating at your location, creating a hydrophobic layer that repels water, protects against UV damage and lasts for years.",
  },
  {
    q: "Do you include interior deep cleaning and upholstery shampoo?",
    a: "We provide full upholstery shampooing, steam cleaning, leather conditioning, stain and odour removal, vacuuming and glass cleaning — all using eco-friendly solutions.",
  },
  {
    q: "What paint protection options are available?",
    a: "Options include carnauba wax, synthetic paint sealant, ceramic coating, and paint correction to remove swirl marks and oxidisation.",
  },
  {
    q: "Do you offer a quick turnaround for busy schedules?",
    a: "Our Mini Valet takes around 60–90 minutes and the Deluxe Full Valet up to 2 hours. We offer flexible time slots including early mornings, daytime and weekends.",
  },
  {
    q: "Can you valet a luxury or classic car?",
    a: "Absolutely. We regularly service luxury brands (BMW, Mercedes-Benz, Audi, Porsche), Range Rover, Tesla and classic vehicles, using paint-safe, hand-application techniques throughout.",
  },
  {
    q: "Do you offer contactless booking and payment?",
    a: "Yes — request a free quote online any time, pay by contactless digital payment, receive confirmations via WhatsApp, and enjoy a full end-to-end contactless service.",
  },
  {
    q: "Do you use steam cleaning technology?",
    a: "We use professional-grade steam cleaning that eliminates bacteria and odours without chemicals, penetrates hard-to-reach areas, and uses minimal water.",
  },
];

export const PET_OPTIONS = ["No pets", "Yes — occasionally", "Yes — regularly (pet hair)"];

export const NAV = [
  { label: "Home", href: "/" },
  {
    label: "About",
    children: [
      { label: "About Us", href: "/about" },
      { label: "Why Choose Us", href: "/why-choose-us" },
    ],
  },
  { label: "Services", mega: "services" as const },
  { label: "Service Areas", mega: "areas" as const },
  { label: "Journal", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

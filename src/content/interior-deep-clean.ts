import type { ClonePage } from "@/lib/clone";
import schema from "./schema/interior-deep-clean.json";
import { BASE, bookBand, btn, faqSection, hero, picture, section, type Faq } from "./service-page-parts";

/**
 * /car-interior-deep-clean-west-london — rewrite (December 2026 brief "Interior Deep Clean Page - Ecoverde").
 * Replaces the cloned ~8,000-word page: this entry overrides the one in clone/pages.json (see OWN_PAGES in
 * src/lib/clone.ts), so a live-site re-sync can't bring the old copy or its old Service/FAQPage schema back.
 * Title, meta, canonical, Open Graph and JSON-LD are from the brief's <head>; the copy is its <main>, unchanged.
 * The FAQ answers must match the FAQPage text in ./schema/interior-deep-clean.json word for word.
 */

export const INTERIOR_DEEP_CLEAN_UPDATED = "2026-12-13";

const URL = `${BASE}/car-interior-deep-clean-west-london`;
const TITLE = "Car Interior Deep Clean West London | From £189 | Ecoverde";
const DESCRIPTION =
  "Car interior deep clean in West London from £189. Seats, carpets, leather and trim cleaned at your home or work by Ecoverde. 600+ five-star reviews.";

const FAQ: Faq[] = [
  {
    q: "How much is a car interior deep clean?",
    a: "Our interior deep clean starts from £189. The final price depends on the size and condition of the car. Send us a photo on WhatsApp for a free quote.",
  },
  { q: "How long does an interior deep clean take?", a: "Usually 2 to 4 hours, depending on the size of the car and how dirty it is." },
  { q: "Can you get dog hair out of seats and carpets?", a: "Yes. Pet hair removal is part of the interior deep clean." },
  {
    q: "Do you shampoo car seats?",
    a: "Yes. Fabric seats are shampooed and steam cleaned, and embedded dirt is extracted. It's all included in the deep clean, from £189.",
  },
  {
    q: "Can you remove smoke or bad smells?",
    a: 'Yes. Steam cleaning and odour treatment deal with most smells from food, pets and smoke. For mould or strong damp smells we recommend our <a href="/car-interior-mould-removal">mould and odour removal treatment</a>. Send us a few details for a quote.',
  },
  {
    q: "Are your products safe for leather and Alcantara?",
    a: "Yes. We check the material first and choose eco-friendly products to suit it. Leather is cleaned and then conditioned.",
  },
  {
    q: "Do you come to me?",
    a: "Yes. We're fully mobile and come to your home or workplace across West London, seven days a week, 7am to 8pm.",
  },
  { q: "How often should I get an interior deep clean?", a: "Every 3 to 6 months for most cars. More often if you have children or pets." },
];

const html = [
  hero({
    photo: picture("svc-interior", "webp", 800, 534, [640, 760], "Car interior deep clean in West London: dashboard and steering wheel being cleaned by hand", "100vw", 'fetchpriority="high"'),
    crumb: "Car Interior Deep Clean",
    eyebrow: "Interior Deep Clean · West London",
    h1: "Car Interior Deep Clean in West London",
    intro:
      "<strong>A proper top-to-bottom clean of your car's interior, done at your home or workplace. From £189.</strong> We clean the seats, carpets, leather, dashboard and all the hidden corners, using eco-friendly products and steam instead of harsh chemicals.",
    trust: ["<b>★</b> 600+ five-star reviews", "From £189", "Usually 2–4 hours", "We come to you, 7 days a week", "Eco-friendly products"],
    actions: btn.quote("Get a free quote") + btn.whatsapp("WhatsApp a photo"),
  }),

  section(`<h2>What is an interior deep clean?</h2>
<p>A normal valet keeps your car tidy. An interior deep clean goes much further. We take our time over every surface, from the glove box to the door bins, and get into the places a quick hoover misses: under the seats, seat runners, seatbelt retractors, air vents and the patterns in your floor mats.</p>
<p>It's the clean to book when your car needs a proper reset. Maybe you've just bought it, the kids and dog have taken over, or it's simply been a while.</p>`),

  section(
    `<h2>What's included</h2>
<figure class="sp-photo" style="--sp-photo-w:520px">${picture("menu-valeting", "webp", 520, 364, [480], "Clean car interior with leather seats and dashboard after an interior deep clean", "(max-width: 640px) calc(100vw - 40px), 520px")}</figure>
<ul class="sp-ticks">
  <li>Full inspection of seats, carpets, upholstery and hard-to-reach areas</li>
  <li>Thorough vacuum, including under and between the seats</li>
  <li>Fabric seats shampooed and steam cleaned</li>
  <li>Carpets and mats deep cleaned, with dirt and spills extracted</li>
  <li>Pet hair removal</li>
  <li>Leather checked, cleaned and conditioned</li>
  <li>Dashboard, centre console and door panels cleaned, with a UV-protectant finish</li>
  <li>Air vents, cup holders, door pockets, seat runners and seatbelt retractors cleaned</li>
  <li>Steam sanitising and deodorising</li>
  <li>Boot cleaned</li>
  <li>Interior glass cleaned streak-free</li>
</ul>
<p>Want to know how we check our work? See our <a href="/quality-checklist">quality checklist</a>.</p>`,
    { paper: true, id: "included" },
  ),

  section(`<h2>How your deep clean works</h2>
<ol>
  <li><strong>Get a quote.</strong> Send us your car, postcode and a photo or two. We'll reply with a clear price.</li>
  <li><strong>Pick a time.</strong> Any day of the week, 7am to 8pm, at your home or workplace.</li>
  <li><strong>We arrive ready.</strong> Our van carries everything we need, so you don't need to provide anything.</li>
  <li><strong>We inspect first.</strong> We look over the seats, carpets and trim, check what each material is, and point out any stains or marks that may not fully come out.</li>
  <li><strong>We deep clean.</strong> Top to bottom, front to back: vacuum, shampoo, steam, extraction, leather care and trim, working into every gap and corner.</li>
  <li><strong>You check it with us.</strong> Before we leave, we go over the car together. If anything isn't right, we put it right there and then.</li>
</ol>
<p>Fabric may feel slightly damp for a few hours afterwards. Leaving a window open a little helps it dry faster.</p>

<h2>Signs your car needs a deep clean</h2>
<ul>
  <li>Stains on the seats or carpets that won't come out with a wipe</li>
  <li>A smell that comes back, even after air freshener</li>
  <li>Dog hair woven into the carpet and seats</li>
  <li>Sticky cup holders, door pockets and buttons</li>
  <li>Dust building up in the air vents</li>
  <li>Windows that mist up inside more than they used to (a dirty interior and damp can both make this worse – <a href="/why-car-windows-mist-up-inside">here's why</a>)</li>
  <li>It's been more than six months since the inside was properly cleaned</li>
</ul>`),

  section(
    `<h2>Price and timing</h2>
<div class="sp-table"><table>
  <thead><tr><th>Service</th><th>Price</th><th>Time</th></tr></thead>
  <tbody>
    <tr><td>Car interior deep clean</td><td>From £189</td><td>Usually 2–4 hours</td></tr>
    <tr><td>Mould and odour removal (add-on or on its own)</td><td>From £189</td><td>Ask for a quote</td></tr>
  </tbody>
</table></div>
<p>The final price depends on the size and condition of your car. Send us a photo and we'll give you a clear, fixed price before we start. No surprises.</p>`,
    { paper: true, id: "price" },
  ),

  section(`<h2>Who books an interior deep clean?</h2>
<ul>
  <li><strong>Pet owners</strong> – dog hair, muddy paws and that doggy smell, gone.</li>
  <li><strong>Families</strong> – crumbs, spilt drinks, sticky seats and car sickness.</li>
  <li><strong>People with allergies</strong> – dust and allergens lifted out of fabric, with no strong chemical smells left behind.</li>
  <li><strong>Used car buyers</strong> – a fresh, clean start in a car that's new to you.</li>
  <li><strong>Busy professionals</strong> – we clean the car while you work, at home or in the office car park.</li>
</ul>

<h2>Eco-friendly cleaning, with steam</h2>
<p>We use biodegradable products and very little water. Steam does a lot of the hard work, lifting dirt and helping to sanitise surfaces without harsh chemicals. Want to know more? Read about our <a href="/steam-cleaning">car steam cleaning</a>.</p>`),

  section(
    `<h2>Need something more specific?</h2>
<ul>
  <li><strong>Mould or damp smell?</strong> See <a href="/car-interior-mould-removal">mould and odour removal</a>.</li>
  <li><strong>Lots of pet hair?</strong> See <a href="/pet-hair-removal-car">pet hair removal</a>.</li>
  <li><strong>Handing back a lease car?</strong> See our <a href="/car-lease-return-valet-in-london">lease return valet</a>.</li>
  <li><strong>Selling your car?</strong> See our <a href="/ultimate-pre-sale-valet-in-london">pre-sale valet</a>.</li>
  <li><strong>Just bought a used car?</strong> See our <a href="/used-car-valet-london">used car valet</a>.</li>
  <li><strong>Leather needs extra care?</strong> See <a href="/car-leather-upholstery-detailing">leather and upholstery detailing</a>.</li>
  <li><strong>Want the outside done too?</strong> See <a href="/car-detailing">car detailing</a>.</li>
</ul>`,
    { paper: true },
  ),

  section(`<h2>Why West London drivers choose Ecoverde</h2>
<ul>
  <li><strong>We come to you.</strong> Home, work or gym. Our fitted-out van carries everything we need.</li>
  <li><strong>Attention to detail.</strong> Customers often tell us their car looks "like new". No corners cut.</li>
  <li><strong>Trusted locally.</strong> More than 600 five-star reviews and Checkatrade verified.</li>
  <li><strong>Eco-friendly.</strong> Low water, biodegradable products and steam instead of harsh chemicals.</li>
  <li><strong>We put it right.</strong> If something isn't right, tell us on the day and we'll sort it.</li>
</ul>`),

  section(
    `<h2>Areas we cover</h2>
<p>We carry out interior deep cleans across West and South West London, including <a href="/car-valeting-brentford">Brentford TW8</a>, Chiswick, Ealing, Kew, Richmond, <a href="/mobile-car-valeting-kingston">Kingston</a>, Hammersmith, Fulham, <a href="/ladbroke-grove-w10">Ladbroke Grove W10</a>, Notting Hill, Chelsea and Wimbledon.</p>
<p>Can't have your car cleaned at home? You're welcome to bring it to us in Brentford (TW8 0JH).</p>`,
    { paper: true, id: "areas" },
  ),

  section(`<h2>Keeping it clean afterwards</h2>
<ul>
  <li>Keep a small bin bag and some wipes in the car.</li>
  <li>Use rubber mats in winter to catch mud and grit.</li>
  <li>Put a washable cover on the back seat for the dog.</li>
  <li>Book a deep clean every 3 to 6 months, or try one of our <a href="/monthly-car-valeting-service">maintenance packages</a>.</li>
</ul>`),

  faqSection(FAQ, { paper: true }),

  bookBand({
    h2: "Book your interior deep clean",
    text: "Tell us your car, your postcode and a rough idea of its condition. A photo helps. We'll send a clear price and a time that suits you.",
    actions:
      btn.quote("Get a free quote", "btn btn-light") +
      btn.call("Brentford & South West: 07495 400369", "+447495400369") +
      btn.call("Ladbroke Grove & West: 07871 553827", "+447871553827") +
      btn.whatsapp("WhatsApp us"),
    after: 'Or email <a href="mailto:info@ecoverdevaleting.co.uk">info@ecoverdevaleting.co.uk</a>.',
  }),
].join("\n");

export const INTERIOR_DEEP_CLEAN_PAGE: ClonePage = {
  title: TITLE,
  description: DESCRIPTION,
  canonical: URL,
  og: {
    type: "website",
    title: "Car Interior Deep Clean West London | Ecoverde",
    description: "A full interior deep clean at your home or workplace. From £189. Brentford TW8, Ladbroke Grove W10 and across West London.",
    url: URL,
    image: `${BASE}/assets/img/og-cover.jpg`,
    site_name: "Ecoverde Valeting & Detailing",
  },
  twitter: { card: "summary_large_image" },
  jsonLd: [JSON.stringify(schema)],
  html,
};

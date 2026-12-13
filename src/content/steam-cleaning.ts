import type { ClonePage } from "@/lib/clone";
import schema from "./schema/steam-cleaning.json";
import { BASE, bookBand, btn, faqSection, hero, picture, section, type Faq } from "./service-page-parts";

/**
 * /steam-cleaning — brings back the old WordPress steam page at the same address (December 2026 brief
 * "Steam Cleaning Page - Ecoverde"). Title, meta, canonical, Open Graph and JSON-LD are from the brief's
 * <head>; the copy is the brief's <main>, unchanged, laid out with the site's own styles.
 * The FAQ answers must match the FAQPage text in ./schema/steam-cleaning.json word for word.
 * The old steam blog posts 301 here (public/_redirects + src/data/live-urls.ts).
 */

export const STEAM_CLEANING_PUBLISHED = "2026-12-13";

const URL = `${BASE}/steam-cleaning`;
const TITLE = "Car & Engine Steam Cleaning West London | Ecoverde";
const DESCRIPTION =
  "Mobile car steam cleaning in West London. Chemical-free interior and engine steam cleaning at your home or work. Interior from £189. 600+ five-star reviews.";

const FAQ: Faq[] = [
  {
    q: "Is steam cleaning safe for my car's interior?",
    a: "Yes, when it's done properly. We match the steam and the tools to each surface. Fabric seats and carpets can take more steam. Leather, screens and electrics get a light touch or a wipe instead. Sensitive parts are never soaked.",
  },
  {
    q: "Is engine steam cleaning safe?",
    a: "Yes. Steam uses far less water than a pressure washer, so there's much less risk of water getting into electrics. We let the engine cool first, cover sensitive parts like the alternator, air intake and fuse box, and steam gently. We don't blast the bay with a jet wash.",
  },
  {
    q: "How long does it take for the seats to dry?",
    a: "Steam leaves surfaces only slightly damp. Most seats and carpets feel dry within a few hours, depending on the weather. We'll tell you if leaving the windows open a little will help.",
  },
  {
    q: "How much does car steam cleaning cost?",
    a: 'Interior steam cleaning is part of our <a href="/car-interior-deep-clean-west-london">Interior Deep Clean</a>, from £189. Engine bay steam cleaning is quoted on the car, because engine bays vary a lot. Send us a photo on WhatsApp for a quick, free quote.',
  },
  {
    q: "Do you come to me?",
    a: "Yes. We're fully mobile and come to your home or workplace across West London, including Brentford, Chiswick, Ealing, Kew, Richmond, Kingston, Hammersmith, Fulham, Ladbroke Grove, Notting Hill, Chelsea and Wimbledon. We bring everything we need.",
  },
  {
    q: "Does steam cleaning get rid of smells?",
    a: 'It helps a lot with smells from food, pets, sweat and spills, because it cleans deep into fabric rather than covering the smell up. For mould or strong damp smells we recommend our <a href="/car-interior-mould-removal">mould and odour removal treatment</a>.',
  },
  {
    q: "Is steam cleaning good for people with allergies or pets?",
    a: "Yes. Steam lifts dust, pet hair and dander out of fabric without leaving strong chemical scents behind. That's why many of our customers with allergies, young children or dogs choose it.",
  },
];

const html = [
  hero({
    photo: picture("svc-interior", "webp", 800, 534, [640, 760], "Car interior being cleaned by hand during a mobile steam clean in West London", "100vw", 'fetchpriority="high"'),
    crumb: "Car Steam Cleaning",
    eyebrow: "Steam Cleaning · West London",
    h1: "Car Steam Cleaning in West London",
    intro:
      "<strong>Chemical-free interior and engine steam cleaning, done at your home or workplace.</strong> We use hot steam to lift dirt, grease and grime out of your seats, carpets and engine bay, without harsh chemicals and with very little water.",
    trust: [
      "<b>★</b> 600+ five-star reviews",
      "Fully mobile – we come to you",
      "Eco-friendly, low-water methods",
      "Checkatrade verified",
      "Serving West London since 2019",
    ],
    actions: btn.call("Call 07495 400369", "+447495400369", "btn btn-primary") + btn.whatsapp("WhatsApp a photo for a quote"),
  }),

  section(`<h2>What is car steam cleaning?</h2>
<p>Car steam cleaning uses a professional steam machine to heat water into a fine, hot vapour. The heat and pressure loosen dirt, sticky spills and grease so they can be wiped or vacuumed away. Because steam does most of the work, we need far fewer cleaning chemicals than a standard valet, and very little water.</p>
<p>It's one of the gentlest ways to deep clean a car, and one of the most thorough. Steam gets into stitching, air vents, cup holders and seat rails, where cloths and brushes can't reach.</p>

<h2>Interior steam cleaning</h2>
<p>Your car's interior takes a lot: coffee, crumbs, muddy shoes, dog hair, kids' snacks. Over time, dirt works its way deep into the fabric. A vacuum only gets the top layer. Steam gets underneath.</p>
<figure class="sp-photo" style="--sp-photo-w:424px"><img src="/images/interior-vacuum-seat-clean.webp" alt="Ecoverde valeter deep cleaning a fabric car seat at a customer's home" width="424" height="351" loading="lazy" decoding="async"></figure>

<h3>What we steam clean inside your car</h3>
<ul>
  <li><strong>Fabric seats</strong> – lifts stains, body oils and trapped dirt</li>
  <li><strong>Carpets and mats</strong> – loosens ground-in mud, salt and grit</li>
  <li><strong>Child seats</strong> – cleans fabric and buckles without strong chemical scents</li>
  <li><strong>Air vents, cup holders and door pockets</strong> – reaches the tight spots</li>
  <li><strong>Steering wheel, gear stick and handles</strong> – the parts you touch every day</li>
  <li><strong>Headlining</strong> – cleaned with care, using light steam only</li>
  <li><strong>Leather</strong> – a gentle steam and wipe, then cleaned and conditioned</li>
</ul>

<h3>Who it's best for</h3>
<ul>
  <li><strong>Pet owners</strong> – pulls out hair, dander and doggy smells</li>
  <li><strong>People with allergies</strong> – lifts dust and allergens with no strong chemical smell left behind</li>
  <li><strong>Families</strong> – deals with spilt milk, sticky sweets and car sickness</li>
  <li><strong>Used car buyers</strong> – a fresh, clean start in a car that's new to you</li>
  <li><strong>Lease returns and car sales</strong> – helps the interior look and smell its best</li>
</ul>

<p>Interior steam cleaning is part of our <a href="/car-interior-deep-clean-west-london">Interior Deep Clean, from £189</a>. If your car has mould or a damp smell, take a look at our <a href="/car-interior-mould-removal">mould and odour removal treatment</a>.</p>`),

  section(
    `<h2>Engine steam cleaning</h2>
<p>A clean engine bay looks great when you open the bonnet. It also makes oil or coolant leaks easier to spot, and helps when you're selling the car. Buyers notice.</p>
<p>Pressure washing an engine can push water into electrics. Steam is a much safer choice because it uses far less water and cleans with heat instead of force.</p>

<h3>How we steam clean your engine bay</h3>
<ol>
  <li>We let the engine cool down first.</li>
  <li>We cover sensitive parts, such as the air intake, alternator and fuse box.</li>
  <li>We apply a gentle degreaser to heavy grime where needed.</li>
  <li>We steam clean the bay and agitate dirt with soft detailing brushes.</li>
  <li>We wipe everything down and dry it off.</li>
  <li>We dress plastics and rubber hoses so they look clean, not greasy.</li>
</ol>
<p>Engine bays vary a lot from car to car, so we price engine steam cleaning on a quote. Send us a photo on WhatsApp and we'll get back to you quickly.</p>`,
    { paper: true, id: "engine" },
  ),

  section(`<h2>Why choose steam over a standard clean?</h2>
<div class="sp-table"><table>
  <thead>
    <tr><th><span class="sr-only">Compared on</span></th><th>Steam cleaning</th><th>Standard clean</th></tr>
  </thead>
  <tbody>
    <tr><td>Chemicals</td><td>Very few</td><td>Often relies on sprays and shampoos</td></tr>
    <tr><td>Water use</td><td>Very low</td><td>Higher, especially with carpet shampoo</td></tr>
    <tr><td>Reaches tight spots</td><td>Yes – vents, seams, rails</td><td>Hard to reach</td></tr>
    <tr><td>Drying time</td><td>A few hours, slightly damp only</td><td>Can stay wet much longer</td></tr>
    <tr><td>Smells</td><td>Cleans them out at the source</td><td>Can just mask them</td></tr>
  </tbody>
</table></div>

<h2>Why West London drivers choose Ecoverde</h2>
<ul>
  <li><strong>We come to you.</strong> At home, at work or at the gym. Our fitted-out van carries everything we need.</li>
  <li><strong>Eco-friendly from start to finish.</strong> Low water, biodegradable products and steam instead of harsh chemicals.</li>
  <li><strong>Attention to detail.</strong> Our customers often say the car looks "like new". No corners cut.</li>
  <li><strong>Trusted locally.</strong> More than 600 five-star reviews, Checkatrade verified, and IGL Coatings certified.</li>
  <li><strong>Satisfaction guaranteed.</strong> If something isn't right, we'll put it right.</li>
</ul>`),

  section(
    `<h2>Areas we cover</h2>
<p>We steam clean cars across West and South West London, including <a href="/car-valeting-brentford">Brentford TW8</a>, Chiswick, Ealing, Kew, Richmond, <a href="/mobile-car-valeting-kingston">Kingston</a>, Hammersmith, Fulham, <a href="/ladbroke-grove-w10">Ladbroke Grove W10</a>, Notting Hill, Chelsea and Wimbledon.</p>
<p>Can't have your car cleaned at home? You're welcome to bring it to us in Brentford (TW8 0JH).</p>`,
    { paper: true, id: "areas" },
  ),

  faqSection(FAQ),

  bookBand({
    h2: "Book your car steam clean",
    text: "Tell us your car, your postcode and what needs doing. A photo helps. We'll give you a clear price and a time that suits you.",
    actions:
      btn.call("Brentford & South West: 07495 400369", "+447495400369") +
      btn.call("Ladbroke Grove & West: 07871 553827", "+447871553827") +
      btn.whatsapp("WhatsApp us"),
    after: 'Or email <a href="mailto:info@ecoverdevaleting.co.uk">info@ecoverdevaleting.co.uk</a>.',
  }),

  section(
    `<h2>Want the full interior treatment?</h2>
<p>Our Interior Deep Clean includes steam cleaning, plus a full vacuum, seat and carpet cleaning, leather care, and dashboard and trim cleaning. From £189.</p>
<p>${btn.link("See the Interior Deep Clean", "/car-interior-deep-clean-west-london")}</p>

<p><strong>Read more:</strong></p>
<ul>
  <li><a href="/car-interior-deep-clean-west-london">Car Interior Deep Clean in West London</a></li>
  <li><a href="/car-interior-mould-removal">Car Mould and Odour Removal</a></li>
  <li><a href="/why-car-windows-mist-up-inside">Why do car windows mist up inside?</a></li>
</ul>`,
    { paper: true },
  ),
].join("\n");

export const STEAM_CLEANING_PAGE: ClonePage = {
  title: TITLE,
  description: DESCRIPTION,
  canonical: URL,
  og: {
    type: "website",
    title: "Car Steam Cleaning West London | Ecoverde",
    description: "Chemical-free interior and engine steam cleaning that comes to you. Brentford TW8, Ladbroke Grove W10 and across West London.",
    url: URL,
    image: `${BASE}/assets/img/og-cover.jpg`,
    site_name: "Ecoverde Valeting & Detailing",
  },
  twitter: { card: "summary_large_image" },
  jsonLd: [JSON.stringify(schema)],
  html,
};

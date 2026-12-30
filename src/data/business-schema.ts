import { PRIMARY_PHONE, SITE } from "./site";

const offers = [
  ["Mini Valet", 109, "/valeting-service"],
  ["Deluxe Full Valet", 189, "/valeting-service"],
  ["Extreme Full Plus Valet", 239, "/valeting-service"],
  ["Lease Return Valet", 289, "/car-lease-return-valet-in-london"],
  ["Pre-Sale Valet & Detailing", 289, "/ultimate-pre-sale-valet-in-london"],
  ["Supercar Detailing", 289, "/supercar-detailing"],
  ["Classic Car Detailing", 289, "/classic-car-detailing"],
  ["Mould and Odour Removal", 189, "/car-interior-mould-removal"],
  ["Paint Correction", 310, "/paint-correction-london"],
  ["Ceramic Coating", 399, "/car-ceramic-coating"],
  ["Soft Top Cleaning and Proofing", 189, "/soft-top-cleaning-proofing-in-london"],
] as const;

/**
 * The one business block, on the homepage only (src/app/(site)/page.tsx). Other pages point to it by @id
 * (WebSite publisher, Service provider, the Brentford and Ladbroke Grove parentOrganization).
 * The address is the Brentford base, the same as on /car-valeting-brentford and matching PRIMARY_PHONE
 * (the West Row address is postal only, so it is not used here). There is no review or rating markup.
 */
export const businessSchema = {
  "@context": "https://schema.org",
  "@type": "AutomotiveBusiness",
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  alternateName: [SITE.legalName, "Ecoverde Valeting Service", "Ecoverde Valeting", "Ecoverde"],
  description: "Eco-friendly mobile car valeting and detailing in West London. We come to your home or workplace, using biodegradable products, low-water methods and a hybrid van. IGL Coatings certified installer with 600+ five-star reviews.",
  url: `${SITE.url}/`,
  logo: `${SITE.url}/images/logo.png`,
  image: `${SITE.url}/assets/img/eco-band.webp`,
  email: SITE.email,
  telephone: PRIMARY_PHONE.tel,
  priceRange: "£45–£699",
  address: {
    "@type": "PostalAddress",
    streetAddress: "3 Wilkes Road",
    addressLocality: "Brentford",
    addressRegion: "London",
    postalCode: "TW8 0JH",
    addressCountry: "GB",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "07:00",
      closes: "20:00",
    },
  ],
  foundingDate: "2019",
  founder: { "@type": "Person", name: SITE.founder },
  areaServed: [
    "Brentford", "Chiswick", "Ealing", "Acton", "Hounslow", "Richmond", "Kew",
    "Twickenham", "Teddington", "Kingston upon Thames", "Putney", "Fulham",
    "Ladbroke Grove", "Notting Hill", "Kensington", "Chelsea", "Hammersmith",
    "Shepherd's Bush", "Holland Park", "Maida Vale", "Kilburn", "Paddington",
  ],
  knowsAbout: ["mobile car valeting", "car detailing", "ceramic coating", "paint correction",
    "interior steam cleaning", "lease return valeting", "eco-friendly car care"],
  hasCredential: { "@type": "EducationalOccupationalCredential", name: "IGL Coatings Certified Installer" },
  contactPoint: SITE.phones.map((phone) => ({
    "@type": "ContactPoint",
    telephone: phone.tel,
    contactType: "customer service",
    areaServed: phone.area,
  })),
  department: SITE.phones.map((phone) => ({ "@id": `${SITE.url}${phone.page}#business` })),
  sameAs: [
    "https://maps.google.com/maps?cid=3229165179354990084",
    "https://maps.google.com/maps?cid=8099284669386707780",
    "https://www.checkatrade.com/trades/ecoverdevaletingdetailing",
    "https://www.facebook.com/profile.php?id=61579096980560",
    // Second Facebook page (Ladbroke Grove base), the one the footer links to
    "https://www.facebook.com/EcoverdeValetingServices",
    "https://instagram.com/ecoverdevaletingservice/",
    "https://www.tiktok.com/@ecoverdevaletingservice",
    "https://www.youtube.com/@ecoverdevaletingservice",
    "https://www.linkedin.com/company/ecoverde-valeting-services/",
    "https://uk.pinterest.com/EcoVerdePro247/",
    "https://x.com/eCoVerdeValet",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Car valeting and detailing services",
    itemListElement: offers.map(([name, price, path]) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name },
      price: String(price),
      priceCurrency: "GBP",
      url: `${SITE.url}${path}`,
    })),
  },
};

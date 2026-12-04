import { PRIMARY_PHONE, SITE } from "./site";

const offers = [
  ["Mini Valet", 109, "/valeting-service"],
  ["Deluxe Full Valet", 189, "/valeting-service"],
  ["Extreme Full Plus Valet", 239, "/valeting-service"],
  ["Lease Return Valet", 239, "/car-lease-return-valet-in-london"],
  ["Pre-Sale Valet", 239, "/ultimate-pre-sale-valet-in-london"],
  ["Supercar Detailing", 289, "/supercar-detailing"],
  ["Classic Car Detailing", 289, "/classic-car-detailing"],
  ["Mould and Odour Removal", 189, "/car-interior-mould-removal"],
  ["Ceramic Coating", 399, "/car-ceramic-coating"],
  ["Soft Top Cleaning and Proofing", 149, "/soft-top-cleaning-proofing-in-london"],
] as const;

export const businessSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#business`,
  name: SITE.name,
  alternateName: [SITE.legalName, "Ecoverde Valeting Service", "Ecoverde Valeting", "Ecoverde"],
  description: "Eco-friendly mobile car valeting and detailing in West London. We come to your home or workplace, using biodegradable products, low-water methods and a hybrid van. IGL Coatings certified installer with 600+ five-star reviews.",
  url: `${SITE.url}/`,
  logo: `${SITE.url}/images/logo.png`,
  image: `${SITE.url}/assets/img/eco-band.webp`,
  email: SITE.email,
  telephone: PRIMARY_PHONE.tel,
  // The brand is mobile. Keep street addresses on the corresponding location pages.
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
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
    "https://www.checkatrade.com/trades/ecoverdevaletingservice",
    "https://www.facebook.com/profile.php?id=61579096980560",
    "https://instagram.com/ecoverdevaletingservice/",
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

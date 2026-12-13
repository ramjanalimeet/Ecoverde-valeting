// Homepage hero and the closing call-to-action band (used on Journal articles).
import Image from "next/image";
import { preload } from "react-dom";
import Link from "next/link";
import type { ReactNode } from "react";
import { PRIMARY_PHONE, REVIEWS, quoteHref, whatsappLink, type Phone } from "@/data/site";
import { ArrowRight, FeatureIcon, PhoneIcon, StarIcon, WhatsAppIcon } from "./Icons";
import InsuranceCertificate from "./InsuranceCertificate";

export function Stars({ size = 14, className = "stars" }: { size?: number; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon key={i} width={size} height={size} />
      ))}
    </span>
  );
}

export function Eyebrow({ children, center = false, light = false }: { children: ReactNode; center?: boolean; light?: boolean }) {
  return <p className={`eyebrow${center ? " eyebrow--center" : ""}${light ? " eyebrow--light" : ""}`}>{children}</p>;
}

/* ------------------------------------------------------------------ Hero */
// Trust tiles link out to the same verification pages as the live site.
const TRUST_LINKS = {
  reviews: "https://www.trustindex.io/reviews/www.ecoverdevaleting.co.uk",
  chambers: "https://www.westlondonchambers.org.uk/",
  checkatrade: "https://www.checkatrade.com/trades/ecoverdevaletingdetailing",
};
const HERO = {
  src: "/images/hero-green-bmw-valeted-west-london-1440.webp",
  sizes: "100vw",
  srcSet: [720, 960, 1440].map((w) => `/images/hero-green-bmw-valeted-west-london-${w}.webp ${w}w`).join(", "),
  // AVIF copies: same look, roughly half the size of the WebP files (browsers without AVIF get WebP).
  avifSrcSet: [720, 960, 1440].map((w) => `/images/hero-green-bmw-valeted-west-london-${w}.avif ${w}w`).join(", "),
  // Phones: the hero is tall and narrow, so only a slice of the wide photo shows. A full-resolution
  // portrait crop of that slice (same framing as object-position 34% on the full photo) keeps it sharp
  // instead of enlarging a small file.
  portrait: "/images/hero-green-bmw-valeted-west-london-portrait.webp",
  portraitAvif: "/images/hero-green-bmw-valeted-west-london-portrait.avif",
  phoneMedia: "(max-width: 760px)",
};

export function Hero() {
  preload(HERO.portraitAvif, { as: "image", type: "image/avif", media: HERO.phoneMedia, fetchPriority: "high" });
  preload(HERO.src, {
    as: "image",
    type: "image/avif",
    imageSrcSet: HERO.avifSrcSet,
    imageSizes: HERO.sizes,
    media: "(min-width: 761px)",
    fetchPriority: "high",
  });
  return (
    <section className="hero" aria-labelledby="hero-title">
      <picture className="hero__photo">
        <source media={HERO.phoneMedia} type="image/avif" srcSet={HERO.portraitAvif} width={760} height={785} />
        <source media={HERO.phoneMedia} type="image/webp" srcSet={HERO.portrait} width={760} height={785} />
        <source type="image/avif" srcSet={HERO.avifSrcSet} sizes={HERO.sizes} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HERO.src}
          srcSet={HERO.srcSet}
          sizes={HERO.sizes}
          width={1440}
          height={785}
          alt="Freshly valeted dark green BMW parked on a tree-lined, white stucco street in West London"
          fetchPriority="high"
          decoding="sync"
        />
      </picture>
      <div className="hero__shade" aria-hidden="true" />
      <svg className="hero__waves" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {Array.from({ length: 9 }).map((_, i) => (
          <path
            key={i}
            d={`M-40 ${250 + i * 9} C 120 ${170 + i * 12}, 260 ${330 - i * 6}, 640 ${120 + i * 14}`}
            style={{ animationDelay: `${-i * 1.1}s` }}
          />
        ))}
      </svg>
      <div className="container hero__inner">
        <ul className="hero__features">
          {[
            { icon: "leaf", title: "Eco-Friendly Care", text: "Biodegradable products, kinder to your car and the planet." },
            { icon: "car", title: "We Come to You", text: "Fully mobile service across West London, 7 days a week." },
            { icon: "sparkle", title: "Showroom Results", text: "Professional detailing for a lasting, premium finish." },
          ].map((f) => (
            <li key={f.title}>
              <span className="hero__feature-icon">
                <FeatureIcon name={f.icon} width={24} height={24} />
              </span>
              <span>
                <strong>{f.title}</strong>
                <small>{f.text}</small>
              </span>
            </li>
          ))}
        </ul>
        <div className="hero__card">
          <Eyebrow>West London · Fully Mobile · Eco-Friendly</Eyebrow>
          <h1 id="hero-title">
            Eco-Friendly <em>Mobile Car Valeting &amp; Detailing</em> for West London Drivers
          </h1>
          <p className="hero__lead">
            Ecoverde brings eco-friendly valeting and detailing to busy professionals, families and luxury car owners across West London, at home or at work.
          </p>
          <div className="hero__ctas">
            <Link className="btn btn--primary" href={quoteHref()}>
              Get a Free Quote <ArrowRight width={16} height={16} />
            </Link>
            <a className="btn btn--glass" href={`tel:${PRIMARY_PHONE.tel}`}>
              <PhoneIcon width={16} height={16} /> Call Now
            </a>
            <a className="btn btn--glass btn--wa-ico" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon width={16} height={16} /> WhatsApp Us
            </a>
          </div>
          <ul className="hero__tiles">
            <li className="hero__tile--link">
              <Stars size={11} />
              <a
                className="hero__tile-link"
                href={TRUST_LINKS.reviews}
                target="_blank"
                rel="noopener"
                title="Read all our reviews on Trustindex"
              >
                {/* No aria-label: the link's name is whichever variant is visible (the other is display:none)
                    plus the screen-reader-only ending, so it always matches what the visitor sees. */}
                <span className="hero__wide">
                  <strong>
                    {REVIEWS.rating} from {REVIEWS.total} five-star reviews
                  </strong>
                  <small>Google · Checkatrade · Bark</small>
                </span>
                {/* phones: compact stat tile */}
                <span className="hero__narrow tile-stat">
                  <b className="tile-stat__num">{REVIEWS.rating}</b>
                  <span className="tile-stat__label">
                    <Stars size={10} className="stars tile-stat__stars" />
                    <small>{REVIEWS.total} five-star reviews</small>
                  </span>
                </span>
                <span className="sr-only"> — read them all on Trustindex (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <span className="hero__wide tile-icon" aria-hidden="true">
                <FeatureIcon name="award" width={18} height={18} />
              </span>
              <span className="hero__wide">
                <strong>Serving West London since 2019, full-time since the pandemic</strong>
                <small>Fully insured &amp; verified</small>
              </span>
              <span className="hero__narrow tile-stat">
                <b className="tile-stat__num">2019</b>
                <span className="tile-stat__label">
                  <em>
                    <FeatureIcon name="award" width={12} height={12} className="tile-stat__icon" />
                    Est.
                  </em>
                  <small>West London</small>
                </span>
              </span>
            </li>
            <li className="hero__tile-logo hero__tile--link">
              <a className="hero__tile-link" href={TRUST_LINKS.chambers} target="_blank" rel="noopener">
                <Image src="/images/west-london-chambers-of-commerce-member.webp" alt="Member of West London Chambers of Commerce" width={152} height={36} loading="eager" />
              </a>
            </li>
            <li className="hero__tile-logo hero__tile--link">
              <a
                className="hero__tile-link"
                href={TRUST_LINKS.checkatrade}
                target="_blank"
                rel="noopener"
                title="Click to verify our status on Checkatrade"
              >
                <Image src="/images/checkatrade-approved-member.webp" alt="Checkatrade approved member — verify our status" width={120} height={36} loading="eager" />
              </a>
            </li>
            <InsuranceCertificate />
          </ul>
        </div>
      </div>
      <a className="hero__scroll" href="#reviews">
        Scroll
        <span aria-hidden="true" />
      </a>
    </section>
  );
}

export function FinalCta({
  eyebrow = "Ready When You Are",
  title = "Get your free, no-obligation quote",
  text = "Send a quick photo or video of your car and we'll come back with a tailored quote. Fully mobile, fully eco, across West London — 7 days a week.",
  whatsapp = true,
  call = true,
  callFirst = false,
  whatsappLabel = "Message on WhatsApp",
  phone = PRIMARY_PHONE,
}: {
  eyebrow?: string;
  title?: string;
  text?: string;
  whatsapp?: boolean;
  call?: boolean;
  /** Put the call button before WhatsApp (between the quote and WhatsApp buttons). */
  callFirst?: boolean;
  whatsappLabel?: string;
  /** Number for Call and WhatsApp (defaults to the main line). */
  phone?: Phone;
} = {}) {
  const callButton = call && (
    <a className="btn btn--call" href={`tel:${phone.tel}`}>
      <PhoneIcon width={16} height={16} /> Call {phone.display}
    </a>
  );
  return (
    <section className="final-cta" aria-labelledby="final-title">
      <Image src="/images/snow-foam-pre-wash-cta.webp" alt="" fill sizes="100vw" className="final-cta__bg" />
      <div className="container final-cta__inner">
        <Eyebrow center light>
          {eyebrow}
        </Eyebrow>
        <h2 id="final-title">{title}</h2>
        <p>{text}</p>
        <div className="final-cta__actions">
          <Link className="btn btn--white" href={quoteHref()}>
            Get a Free Quote <ArrowRight width={16} height={16} />
          </Link>
          {callFirst && callButton}
          {whatsapp && (
            <a className="btn btn--wa" href={whatsappLink(undefined, phone)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon width={18} height={18} /> {whatsappLabel}
            </a>
          )}
          {!callFirst && callButton}
        </div>
      </div>
    </section>
  );
}

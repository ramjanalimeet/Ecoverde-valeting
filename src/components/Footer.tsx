import Link from "next/link";
import { AREA_BASES, REVIEWS, SITE, SOCIAL, areaHref, quoteHref, serviceHref, slugify } from "@/data/site";
import { ArrowRight, ClockIcon, Logo, MailIcon, PinIcon, SocialIcon, StarIcon, WhatsAppIcon } from "./Icons";
import { FooterPhones, WhatsAppLink } from "./LocalContact";

// All reviews, verified by Trustindex (same page as the hero's review chip)
const REVIEWS_LINK = SITE.reviewsUrl || "https://www.trustindex.io/reviews/www.ecoverdevaleting.co.uk";

const SERVICES_LINKS = [
  { label: "Valeting Service", href: serviceHref("valeting-service") },
  { label: "Car Detailing", href: serviceHref("car-detailing") },
  { label: "Car Restoration", href: serviceHref("car-restoration") },
  { label: "Ceramic Coating", href: serviceHref("ceramic-coating") },
  { label: "Paint Correction", href: serviceHref("paint-correction") },
  { label: "Interior Deep Clean", href: serviceHref("interior-deep-clean") },
  { label: "Exterior Hand Wash & Protection", href: serviceHref("mobile-car-wash") },
  { label: "Gift Vouchers", href: serviceHref("gift-vouchers") },
];

const COMPANY_LINKS = [
  { label: "About John", href: "/about" },
  { label: "Why Choose Us", href: "/why-choose-us" },
  { label: "How It Works", href: "/#how" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Journal", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

/** Footer "Service Areas": each base's location page, then three of the areas it covers. */
const FEATURED_AREAS: Record<string, string[]> = {
  "ladbroke-grove": ["Notting Hill", "Kensington", "Chelsea"],
  brentford: ["Chiswick", "Ealing", "Richmond"],
};

function ServiceAreas() {
  return (
    <nav className="ft__col" aria-label="Service Areas">
      <h2 className="ft__title">Service Areas</h2>
      <ul className="ft__bases">
        {AREA_BASES.map((b) => (
          <li key={b.slug} className="ft__base">
            <Link href={areaHref(b.slug)} className="ft__base-link">
              <span className="ft__pin" aria-hidden="true">
                <PinIcon width={14} height={14} />
              </span>
              <span className="ft__base-name">
                {b.name} <span className="ft__postcode">{b.postcode}</span>
              </span>
            </Link>
            <ul className="ft__subs">
              {(FEATURED_AREAS[b.slug] ?? b.areas.slice(0, 3)).map((a) => (
                <li key={a}>
                  <Link href={areaHref(slugify(a))}>{a}</Link>
                </li>
              ))}
              <li>
                <Link href="/#areas" className="ft__more" aria-label={`View all areas covered from ${b.name}`}>
                  View all <ArrowRight width={13} height={13} />
                </Link>
              </li>
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Column({ title, links, more }: { title: string; links: { label: string; href: string }[]; more?: { label: string; href: string } }) {
  return (
    <nav className="ft__col" aria-label={title}>
      <h2 className="ft__title">{title}</h2>
      <ul className="ft__links">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
        {more && (
          <li>
            <Link href={more.href} className="ft__more">
              {more.label} <ArrowRight width={13} height={13} />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft__wrap">
        {/* CTA band */}
        <div className="ft__cta">
          <div>
            <p className="ft__cta-kicker">Ready when you are</p>
            <p className="ft__cta-title">
              Get your car <em>spotless</em> — we come to you.
            </p>
          </div>
          <div className="ft__cta-actions">
            <Link className="btn btn--white" href={quoteHref()}>
              Get a Free Quote <ArrowRight width={16} height={16} />
            </Link>
            <WhatsAppLink className="btn btn--wa">
              <WhatsAppIcon width={18} height={18} /> Continue on WhatsApp
            </WhatsAppLink>
          </div>
        </div>

        <div className="ft__grid">
          {/* Brand */}
          <div className="ft__brand">
            <Link href="/">
              <Logo light />
            </Link>
            <p>
              West London&apos;s most trusted eco-friendly mobile car valeting &amp; detailing service. Biodegradable products,
              hybrid van, meticulous results.
            </p>
            <a className="ft__ti" href={REVIEWS_LINK} target="_blank" rel="noopener" title="Read all our reviews on Trustindex">
              <span className="ft__ti-score">
                <span className="ft__ti-label">Excellent</span>
                <span className="ft__ti-stars" aria-label={`Rated ${REVIEWS.rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} width={16} height={16} />
                  ))}
                </span>
              </span>
              <span className="ft__ti-src">
                <span className="ft__ti-based">
                  Based on <u>{REVIEWS.total} reviews</u>
                </span>
                <span className="ft__ti-brand">
                  <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="11" fill="currentColor" />
                    <path d="m7.5 12.4 3 3 6-6.4" fill="none" stroke="#0b3b2c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Trustindex
                </span>
              </span>
              <span className="sr-only"> — read them all on Trustindex (opens in a new tab)</span>
            </a>
            <p className="ft__follow">Follow us</p>
            <ul className="ft__social">
              {SOCIAL.filter((x) => x.href).map((x) => (
                <li key={x.icon}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer" aria-label={`Ecoverde on ${x.label}`} title={x.label}>
                    <SocialIcon name={x.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <Column title="Services" links={SERVICES_LINKS} more={{ label: "All services", href: "/#services" }} />
          <Column title="Company" links={COMPANY_LINKS} />
          <ServiceAreas />

          {/* Contact */}
          <div className="ft__col">
            <h2 className="ft__title">Get In Touch</h2>
            <ul className="ft__contact">
              <FooterPhones />
              <li>
                <span className="ft__icon">
                  <MailIcon width={15} height={15} />
                </span>
                <span>
                  <a href={`mailto:${SITE.email}`}>
                    {/* break points after "@" and before the TLD, so a narrow column never splits a word */}
                    {SITE.email.split("@")[0]}@
                    <wbr />
                    {SITE.email.split("@")[1].replace(/\..*$/, "")}
                    <wbr />
                    {SITE.email.split("@")[1].replace(/^[^.]*/, "")}
                  </a>
                  <small>Quotes &amp; questions</small>
                </span>
              </li>
              <li>
                <span className="ft__icon">
                  <ClockIcon width={15} height={15} />
                </span>
                <span>
                  <strong>{SITE.hours}</strong>
                  <small>7 days a week</small>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="ft__bottom">
          <ul className="ft__legal">
            <li>
              <Link href="/privacy-policy">
                Privacy Policy <ArrowRight width={12} height={12} />
              </Link>
            </li>
            <li>
              <Link href="/refund-policy">
                Cancellation &amp; Refund Policy <ArrowRight width={12} height={12} />
              </Link>
            </li>
            <li>
              <Link href="/quality-checklist">
                Quality Checklist <ArrowRight width={12} height={12} />
              </Link>
            </li>
          </ul>
          <p className="ft__copy">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
            <span className="ft__credit">
              Developer &amp; SEO Manager:{" "}
              <a href="https://ramjanaliakash.com/" target="_blank" rel="noopener">
                Ramjan Ali Akash
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}

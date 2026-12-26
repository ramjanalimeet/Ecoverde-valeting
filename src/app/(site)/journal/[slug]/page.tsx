import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ArrowRight, PhoneIcon } from "@/components/Icons";
import { FinalCta } from "@/components/Sections";
import { PHOTOS, altFor } from "@/data/images";
import { PRIMARY_PHONE, SITE, localisePhones, locationPhone, quoteHref } from "@/data/site";
import { getDB, type Post } from "@/lib/db";
import { RichText, analyse } from "@/lib/richtext";
import { journalRelated, journalSeo, journalService } from "@/lib/blog";
import FAQ_SCHEMA from "@/data/faq-schema.json";

export const dynamic = "force-dynamic";

async function getPost(slug: string) {
  const db = await getDB();
  if (!db) return null;
  return db.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'published'").bind(slug).first<Post>();
}

const abs = (u: string) => (u.startsWith("http") ? u : `${SITE.url}${u}`);
const fmt = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" }).format(new Date(iso));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const image = post.cover || PHOTOS.heroBmw.src;
  const seo = journalSeo(post.slug);
  return {
    // Keep titles within ~60 characters for search results
    title: { absolute: seo.title ?? (post.title.length <= 48 ? `${post.title} | Ecoverde` : post.title) },
    description: post.excerpt ?? undefined,
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt ?? undefined,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: [SITE.founder],
      images: [{ url: image, alt: seo.coverAlt ?? altFor(image, post.title) }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function JournalPost({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const published = post.published_at || post.created_at;
  // Posts about one base's areas use that base's number throughout (BLOG_POST_BASES in site.ts).
  const local = locationPhone(`/journal/${post.slug}`);
  const phone = local ?? PRIMARY_PHONE;
  const body = local ? localisePhones(post.body, local) : post.body;
  const { faqs, headings, words } = analyse(body);
  const minutes = Math.max(1, Math.round(words / 220));
  const cover = post.cover;
  const toc = headings.filter((h) => !/^frequently asked|^faq/i.test(h.text));

  // Topic-related guides from the whole blog (not just the newest Journal posts), and the service it supports.
  let more = journalRelated(post.slug);
  if (!more.length) {
    // Posts published from the dashboard after the topic map was written: newest Journal posts instead.
    const db = await getDB();
    const rows = db
      ? (
          await db
            .prepare("SELECT slug, title, excerpt, cover FROM posts WHERE status = 'published' AND slug != ? ORDER BY published_at DESC LIMIT 3")
            .bind(post.slug)
            .all<Pick<Post, "slug" | "title" | "excerpt" | "cover">>()
        ).results
      : [];
    more = rows.map((r) => ({ href: `/journal/${r.slug}`, title: r.title, image: r.cover ?? "", excerpt: r.excerpt ?? "" }));
  }
  const service = journalService(post.slug);

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt ?? undefined,
      image: cover ? [abs(cover)] : undefined,
      datePublished: published,
      dateModified: post.updated_at,
      wordCount: words,
      mainEntityOfPage: `${SITE.url}/journal/${post.slug}`,
      isPartOf: { "@type": "Blog", name: "The Ecoverde Journal", url: `${SITE.url}/blog` },
      author: { "@type": "Person", name: SITE.founder, url: `${SITE.url}/about`, jobTitle: "Founder", worksFor: { "@type": "Organization", name: SITE.legalName } },
      publisher: { "@type": "Organization", name: SITE.legalName, url: SITE.url, logo: { "@type": "ImageObject", url: `${SITE.url}/assets/img/logo.png` } },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE.url}/` },
        { "@type": "ListItem", position: 2, name: "Journal", item: `${SITE.url}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: `${SITE.url}/journal/${post.slug}` },
      ],
    },
  ];
  // FAQ schema supplied word for word for a post (src/data/faq-schema.json) wins over the one read from the body.
  const givenFaq = (FAQ_SCHEMA as Record<string, Record<string, unknown>>)[`journal/${post.slug}`];
  if (givenFaq) jsonLd.push(givenFaq);
  else if (faqs.length)
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });

  return (
    <>
      <article className="article">
        <header className="article__head">
          <div className="container">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Journal", href: "/blog" }, { label: post.title }]} />
            <p className="eyebrow">
              {fmt(published)} · {minutes} min read
            </p>
            <h1>{post.title}</h1>
            {post.excerpt && <p className="lead">{post.excerpt}</p>}
            <div className="article__byline">
              <Image src={PHOTOS.john.src} alt="" width={44} height={44} />
              <span>
                <strong>By {SITE.founder}</strong>
                <small>Founder, Ecoverde Valeting &amp; Detailing · Serving West London since 2019, full-time since the pandemic</small>
              </span>
            </div>
          </div>
        </header>

        {cover && (
          <div className="container">
            <figure className="article__cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt={journalSeo(post.slug).coverAlt ?? altFor(cover, post.title)} fetchPriority="high" />
            </figure>
          </div>
        )}

        <div className="container article__layout">
          {toc.length > 2 && (
            <nav className="article__toc" aria-label="In this article">
              <p>In this article</p>
              <ol>
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="prose article__body">
            <RichText text={body} />

            <aside className="article__cta">
              <div>
                <p className="article__cta-title">Want this done at your door?</p>
                <p>Send a photo of your car and John will call with a free, tailored quote — fully mobile across West London, 7 days a week.</p>
                {service && (
                  <p>
                    See what&rsquo;s included in our <Link href={service.href}>{service.name}</Link> service.
                  </p>
                )}
              </div>
              <div className="article__cta-actions">
                <Link className="btn btn--primary" href={quoteHref()}>
                  Get a Free Quote <ArrowRight width={16} height={16} />
                </Link>
                <a className="btn btn--outline" href={`tel:${phone.tel}`}>
                  <PhoneIcon width={16} height={16} /> {phone.display}
                </a>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="section section--mint">
          <div className="container">
            <p className="eyebrow">Keep Reading</p>
            <h2>
              Related <em>guides</em>
            </h2>
            <ul className="services-grid">
              {more.map((m) => (
                <li key={m.href} className="scard">
                  <Link href={m.href} className="scard__media" tabIndex={-1} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.image || PHOTOS.heroBmw.src} alt="" loading="lazy" className="scard__img" />
                  </Link>
                  <div className="scard__body">
                    <h3>
                      <Link href={m.href}>{m.title}</Link>
                    </h3>
                    {m.excerpt && <p>{m.excerpt}</p>}
                    <Link className="link-arrow" href={m.href}>
                      Read article <ArrowRight width={14} height={14} />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <FinalCta callFirst whatsappLabel="Continue on WhatsApp" phone={phone} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

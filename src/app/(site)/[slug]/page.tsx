import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClonePage from "@/components/ClonePage";
import { CLONE_SLUGS, cloneMetadata, getClonePage } from "@/lib/clone";
import { localisePhones, locationPhone } from "@/data/site";

// Every page from the live site, at the same root-level URL. Anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  // "" is the homepage; /blog has its own route (it reads the published posts from the database)
  return CLONE_SLUGS.filter((slug) => slug && slug !== "blog").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = getClonePage((await params).slug);
  return page ? cloneMetadata(page) : {};
}

export default async function LivePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getClonePage(slug);
  if (!page) notFound();
  const path = `/${slug}`;
  // Location pages: every call/WhatsApp link and written number in the body is that location's own.
  const local = locationPhone(path);
  const html = local ? localisePhones(page.html, local) : page.html;
  return <ClonePage page={page} path={path} html={html} />;
}

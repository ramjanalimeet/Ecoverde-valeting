import type { MetadataRoute } from "next";
import live from "@/content/clone/sitemap.json";
import { SITE } from "@/data/site";
import { getDB } from "@/lib/db";
import { QUALITY_CHECKLIST_PUBLISHED } from "@/content/quality-checklist";
import { STEAM_CLEANING_PUBLISHED } from "@/content/steam-cleaning";
import { INTERIOR_DEEP_CLEAN_UPDATED } from "@/content/interior-deep-clean";
import { RETIRED_URLS } from "@/data/live-urls";

type Freq = MetadataRoute.Sitemap[number]["changeFrequency"];

/** Pages rewritten here since the live sitemap was cloned: their own last-modified date. */
const UPDATED: Record<string, string> = { "/car-interior-deep-clean-west-london": INTERIOR_DEEP_CLEAN_UPDATED };

// Includes Journal posts from the database, so render on request.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let posts: { slug: string; updated_at: string }[] = [];
  try {
    const db = await getDB();
    if (db) posts = (await db.prepare("SELECT slug, updated_at FROM posts WHERE status = 'published'").all<{ slug: string; updated_at: string }>()).results;
  } catch {
    /* database unavailable — static pages only */
  }
  return [
    // Every URL from the live site's sitemap, with its lastmod / changefreq / priority.
    // Retired URLs now 301 to another page, so they are left out.
    ...live.filter((u) => !(u.path in RETIRED_URLS)).map((u) => ({
      url: `${SITE.url}${u.path === "/" ? "/" : u.path}`,
      lastModified: UPDATED[u.path] ?? u.lastmod,
      changeFrequency: u.changefreq as Freq,
      priority: u.priority,
    })),
    // Pages written for this site (kept out of sitemap.json, which a live-site re-sync overwrites).
    { url: `${SITE.url}/quality-checklist`, lastModified: QUALITY_CHECKLIST_PUBLISHED, changeFrequency: "monthly" as const, priority: 0.7 },
    { url: `${SITE.url}/steam-cleaning`, lastModified: STEAM_CLEANING_PUBLISHED, changeFrequency: "monthly" as const, priority: 0.8 },
    // Articles published from the dashboard.
    ...posts.map((p) => ({ url: `${SITE.url}/journal/${p.slug}`, lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}

import type { Metadata } from "next";
import ClonePage from "@/components/ClonePage";
import { withJournalPosts, type PublishedPost } from "@/lib/blog";
import { cloneMetadata, getClonePage } from "@/lib/clone";
import { getDB } from "@/lib/db";

const page = getClonePage("blog")!;

// Lists the posts published in the dashboard, so render on request.
export const dynamic = "force-dynamic";
export const metadata: Metadata = cloneMetadata(page);

export default async function BlogIndex() {
  let html = page.html;
  try {
    const db = await getDB();
    if (db) {
      const posts = await db
        .prepare("SELECT slug, title, excerpt, cover, COALESCE(published_at, created_at) AS published_at FROM posts WHERE status = 'published'")
        .all<PublishedPost>();
      html = withJournalPosts(page.html, posts.results);
    }
  } catch (error) {
    // Database unavailable: keep the built-in list of guides.
    console.error("[blog] could not load Journal posts", error);
  }
  return <ClonePage page={page} path="/blog" html={html} />;
}

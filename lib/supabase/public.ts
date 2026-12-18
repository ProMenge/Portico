import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Anonymous client for public content (published articles). Null if not configured. */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export type ArticleSummary = {
  slug: string;
  title: string;
  dek: string | null;
  topic: string;
  read_minutes: number;
  published_at: string | null;
};

export async function listPublishedArticles(limit = 20): Promise<ArticleSummary[]> {
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db
    .from("articles")
    .select("slug, title, dek, topic, read_minutes, published_at")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

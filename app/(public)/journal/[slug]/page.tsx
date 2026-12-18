import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { fmtLongDate } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";

type Props = { params: Promise<{ slug: string }> };

async function getArticle(slug: string) {
  const db = createPublicClient();
  if (!db || !/^[a-z0-9-]{1,96}$/.test(slug)) return null;
  const { data } = await db
    .from("articles")
    .select("title, dek, topic, body, read_minutes, published_at")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  return article ? { title: article.title, description: article.dek ?? undefined } : { title: "Not found" };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  return (
    <article className="pt-container py-12 md:py-20">
      <div className="mx-auto max-w-[680px]">
        <Link href="/journal" className="pt-btn pt-btn--quiet pt-btn--sm -ml-2 mb-8">← Journal</Link>
        <p className="pt-eyebrow pt-rise">
          {article.topic} · {article.read_minutes} min{article.published_at ? ` · ${fmtLongDate(article.published_at)}` : ""}
        </p>
        <h1 className="display-lg pt-rise mt-3 mb-4" style={{ "--i": 1 } as React.CSSProperties}>{article.title}</h1>
        {article.dek && (
          <p className="pt-rise m-0 font-display text-[22px] italic leading-8 text-ink-muted" style={{ "--i": 2 } as React.CSSProperties}>
            {article.dek}
          </p>
        )}
        <hr className="my-10 border-0 border-t border-ink" />
        {/* react-markdown never renders raw HTML, so admin-written Markdown can't inject scripts. */}
        <div className="pt-prose">
          <Markdown>{article.body}</Markdown>
        </div>
      </div>
    </article>
  );
}

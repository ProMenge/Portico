import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { coverFor, Photo } from "@/components/photo";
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
  if (!article) return { title: "Not found" };
  return {
    title: article.title,
    description: article.dek ?? undefined,
    openGraph: { title: article.title, images: [`/images/generated/${coverFor(article.topic).id}.webp`] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const cover = coverFor(article.topic);
  return (
    <article className="pt-wide py-8 md:py-10">
      <Link href="/journal" className="pt-btn pt-btn--quiet pt-btn--sm -ml-3 mb-4">← Journal</Link>
      <header className="mb-8 grid items-end gap-x-12 gap-y-5 md:mb-10 md:grid-cols-[1.5fr_1fr]">
        <h1 className="display-xl pt-rise m-0">{article.title}</h1>
        <div className="pt-rise grid gap-2" style={{ "--i": 1 } as React.CSSProperties}>
          {article.dek && <p className="m-0 max-w-[40ch] text-[20px] leading-[30px]">{article.dek}</p>}
          <p className="body-sm m-0 text-ink-muted">
            {article.topic}, {article.read_minutes} min read{article.published_at ? `, ${fmtLongDate(article.published_at)}` : ""}
          </p>
        </div>
      </header>
      <Photo id={cover.id} alt={cover.alt} className="aspect-[3/2] md:aspect-[21/9]" sizes="94vw" preload />
      <div className="mx-auto max-w-[680px] pt-10 md:pt-16">
        {/* react-markdown never renders raw HTML, so admin-written Markdown can't inject scripts. */}
        <div className="pt-prose">
          <Markdown>{article.body}</Markdown>
        </div>
      </div>
    </article>
  );
}

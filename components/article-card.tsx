import Link from "next/link";
import type { ArticleSummary } from "@/lib/supabase/public";
import { coverFor, Photo } from "./photo";

export function ArticleCard({ article, i = 0 }: { article: ArticleSummary; i?: number }) {
  const cover = coverFor(article.topic);
  return (
    <Link href={`/journal/${article.slug}`} className="pt-article pt-rise" style={{ "--i": i } as React.CSSProperties}>
      <Photo id={cover.id} alt={cover.alt} sizes="(min-width: 768px) 33vw, 100vw" />
      <h3 className="pt-article__title">{article.title}</h3>
      {article.dek && <p className="pt-article__dek">{article.dek}</p>}
      <span className="pt-article__meta">{article.topic}, {article.read_minutes} min read</span>
    </Link>
  );
}

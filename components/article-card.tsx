import Link from "next/link";
import type { ArticleSummary } from "@/lib/supabase/public";

export function ArticleCard({ article, i = 0 }: { article: ArticleSummary; i?: number }) {
  return (
    <Link href={`/journal/${article.slug}`} className="pt-article pt-rise" style={{ "--i": i } as React.CSSProperties}>
      <span className="pt-eyebrow">{article.topic} · {article.read_minutes} min</span>
      <h3 className="pt-article__title">{article.title}</h3>
      {article.dek && <p className="pt-article__dek">{article.dek}</p>}
    </Link>
  );
}

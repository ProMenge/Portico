import type { Metadata } from "next";
import { ArticleCard } from "@/components/article-card";
import { EmptyState } from "@/components/ui";
import { listPublishedArticles } from "@/lib/supabase/public";

export const metadata: Metadata = { title: "Journal" };

export default async function JournalPage() {
  const articles = await listPublishedArticles(50);
  return (
    <div className="pt-container py-12 md:py-20">
      <header className="mb-12 max-w-2xl">
        <p className="pt-eyebrow pt-rise">Journal</p>
        <h1 className="display-lg pt-rise mt-3 mb-4" style={{ "--i": 1 } as React.CSSProperties}>
          Notes on running a small practice
        </h1>
        <p className="pt-rise m-0 text-[17px] leading-7 text-ink-muted" style={{ "--i": 2 } as React.CSSProperties}>
          Short pieces on intake, pricing and client work. Written and published from the admin panel.
        </p>
      </header>
      {articles.length ? (
        <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a, i) => <ArticleCard key={a.slug} article={a} i={i} />)}
        </div>
      ) : (
        <EmptyState title="Nothing published yet">Articles appear here once an admin publishes them.</EmptyState>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import { ArticleCard, ArticleCover } from "@/components/article-card";
import { EmptyState } from "@/components/ui";
import { listPublishedArticles } from "@/lib/supabase/public";

export const metadata: Metadata = { title: "Journal" };

export default async function JournalPage() {
  const [lead, ...others] = await listPublishedArticles(50);
  const side = others.slice(0, 2);
  const rest = others.slice(2);
  return (
    <div className="pt-wide py-10 md:py-14">
      <header className="mb-8 grid items-end gap-x-12 gap-y-5 md:grid-cols-[1.5fr_1fr]">
        <h1 className="display-xl pt-rise m-0 max-w-[14ch]">Notes on running a small practice</h1>
        <p className="pt-rise m-0 max-w-[44ch]" style={{ "--i": 1 } as React.CSSProperties}>
          Short pieces on intake, pricing and client work. Written and published from the admin panel.
        </p>
      </header>
      {lead ? (
        <>
          <div className={side.length ? "grid gap-4 md:grid-cols-[1.24fr_1fr]" : "grid gap-4"}>
            <ArticleCover article={lead} lead />
            {side.length > 0 && (
              <div className="grid gap-4">
                {side.map((a, i) => <ArticleCover key={a.slug} article={a} i={i + 1} />)}
              </div>
            )}
          </div>
          {rest.length > 0 && (
            <div className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((a, i) => <ArticleCard key={a.slug} article={a} i={i} />)}
            </div>
          )}
        </>
      ) : (
        <EmptyState title="Nothing published yet">Articles appear here once an admin publishes them.</EmptyState>
      )}
    </div>
  );
}

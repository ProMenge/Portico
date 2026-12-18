import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, DraftStamp, EmptyState } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Journal" };

export default async function AdminJournal() {
  const supabase = await createClient();
  const { data: articles } = await supabase
    .from("articles")
    .select("id, title, topic, published, published_at, updated_at, read_minutes")
    .order("updated_at", { ascending: false });

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="pt-eyebrow">Content</p>
          <h1 className="display-lg mt-2 mb-0">Journal</h1>
        </div>
        <ButtonLink href="/admin/journal/new" arrow>New article</ButtonLink>
      </div>
      {articles?.length ? (
        <div className="pt-ledger">
          {articles.map((a) => (
            <Link key={a.id} href={`/admin/journal/${a.id}`} className="pt-ledger__row">
              <span className="pt-ledger__id">{a.topic} · {a.read_minutes} min</span>
              <span className="pt-ledger__title">{a.title}</span>
              <span className="pt-ledger__meta pt-mono">
                {a.published && a.published_at ? `Published ${fmtDate(a.published_at)}` : `Edited ${fmtDate(a.updated_at)}`}
              </span>
              <span className="pt-ledger__status"><DraftStamp published={a.published} /></span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="No articles yet">Write the first one.</EmptyState>
      )}
    </div>
  );
}

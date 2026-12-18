import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { deleteArticle } from "../../actions";
import { ArticleEditor } from "../editor";

export const metadata: Metadata = { title: "Edit article" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditArticle({ params, searchParams }: Props) {
  const [{ id }, { saved }] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: article } = await supabase
    .from("articles")
    .select("id, title, slug, topic, dek, body, published")
    .eq("id", id)
    .maybeSingle();
  if (!article) notFound();

  return (
    <div className="grid gap-6">
      <Link href="/admin/journal" className="pt-btn pt-btn--quiet pt-btn--sm -ml-2 justify-self-start">← Journal</Link>
      <h1 className="display-lg m-0">Edit article</h1>
      <ArticleEditor key={`${article.id}-${saved ?? ""}`} article={article} saved={saved} />
      <details className="border-t border-line pt-6">
        <summary className="pt-btn pt-btn--quiet pt-btn--sm -ml-2 cursor-pointer list-none text-brick">Delete article…</summary>
        <form action={deleteArticle} className="mt-3 flex flex-wrap items-center gap-3">
          <input type="hidden" name="id" value={article.id} />
          <span className="text-[15px]">This can&rsquo;t be undone.</span>
          <button className="pt-btn pt-btn--danger pt-btn--sm">Delete permanently</button>
        </form>
      </details>
    </div>
  );
}

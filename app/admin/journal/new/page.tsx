import type { Metadata } from "next";
import Link from "next/link";
import { ArticleEditor } from "../editor";

export const metadata: Metadata = { title: "New article" };

export default function NewArticle() {
  return (
    <div className="grid gap-6">
      <Link href="/admin/journal" className="pt-btn pt-btn--quiet pt-btn--sm -ml-2 justify-self-start">← Journal</Link>
      <h1 className="display-lg m-0">New article</h1>
      <ArticleEditor />
    </div>
  );
}

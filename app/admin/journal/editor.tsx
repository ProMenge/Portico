"use client";
import { useActionState, useState } from "react";
import { Banner, Button, DraftStamp, Field } from "@/components/ui";
import { saveArticle, type ArticleState } from "../actions";

type Article = { id?: string; title: string; slug: string; topic: string; dek: string | null; body: string; published: boolean };

export function ArticleEditor({ article, saved }: { article?: Article; saved?: string }) {
  const [state, action, pending] = useActionState<ArticleState, FormData>(saveArticle, {});
  const [body, setBody] = useState(article?.body ?? "");
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_300px]">
      {article?.id && <input type="hidden" name="id" value={article.id} />}
      <div className="grid content-start gap-6">
        {state.error && <Banner tone="error">{state.error}</Banner>}
        {saved && !state.error && (
          <Banner tone="ok">{saved === "publish" ? "Published. It's live in the Journal." : saved === "unpublish" ? "Moved back to drafts." : "Draft saved."}</Banner>
        )}
        <Field label="Title" htmlFor="title">
          <input id="title" name="title" className="pt-input font-display text-[28px] leading-9" required defaultValue={article?.title} />
        </Field>
        <Field label="Standfirst" htmlFor="dek" hint="One sentence under the title.">
          <input id="dek" name="dek" className="pt-input" maxLength={240} defaultValue={article?.dek ?? ""} />
        </Field>
        <Field label="Body" htmlFor="body" hint={`Markdown: ## headings, **bold**, lists, > quotes. ${words} words, about ${Math.max(1, Math.round(words / 220))} min read.`}>
          <textarea id="body" name="body" className="pt-input min-h-[420px] font-mono text-[15px] leading-6"
            value={body} onChange={(e) => setBody(e.target.value)} />
        </Field>
      </div>
      <aside className="grid content-start gap-4 lg:sticky lg:top-6 lg:self-start">
        <div className="pt-card grid gap-4">
          <div className="flex items-center justify-between">
            <h2 className="title m-0">Status</h2>
            <DraftStamp published={!!article?.published} />
          </div>
          <Field label="Topic" htmlFor="topic">
            <input id="topic" name="topic" className="pt-input" defaultValue={article?.topic ?? "Operations"} />
          </Field>
          <Field label="Slug" htmlFor="slug" hint="Leave blank to make one from the title.">
            <input id="slug" name="slug" className="pt-input pt-mono" defaultValue={article?.slug} pattern="[a-z0-9-]*" />
          </Field>
          <div className="grid gap-2 border-t border-line pt-4">
            {article?.published ? (
              <>
                <Button name="intent" value="publish" disabled={pending}>Update live article</Button>
                <Button name="intent" value="unpublish" variant="secondary" disabled={pending}>Unpublish</Button>
              </>
            ) : (
              <>
                <Button name="intent" value="publish" disabled={pending}>Publish</Button>
                <Button name="intent" value="save" variant="secondary" disabled={pending}>Save draft</Button>
              </>
            )}
            {article?.published && article.slug && (
              <a className="pt-btn pt-btn--quiet" href={`/journal/${article.slug}`} target="_blank" rel="noopener">View live ↗</a>
            )}
          </div>
        </div>
      </aside>
    </form>
  );
}

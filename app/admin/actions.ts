"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requestTriage } from "@/lib/triage";

const Id = z.uuid();
const STATUSES = ["new", "in_review", "awaiting_payment", "paid", "done", "payment_failed"] as const;

/** Change status and/or price. Runs as the admin's own session, so RLS + column grants apply. */
export async function updateRequest(formData: FormData) {
  await requireAdmin();
  const id = Id.parse(formData.get("id"));
  const intent = String(formData.get("intent"));
  const supabase = await createClient();

  if (intent === "price") {
    const amount = Number(String(formData.get("price") ?? "").replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(amount) || amount < 1 || amount > 50000) redirect(`/admin/requests/${id}?error=price`);
    const { error } = await supabase
      .from("requests")
      .update({ price_cents: Math.round(amount * 100), status: "awaiting_payment" })
      .eq("id", id);
    if (error) redirect(`/admin/requests/${id}?error=save`);
  } else {
    const status = z.enum(STATUSES).parse(formData.get("status"));
    const { error } = await supabase.from("requests").update({ status }).eq("id", id);
    if (error) redirect(`/admin/requests/${id}?error=save`);
  }
  revalidatePath("/admin");
  redirect(`/admin/requests/${id}?saved=1`);
}

/** Re-run the AI summary (e.g. after a failure or once a key is configured). */
export async function retryTriage(formData: FormData) {
  await requireAdmin();
  const id = Id.parse(formData.get("id"));
  await createAdminClient().from("requests").update({ ai_state: "pending" }).eq("id", id);
  after(() => requestTriage(id));
  redirect(`/admin/requests/${id}?retry=1`);
}

const Article = z.object({
  title: z.string().trim().min(3, "Give it a title.").max(140),
  slug: z.string().trim().max(96).optional(),
  topic: z.string().trim().min(2).max(40),
  dek: z.string().trim().max(240).optional(),
  body: z.string().max(60000),
});

export type ArticleState = { error?: string };

export async function saveArticle(_: ArticleState, formData: FormData): Promise<ArticleState> {
  const viewer = await requireAdmin();
  const parsed = Article.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    topic: formData.get("topic") || "Operations",
    dek: formData.get("dek") || undefined,
    body: formData.get("body") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const id = String(formData.get("id") ?? "");
  const intent = String(formData.get("intent") ?? "save");
  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) return { error: "The slug needs at least one letter or number." };

  const patch = {
    title: parsed.data.title,
    slug,
    topic: parsed.data.topic,
    dek: parsed.data.dek ?? null,
    body: parsed.data.body,
    ...(intent === "publish" ? { published: true } : intent === "unpublish" ? { published: false, published_at: null } : {}),
  };

  const supabase = await createClient();
  const result = id
    ? await supabase.from("articles").update(patch).eq("id", id).select("id").single()
    : await supabase.from("articles").insert({ ...patch, author_id: viewer.id }).select("id").single();

  if (result.error) {
    return { error: result.error.code === "23505" ? "Another article already uses that slug." : "Couldn't save. Try again." };
  }
  revalidatePath("/journal");
  revalidatePath("/admin/journal");
  redirect(`/admin/journal/${result.data.id}?saved=${intent}`);
}

export async function deleteArticle(formData: FormData) {
  await requireAdmin();
  const id = Id.parse(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("articles").delete().eq("id", id);
  revalidatePath("/journal");
  redirect("/admin/journal");
}

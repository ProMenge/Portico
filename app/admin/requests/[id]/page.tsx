import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requestTitle } from "@/components/ledger";
import { Banner, Button, Card, Marginalia, Stamp, type Triage } from "@/components/ui";
import { fmtDateTime, fmtMoney, SERVICE_LABEL, STATUS_LABEL, type ServiceKind } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { retryTriage, updateRequest } from "../../actions";

export const metadata: Metadata = { title: "Request" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string; retry?: string }> };

export default async function AdminRequest({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: r } = await supabase.from("requests").select("*").eq("id", id).maybeSingle();
  if (!r) notFound();

  return (
    <div className="grid gap-8">
      <Link href="/admin" className="pt-btn pt-btn--quiet pt-btn--sm -ml-2 justify-self-start">← All requests</Link>

      {sp.saved && <Banner tone="ok">Saved.</Banner>}
      {sp.retry && <Banner tone="info">Asked the assistant again. Refresh in a few seconds.</Banner>}
      {sp.error === "price" && <Banner tone="error">Enter a price between $1 and $50,000.</Banner>}
      {sp.error === "save" && <Banner tone="error">Couldn&rsquo;t save. Your session may need two-step verification again.</Banner>}

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid content-start gap-6">
          <header className="grid gap-3">
            <p className="pt-ledger__id m-0">{r.ref} · received {fmtDateTime(r.created_at)}</p>
            <h1 className="display-lg m-0">{requestTitle(r)}</h1>
            <div><Stamp status={r.status} /></div>
          </header>

          <Marginalia triage={r as Triage} />
          {r.ai_state !== "done" && (
            <form action={retryTriage}>
              <input type="hidden" name="id" value={r.id} />
              <button className="pt-btn pt-btn--secondary pt-btn--sm">Summarise again</button>
            </form>
          )}

          <Card>
            <p className="pt-eyebrow mb-3">In their words</p>
            <p className="m-0 whitespace-pre-wrap">{r.message}</p>
          </Card>
        </div>

        <aside className="grid content-start gap-6">
          <Card className="grid gap-3">
            <p className="pt-eyebrow">Client</p>
            <dl className="m-0 grid grid-cols-[88px_1fr] gap-x-3 gap-y-2 text-[14px] leading-[22px]">
              <dt className="text-ink-muted">Name</dt><dd className="m-0">{r.name}</dd>
              <dt className="text-ink-muted">Email</dt><dd className="pt-mono m-0 break-all">{r.email}</dd>
              <dt className="text-ink-muted">Company</dt><dd className="m-0">{r.company ?? "—"}</dd>
              <dt className="text-ink-muted">Area</dt><dd className="m-0">{SERVICE_LABEL[r.service as ServiceKind]}</dd>
              <dt className="text-ink-muted">Budget</dt><dd className="m-0">{r.budget ?? "—"}</dd>
              <dt className="text-ink-muted">Account</dt><dd className="m-0">{r.user_id ? "Linked" : "No account yet"}</dd>
            </dl>
          </Card>

          <Card className="grid gap-4">
            <p className="pt-eyebrow">Fixed fee</p>
            {r.price_cents && <span className="pt-metric__value">{fmtMoney(r.price_cents, r.currency)}</span>}
            {r.paid_at ? (
              <p className="pt-mono m-0 text-verdigris">Paid {fmtDateTime(r.paid_at)}</p>
            ) : (
              <form action={updateRequest} className="grid gap-2">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="intent" value="price" />
                <label className="pt-field__label" htmlFor="price">Price in USD</label>
                <div className="flex gap-2">
                  <input id="price" name="price" inputMode="decimal" className="pt-input" placeholder="1200"
                    defaultValue={r.price_cents ? String(r.price_cents / 100) : ""} />
                  <Button type="submit">{r.price_cents ? "Update" : "Send"}</Button>
                </div>
                <span className="pt-field__hint">Sets status to Awaiting payment; the client pays from their area.</span>
              </form>
            )}
          </Card>

          <Card className="grid gap-3">
            <p className="pt-eyebrow">Status</p>
            <form action={updateRequest} className="flex gap-2">
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="intent" value="status" />
              <label htmlFor="status" className="sr-only">Status</label>
              <select id="status" name="status" defaultValue={r.status} className="pt-input pt-select">
                {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <Button type="submit" variant="secondary">Save</Button>
            </form>
            <p className="pt-field__hint m-0">Paid is normally set by the Stripe webhook.</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}

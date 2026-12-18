import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requestTitle } from "@/components/ledger";
import { Banner, Button, Card, Stamp } from "@/components/ui";
import { fmtDateTime, fmtMoney, SERVICE_LABEL, type ServiceKind } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { startCheckout } from "../../actions";

export const metadata: Metadata = { title: "Request" };

const TIMELINE = ["new", "in_review", "awaiting_payment", "paid", "done"] as const;
const TIMELINE_LABEL = { new: "Received", in_review: "In review", awaiting_payment: "Priced", paid: "Paid", done: "Delivered" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ paid?: string; canceled?: string; error?: string }> };

export default async function PortalRequest({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: r } = await supabase
    .from("requests")
    .select("id, ref, ai_title, message, service, budget, company, status, price_cents, currency, created_at, paid_at")
    .eq("id", id)
    .maybeSingle();
  if (!r) notFound();

  const step = r.status === "payment_failed" ? 2 : TIMELINE.indexOf(r.status as (typeof TIMELINE)[number]);
  const payable = r.price_cents && (r.status === "awaiting_payment" || r.status === "payment_failed");

  return (
    <div className="grid gap-8">
      <Link href="/portal" className="pt-btn pt-btn--quiet pt-btn--sm -ml-2 justify-self-start">← My requests</Link>
      <header className="grid gap-3">
        <p className="pt-ledger__id m-0">{r.ref} · {fmtDateTime(r.created_at)}</p>
        <h1 className="display-lg m-0">{requestTitle(r)}</h1>
        <div><Stamp status={r.status} /></div>
      </header>

      {sp.paid && r.status !== "paid" && r.status !== "done" && (
        <Banner tone="info" title="Payment received by Stripe.">We&rsquo;re confirming it now; this page updates when it clears.</Banner>
      )}
      {sp.paid && (r.status === "paid" || r.status === "done") && <Banner tone="ok" title="Paid. Thank you.">Work starts now.</Banner>}
      {sp.canceled && <Banner tone="info">Checkout cancelled. Nothing was charged.</Banner>}
      {sp.error && <Banner tone="error">This request can&rsquo;t be paid right now.</Banner>}

      <ol className="m-0 grid list-none grid-cols-5 gap-2 p-0" aria-label="Progress">
        {TIMELINE.map((s, i) => (
          <li key={s} className="grid gap-2">
            <span className={`h-1 rounded-full ${i <= step ? "bg-verdigris" : "bg-stone"}`} />
            <span className={`text-[12px] leading-4 ${i <= step ? "text-ink" : "text-ink-muted"}`}>{TIMELINE_LABEL[s]}</span>
          </li>
        ))}
      </ol>

      <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
        <Card>
          <p className="pt-eyebrow mb-3">Your request</p>
          <p className="m-0 whitespace-pre-wrap">{r.message}</p>
          <dl className="m-0 mt-6 grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 border-t border-line pt-4 text-[14px] leading-[22px]">
            <dt className="text-ink-muted">Area</dt><dd className="m-0">{SERVICE_LABEL[r.service as ServiceKind]}</dd>
            <dt className="text-ink-muted">Budget</dt><dd className="m-0">{r.budget ?? "—"}</dd>
            <dt className="text-ink-muted">Company</dt><dd className="m-0">{r.company ?? "—"}</dd>
          </dl>
        </Card>

        <Card className="grid content-start gap-4">
          <p className="pt-eyebrow">Payment</p>
          {r.price_cents ? (
            <>
              <span className="pt-metric__value">{fmtMoney(r.price_cents, r.currency)}</span>
              <p className="m-0 text-[14px] leading-[22px] text-ink-muted">Fixed fee. Test mode: use card 4242 4242 4242 4242, any future date and any CVC.</p>
              {payable && (
                <form action={startCheckout}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <Button type="submit" arrow className="w-full">
                    {r.status === "payment_failed" ? "Try payment again" : "Pay by card"}
                  </Button>
                </form>
              )}
              {r.paid_at && <p className="pt-mono m-0 text-verdigris">Paid {fmtDateTime(r.paid_at)}</p>}
            </>
          ) : (
            <p className="m-0 text-ink-muted">Not priced yet. You&rsquo;ll see a fixed fee here once we&rsquo;ve reviewed the request.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

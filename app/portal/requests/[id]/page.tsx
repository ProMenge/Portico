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

const TIMELINE_TINT = { new: "orange", in_review: "pink", awaiting_payment: "lilac", paid: "plum", done: "orange" };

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
    <div className="grid gap-6">
      <Link href="/portal" className="pt-btn pt-btn--quiet pt-btn--sm -ml-2 justify-self-start">← My requests</Link>
      <header className="grid gap-4">
            <h1 className="display-xl max-w-[18ch] m-0">{requestTitle(r)}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <Stamp status={r.status} />
              <span className="text-ink-muted">{r.ref}, sent {fmtDateTime(r.created_at)}</span>
            </div>
      </header>

      {sp.paid && r.status !== "paid" && r.status !== "done" && (
        <Banner tone="info" title="Payment received by Stripe.">We&rsquo;re confirming it now; this page updates when it clears.</Banner>
      )}
      {sp.paid && (r.status === "paid" || r.status === "done") && <Banner tone="ok" title="Paid. Thank you.">Work starts now.</Banner>}
      {sp.canceled && <Banner tone="info">Checkout cancelled. Nothing was charged.</Banner>}
      {sp.error && <Banner tone="error">This request can&rsquo;t be paid right now.</Banner>}

      <ol className="pt-steps" aria-label="Progress">
        {TIMELINE.map((s, i) => (
          <li
            key={s}
            data-reached={i <= step || undefined}
            data-failed={(i === step && r.status === "payment_failed") || undefined}
            aria-current={i === step ? "step" : undefined}
          >
            <span className={`pt-arch pt-arch--${TIMELINE_TINT[s]}`} aria-hidden="true" />
            {TIMELINE_LABEL[s]}
          </li>
        ))}
      </ol>

      <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <Card>
          <h2 className="title m-0 mb-3">Your request</h2>
          <p className="m-0 whitespace-pre-wrap">{r.message}</p>
          <dl className="m-0 mt-6 grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 text-[16px] leading-6">
            <dt className="text-ink-muted">Area</dt><dd className="m-0">{SERVICE_LABEL[r.service as ServiceKind]}</dd>
            <dt className="text-ink-muted">Budget</dt><dd className="m-0">{r.budget ?? "Not given"}</dd>
            <dt className="text-ink-muted">Company</dt><dd className="m-0">{r.company ?? "Not given"}</dd>
          </dl>
        </Card>

        <div className={payable ? "pt-fill pt-fill--lilac grid content-start gap-4" : "pt-card grid content-start gap-4"}>
          <h2 className="title m-0">Payment</h2>
          {r.price_cents ? (
            <>
              <span className="pt-metric__value">{fmtMoney(r.price_cents, r.currency)}</span>
              <p className="m-0 text-[16px] leading-6 text-ink-muted">Fixed fee. Test mode: use card 4242 4242 4242 4242, any future date and any CVC.</p>
              {payable && (
                <form action={startCheckout}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <Button type="submit" className="w-full">
                    {r.status === "payment_failed" ? "Try payment again" : "Pay by card"}
                  </Button>
                </form>
              )}
              {r.paid_at && <p className="pt-mono m-0 text-accent">Paid {fmtDateTime(r.paid_at)}</p>}
            </>
          ) : (
            <p className="m-0 text-ink-muted">Not priced yet. You&rsquo;ll see a fixed fee here once we&rsquo;ve reviewed the request.</p>
          )}
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Ledger, requestTitle } from "@/components/ledger";
import { EmptyState, Metric } from "@/components/ui";
import { fmtMinutes, fmtMoney, STATUS_LABEL, type RequestStatus } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Requests" };

type Metrics = {
  new_7d: number;
  prev_7d: number;
  daily: number[];
  median_reply_minutes: number | null;
  collected_month_cents: number;
  failed_month: number;
  open: number;
  by_category: Record<string, number>;
};

const FILTERS: { key: string; label: string; statuses?: RequestStatus[] }[] = [
  { key: "open", label: "Open", statuses: ["new", "in_review", "awaiting_payment", "payment_failed"] },
  { key: "new", label: "New", statuses: ["new"] },
  { key: "billing", label: "Billing", statuses: ["awaiting_payment", "payment_failed", "paid"] },
  { key: "all", label: "All" },
];

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  const { f = "open", q = "" } = await searchParams;
  const filter = FILTERS.find((x) => x.key === f) ?? FILTERS[0];
  const supabase = await createClient();

  let query = supabase
    .from("requests")
    .select("id, ref, ai_title, ai_category, message, company, name, created_at, status")
    .order("created_at", { ascending: false })
    .limit(100);
  if (filter.statuses) query = query.in("status", filter.statuses);
  const term = q.trim().slice(0, 60).replace(/[%,()]/g, " ");
  if (term) query = query.or(`name.ilike.%${term}%,company.ilike.%${term}%,email.ilike.%${term}%,ref.ilike.%${term}%,ai_title.ilike.%${term}%`);

  const [{ data: rows }, { data: m }] = await Promise.all([query, supabase.rpc("admin_metrics")]);
  const metrics = m as Metrics | null;
  const change = metrics && metrics.prev_7d ? Math.round(((metrics.new_7d - metrics.prev_7d) / metrics.prev_7d) * 100) : null;
  const categories = Object.entries(metrics?.by_category ?? {}).sort((a, b) => b[1] - a[1]);
  const catMax = Math.max(1, ...categories.map(([, n]) => n));

  return (
    <div className="grid gap-8">
      <div>
        <p className="pt-eyebrow pt-rise">Last 7 days</p>
        <h1 className="display-lg pt-rise mt-2 mb-0" style={{ "--i": 1 } as React.CSSProperties}>Requests</h1>
      </div>

      {metrics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric i={0} label="New · 7 days" value={String(metrics.new_7d)}
            delta={change === null ? "No data last week" : `${change >= 0 ? "+" : "−"}${Math.abs(change)}% vs last week`}
            tone={change !== null && change >= 0 ? "up" : undefined} bars={metrics.daily} />
          <Metric i={1} label="Median first reply" value={fmtMinutes(metrics.median_reply_minutes)} delta="Last 30 days" />
          <Metric i={2} label="Collected this month" value={fmtMoney(metrics.collected_month_cents)}
            delta={metrics.failed_month ? `${metrics.failed_month} payment${metrics.failed_month > 1 ? "s" : ""} failed` : "No failed payments"}
            tone={metrics.failed_month ? "down" : "up"} />
          <div className="pt-card pt-rise grid content-start gap-2" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="pt-eyebrow">By category · 30 days</p>
            {categories.slice(0, 5).map(([cat, n]) => (
              <div key={cat} className="grid grid-cols-[1fr_auto] items-center gap-x-3 text-[14px] leading-5">
                <span className="truncate">{cat}</span>
                <span className="pt-mono text-ink-muted">{n}</span>
                <span className="col-span-2 h-1 rounded-full bg-stone">
                  <span className="block h-1 rounded-full bg-verdigris" style={{ width: `${(n / catMax) * 100}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="pt-choice" aria-label="Filter requests">
          {FILTERS.map((x) => (
            <Link key={x.key} href={`/admin?f=${x.key}${term ? `&q=${encodeURIComponent(term)}` : ""}`}
              aria-current={x.key === filter.key ? "page" : undefined}
              className="no-underline [&[aria-current=page]>span]:border-verdigris [&[aria-current=page]>span]:bg-verdigris [&[aria-current=page]>span]:text-on-verdigris">
              <span>{x.label}{x.key === "open" && metrics ? ` · ${metrics.open}` : ""}</span>
            </Link>
          ))}
        </nav>
        <form className="flex gap-2" role="search">
          <input type="hidden" name="f" value={filter.key} />
          <label htmlFor="q" className="sr-only">Search requests</label>
          <input id="q" name="q" defaultValue={term} placeholder="Search name, company, ref…" className="pt-input min-h-9 w-56 py-1.5" />
          <button className="pt-btn pt-btn--secondary pt-btn--sm">Search</button>
        </form>
      </div>

      {rows?.length ? (
        <Ledger hrefBase="/admin/requests" rows={rows.map((r) => ({ ...r, title: requestTitle(r), client: `${r.company ?? r.name}${r.ai_category ? ` · ${r.ai_category}` : ""}` }))} />
      ) : (
        <EmptyState title={`No ${filter.key === "all" ? "" : STATUS_LABEL[(filter.statuses?.[0] ?? "new") as RequestStatus].toLowerCase() + " "}requests`}>
          Nothing matches this view.
        </EmptyState>
      )}
    </div>
  );
}

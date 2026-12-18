import type { Metadata } from "next";
import { Ledger, requestTitle } from "@/components/ledger";
import { Banner, ButtonLink, EmptyState } from "@/components/ui";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My requests" };

export default async function PortalHome() {
  const supabase = await createClient();
  const viewer = await getViewer();
  // RLS returns only this user's rows; no user filter needed (or trusted) here.
  const { data: rows } = await supabase
    .from("requests")
    .select("id, ref, ai_title, message, company, name, created_at, status")
    .order("created_at", { ascending: false });

  const due = (rows ?? []).filter((r) => r.status === "awaiting_payment" || r.status === "payment_failed").length;

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="pt-eyebrow pt-rise">Client area</p>
          <h1 className="display-lg pt-rise mt-2 mb-0" style={{ "--i": 1 } as React.CSSProperties}>
            {viewer?.fullName ? `Hello, ${viewer.fullName.split(" ")[0]}` : "Your requests"}
          </h1>
        </div>
        <ButtonLink href="/request" arrow>New request</ButtonLink>
      </div>

      {!viewer?.hasMfa && (
        <Banner tone="info" title="Protect your account.">
          Turn on two-step verification from <a className="underline" href="/portal/security">Security</a>. It takes a minute.
        </Banner>
      )}
      {due > 0 && (
        <Banner tone="info" title={due === 1 ? "One request is ready for payment." : `${due} requests are ready for payment.`}>
          Open it to pay by card.
        </Banner>
      )}

      {rows?.length ? (
        <Ledger
          hrefBase="/portal/requests"
          rows={rows.map((r) => ({ ...r, title: requestTitle(r), client: r.company ?? r.name }))}
        />
      ) : (
        <EmptyState title="No requests yet">
          Requests you send with <span className="pt-mono">{viewer?.email}</span> will appear here.
        </EmptyState>
      )}
    </div>
  );
}

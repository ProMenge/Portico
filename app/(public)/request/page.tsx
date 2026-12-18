import type { Metadata } from "next";
import { headers } from "next/headers";
import { AssistantMark } from "@/components/marks";
import { getViewer } from "@/lib/auth";
import { RequestForm } from "./request-form";

export const metadata: Metadata = { title: "Start a request" };

type Props = { searchParams: Promise<{ service?: string }> };

export default async function RequestPage({ searchParams }: Props) {
  const [{ service }, h, viewer] = await Promise.all([searchParams, headers(), getViewer().catch(() => null)]);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";
  return (
    <div className="pt-container grid gap-12 py-12 md:grid-cols-[1fr_1.4fr] md:py-20">
      <aside className="md:sticky md:top-10 md:self-start">
        <p className="pt-eyebrow pt-rise">Start a request</p>
        <h1 className="display-lg pt-rise mt-3 mb-4" style={{ "--i": 1 } as React.CSSProperties}>Tell us what you need</h1>
        <p className="pt-rise m-0 text-[17px] leading-7 text-ink-muted" style={{ "--i": 2 } as React.CSSProperties}>
          We read every request and reply within a business day. Five fields, about two minutes.
        </p>
        <div className="pt-margin pt-rise mt-10" style={{ "--i": 3 } as React.CSSProperties}>
          <span className="pt-margin__mark"><AssistantMark /> What happens to your words</span>
          <p className="pt-margin__text">
            An assistant writes a one-line summary and a category so the right person sees it first. Your own message
            always stays attached, word for word.
          </p>
        </div>
      </aside>
      <div className="pt-card pt-rise" style={{ "--i": 2 } as React.CSSProperties}>
        <RequestForm
          siteKey={siteKey}
          nonce={h.get("x-nonce") ?? undefined}
          defaultService={["legal", "creative", "advisory"].includes(service ?? "") ? service : undefined}
          defaultEmail={viewer?.email}
        />
      </div>
    </div>
  );
}

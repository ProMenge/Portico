import type { Metadata } from "next";
import { headers } from "next/headers";
import { Photo } from "@/components/photo";
import { getViewer } from "@/lib/auth";
import { RequestForm } from "./request-form";

export const metadata: Metadata = { title: "Start a request" };

type Props = { searchParams: Promise<{ service?: string }> };

export default async function RequestPage({ searchParams }: Props) {
  const [{ service }, h, viewer] = await Promise.all([searchParams, headers(), getViewer().catch(() => null)]);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "1x00000000000000000000AA";
  return (
    <div className="pt-split pt-split--nav">
      <div className="pt-split__side">
        <Photo id="request-door" alt="" sizes="(min-width: 960px) 46vw, 1px" position="50% 50%" preload />
        <div className="pt-split__copy">
          <h1 className="display-xl pt-rise m-0">Tell us what you need</h1>
          <p className="pt-rise m-0 mt-4 max-w-[40ch]" style={{ "--i": 1 } as React.CSSProperties}>
            We read every request and reply within a business day. Five fields, about two minutes.
          </p>
        </div>
      </div>
      <div className="pt-split__main">
      <div className="pt-pale pt-rise p-5 sm:p-8" style={{ "--i": 1 } as React.CSSProperties}>
        <RequestForm
          siteKey={siteKey}
          nonce={h.get("x-nonce") ?? undefined}
          defaultService={["legal", "creative", "advisory"].includes(service ?? "") ? service : undefined}
          defaultEmail={viewer?.email}
        />
      </div>
        <p className="m-0 mt-5 max-w-[60ch] text-ink-muted">
          An assistant writes a one-line summary and a category so the right person sees your request first. Your own
          message always stays attached, word for word.
        </p>
      </div>
    </div>
  );
}

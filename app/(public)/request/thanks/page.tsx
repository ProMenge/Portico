import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Request received" };

export default async function ThanksPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const safeRef = /^REQ-\d{4,}$/.test(ref ?? "") ? ref : null;
  return (
    <div className="pt-container grid justify-items-center py-20 text-center md:py-28">
      <div className="pt-arch pt-rise w-20" style={{ aspectRatio: "3 / 4" }} aria-hidden="true" />
      <p className="pt-eyebrow pt-rise mt-8" style={{ "--i": 1 } as React.CSSProperties}>Request received</p>
      <h1 className="display-lg pt-rise mt-3 mb-4 max-w-[18ch]" style={{ "--i": 2 } as React.CSSProperties}>
        Thank you. It&rsquo;s in the right hands.
      </h1>
      {safeRef && <p className="pt-mono pt-rise m-0 text-ink-muted" style={{ "--i": 3 } as React.CSSProperties}>Your reference: {safeRef}</p>}
      <p className="pt-rise m-0 mt-4 max-w-[52ch] text-ink-muted" style={{ "--i": 3 } as React.CSSProperties}>
        Create a client account with the same email to follow its status and pay online. Earlier requests from that
        address appear there automatically once you confirm your email.
      </p>
      <div className="pt-rise mt-8 flex flex-wrap justify-center gap-2" style={{ "--i": 4 } as React.CSSProperties}>
        <ButtonLink href="/signup" arrow>Create client account</ButtonLink>
        <ButtonLink href="/" variant="secondary">Back to home</ButtonLink>
      </div>
    </div>
  );
}

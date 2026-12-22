import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { PorticoMark } from "./marks";

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-line">
      <div className="pt-wide grid gap-8 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid gap-3 content-start">
          <span className="pt-wordmark"><PorticoMark /> Portico</span>
          <p className="m-0 max-w-sm text-[15px] leading-6 text-ink-muted">
            A concept project built to show a full-stack portal for small service firms. Portico is not a real company,
            every client, request and payment shown here is invented, and the images are AI-generated.
          </p>
        </div>
        <div className="grid gap-2 content-start text-[15px]">
          <p className="m-0 font-semibold">Site</p>
          <Link href="/services">Services</Link>
          <Link href="/journal">Journal</Link>
          <Link href="/request">Start a request</Link>
          <Link href="/portal">Client login</Link>
        </div>
        <div className="grid gap-2 content-start text-[15px]">
          <p className="m-0 font-semibold">Built with</p>
          <span className="text-ink-muted">Next.js · Supabase · Stripe (test mode) · Cloudflare Turnstile · Claude</span>
          <div className="-ml-2"><ThemeToggle /></div>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Services" };

const SERVICES = [
  {
    n: "I",
    name: "Legal",
    lede: "For small practices handling contracts, employment and everyday disputes.",
    items: ["Contract and lease reviews at a fixed fee", "Employment templates and updates", "Pre-action letters and small disputes"],
    from: "From $300",
  },
  {
    n: "II",
    name: "Creative",
    lede: "For studios and agencies taking briefs from many small clients.",
    items: ["Brand refreshes and identity tidy-ups", "One-page sites and booking pages", "Signage and print templates"],
    from: "From $800",
  },
  {
    n: "III",
    name: "Advisory",
    lede: "For consultancies whose best work starts with the right first conversation.",
    items: ["Pricing workshops for sales teams", "Operations reviews before growth", "Franchise and expansion readiness"],
    from: "From $600",
  },
];

export default function ServicesPage() {
  return (
    <div className="pt-container py-12 md:py-20">
      <header className="mb-12 max-w-2xl">
        <p className="pt-eyebrow pt-rise">Services</p>
        <h1 className="display-lg pt-rise mt-3 mb-4" style={{ "--i": 1 } as React.CSSProperties}>
          Fixed fees for well-defined work
        </h1>
        <p className="pt-rise m-0 text-[17px] leading-7 text-ink-muted" style={{ "--i": 2 } as React.CSSProperties}>
          Portico is a concept: these are sample services for an imaginary firm, used to show how requests are taken in,
          sorted and billed.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {SERVICES.map((s, i) => (
          <article key={s.name} className="pt-card pt-rise flex flex-col gap-4" style={{ "--i": i + 2 } as React.CSSProperties}>
            <div className="flex items-baseline justify-between">
              <span className="font-display text-[28px] leading-8 text-verdigris">{s.n}</span>
              <span className="pt-mono text-ink-muted">{s.from}</span>
            </div>
            <div>
              <h2 className="display-md m-0">{s.name}</h2>
              <p className="m-0 mt-2 text-[15px] leading-6 text-ink-muted">{s.lede}</p>
            </div>
            <ul className="m-0 grid list-none gap-2 border-t border-line p-0 pt-4 text-[15px] leading-6">
              {s.items.map((it) => (
                <li key={it} className="flex gap-2"><span className="text-verdigris" aria-hidden="true">—</span>{it}</li>
              ))}
            </ul>
            <ButtonLink href={`/request?service=${s.name.toLowerCase()}`} variant="secondary" className="mt-auto" arrow>
              Ask about {s.name.toLowerCase()}
            </ButtonLink>
          </article>
        ))}
      </div>

      <section className="mt-20 grid gap-8 border-t border-line pt-10 md:grid-cols-[1fr_2fr]">
        <h2 className="display-md m-0">What happens next</h2>
        <ol className="m-0 grid list-none gap-4 p-0">
          {[
            ["Within minutes", "Your request is summarised and routed to the right person."],
            ["Within a business day", "Someone replies with questions or a fixed price."],
            ["When you're ready", "Pay by card from your client area. The work starts when the payment clears."],
          ].map(([when, what]) => (
            <li key={when} className="grid gap-1 sm:grid-cols-[200px_1fr]">
              <span className="pt-mono text-ink-muted">{when}</span>
              <span>{what}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

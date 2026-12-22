import type { Metadata } from "next";
import { Photo } from "@/components/photo";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Services" };

const SERVICES = [
  {
    tint: "orange",
    name: "Legal",
    lede: "For small practices handling contracts, employment and everyday disputes.",
    items: ["Contract and lease reviews at a fixed fee", "Employment templates and updates", "Pre-action letters and small disputes"],
    from: "From $300",
  },
  {
    tint: "pink",
    name: "Creative",
    lede: "For studios and agencies taking briefs from many small clients.",
    items: ["Brand refreshes and identity tidy-ups", "One-page sites and booking pages", "Signage and print templates"],
    from: "From $800",
  },
  {
    tint: "lilac",
    name: "Advisory",
    lede: "For consultancies whose best work starts with the right first conversation.",
    items: ["Pricing workshops for sales teams", "Operations reviews before growth", "Franchise and expansion readiness"],
    from: "From $600",
  },
];

export default function ServicesPage() {
  return (
    <div className="pt-wide py-10 md:py-14">
      <header className="mb-8 grid items-end gap-x-12 gap-y-5 md:grid-cols-[1.5fr_1fr]">
        <h1 className="display-xl pt-rise m-0 max-w-[12ch]">Fixed fees for well&#8209;defined work</h1>
        <p className="pt-rise m-0 max-w-[44ch]" style={{ "--i": 1 } as React.CSSProperties}>
          Portico is a concept: these are sample services for an imaginary firm, used to show how requests are taken in,
          sorted and billed.
        </p>
      </header>

      <Photo
        id="services-niches"
        className="pt-niches mb-4"
        alt="Three arched niches in a plum wall, orange, pink and lilac, each holding a stack of folded paper in its own colour"
        sizes="94vw"
        preload
      />

      <div className="grid gap-4 lg:grid-cols-3">
        {SERVICES.map((s, i) => (
          <article key={s.name} className={`pt-fill pt-fill--${s.tint} pt-rise flex flex-col gap-4 md:!p-7`} style={{ "--i": i + 1 } as React.CSSProperties}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display m-0 text-[44px] leading-none">{s.name}</h2>
              <span className="font-semibold">{s.from}</span>
            </div>
            <p className="m-0 max-w-[40ch]">{s.lede}</p>
            <ul className="m-0 mb-2 grid list-disc gap-1.5 pl-5">
              {s.items.map((it) => <li key={it}>{it}</li>)}
            </ul>
            <ButtonLink href={`/request?service=${s.name.toLowerCase()}`} className="mt-auto self-start">
              Ask about {s.name.toLowerCase()}
            </ButtonLink>
          </article>
        ))}
      </div>

      <section className="mt-16 grid gap-x-16 gap-y-8 md:mt-24 md:grid-cols-[1fr_1.6fr]">
        <h2 className="display-lg m-0">What happens next</h2>
        <ol className="m-0 grid list-none gap-6 p-0">
          {[
            ["Within minutes", "Your request is summarised and routed to the right person."],
            ["Within a business day", "Someone replies with questions or a fixed price."],
            ["When you're ready", "Pay by card from your client area. The work starts when the payment clears."],
          ].map(([when, what]) => (
            <li key={when} className="grid gap-1 sm:grid-cols-[220px_1fr]">
              <span className="font-semibold text-accent">{when}</span>
              <span>{what}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

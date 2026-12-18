import { ArticleCard } from "@/components/article-card";
import { AssistantMark } from "@/components/marks";
import { ButtonLink, Colonnade } from "@/components/ui";
import { listPublishedArticles } from "@/lib/supabase/public";

const STEPS = [
  {
    n: "I",
    title: "Intake & triage",
    body: "A short form with a bot check. Each request is summarised, sorted into a category and given an urgency before anyone opens it.",
  },
  {
    n: "II",
    title: "Client workspace",
    body: "Clients sign in with two-step verification and see their own requests and status. The database itself keeps each client's work apart.",
  },
  {
    n: "III",
    title: "Billing",
    body: "Price a request and the client pays a fixed fee by card. The status turns to Paid on its own when the payment clears.",
  },
];

export default async function HomePage() {
  const articles = (await listPublishedArticles(3)).slice(0, 3);
  return (
    <>
      <section className="pt-container grid gap-12 pt-10 pb-20 md:grid-cols-[1.15fr_1fr] md:items-end md:pt-20">
        <div>
          <p className="pt-eyebrow pt-rise">For law firms, agencies &amp; consultancies</p>
          <h1 className="display-xl pt-rise mt-3 mb-5 max-w-[14ch]" style={{ "--i": 1 } as React.CSSProperties}>
            Run the practice, not the inbox.
          </h1>
          <p className="pt-rise m-0 mb-8 max-w-[46ch] text-[17px] leading-7 text-ink-muted" style={{ "--i": 2 } as React.CSSProperties}>
            One portal for intake, triage, client updates and payment. Every request arrives summarised and sorted, so
            your first reply is the right one.
          </p>
          <div className="pt-rise grid gap-2 sm:flex" style={{ "--i": 3 } as React.CSSProperties}>
            <ButtonLink href="/request" arrow>Start a request</ButtonLink>
            <ButtonLink href="/portal" variant="secondary">Client login</ButtonLink>
          </div>
        </div>

        <div className="relative h-[300px] md:h-[420px]">
          <Colonnade />
          <div
            className="pt-card pt-rise absolute -bottom-6 left-4 right-4 md:left-[-12%] md:right-[18%]"
            style={{ boxShadow: "var(--shadow-2)", "--i": 6 } as React.CSSProperties}
          >
            <p className="pt-ledger__id m-0 flex items-center gap-2">
              REQ-0142 <span className="pt-stamp pt-stamp--new">New</span>
            </p>
            <div className="pt-margin mt-3 pt-3">
              <span className="pt-margin__mark"><AssistantMark /> Read by the assistant</span>
              <p className="pt-margin__text mb-0">
                Wants a <mark>fixed-fee lease review</mark> before Friday; worried about the personal guarantee.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="pt-container py-16 md:py-24">
          <p className="pt-eyebrow">How it works</p>
          <h2 className="display-md mt-2 mb-8 max-w-[22ch]">Three steps that keep work moving</h2>
          <ol className="m-0 grid list-none gap-0 p-0 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.n} className="pt-rise grid grid-cols-[44px_1fr] gap-3 border-t border-line py-6" style={{ "--i": i } as React.CSSProperties}>
                <span className="font-display text-[28px] leading-8 text-verdigris">{s.n}</span>
                <div>
                  <h3 className="title m-0 mb-1">{s.title}</h3>
                  <p className="m-0 text-[15px] leading-6 text-ink-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pt-container grid gap-10 py-16 md:grid-cols-[1fr_2fr] md:py-24">
        <div>
          <p className="pt-eyebrow">Built for</p>
          <h2 className="display-md mt-2">Small teams who sell their time</h2>
        </div>
        <dl className="m-0 grid gap-6 sm:grid-cols-3">
          {[
            ["Law practices", "Contract reviews, employment questions, small disputes. Urgent matters rise to the top."],
            ["Creative agencies", "Briefs arrive as a summary with budget and deadline, not a wall of text."],
            ["Consultancies", "Exploratory questions are marked as such, so the partner's calendar stays for paying work."],
          ].map(([t, d]) => (
            <div key={t} className="border-t border-ink pt-4">
              <dt className="title">{t}</dt>
              <dd className="m-0 mt-1 text-[15px] leading-6 text-ink-muted">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      {articles.length > 0 && (
        <section className="pt-container pb-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="pt-eyebrow">Journal</p>
              <h2 className="display-md mt-2">Notes on running a small practice</h2>
            </div>
            <ButtonLink href="/journal" variant="quiet" className="hidden sm:inline-flex" arrow>All articles</ButtonLink>
          </div>
          <div className="grid gap-10 md:grid-cols-3">
            {articles.map((a, i) => <ArticleCard key={a.slug} article={a} i={i} />)}
          </div>
        </section>
      )}
    </>
  );
}

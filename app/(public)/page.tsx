import { ArticleCard } from "@/components/article-card";
import { Photo } from "@/components/photo";
import { RequestShowcase } from "@/components/request-showcase";
import { ButtonLink } from "@/components/ui";
import { listPublishedArticles } from "@/lib/supabase/public";

const STEPS = [
  {
    title: "Intake and triage",
    body: "A short form with a bot check. Each request is summarised, sorted into a category and given an urgency before anyone opens it.",
  },
  {
    title: "Client workspace",
    body: "Clients sign in with two-step verification and see their own requests and status. The database itself keeps each client's work apart.",
  },
  {
    title: "Billing",
    body: "Price a request and the client pays a fixed fee by card. The status turns to Paid on its own when the payment clears.",
  },
];

const AUDIENCES = [
  ["Law practices", "Contract reviews, employment questions, small disputes. Urgent matters rise to the top."],
  ["Creative agencies", "Briefs arrive as a summary with budget and deadline, not a wall of text."],
  ["Consultancies", "Exploratory questions are marked as such, so the partner's calendar stays for paying work."],
];

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

export default async function HomePage() {
  const articles = (await listPublishedArticles(3)).slice(0, 3);
  return (
    <>
      <section className="pt-hero">
        <div className="pt-hero__copy">
          <h1 className="display-hero pt-rise m-0">Run the practice, not the inbox.</h1>
          <div className="grid gap-7">
            <p className="pt-rise m-0 max-w-[32em] text-[20px] leading-[30px]" style={delay(1)}>
              One portal for intake, triage, client updates and payment. Every request arrives summarised and sorted, so
              your first reply is the right one.
            </p>
            <div className="pt-rise flex flex-wrap gap-2" style={delay(2)}>
              <ButtonLink href="/request">Start a request</ButtonLink>
              <ButtonLink href="/portal" variant="secondary">Client login</ButtonLink>
            </div>
          </div>
        </div>
        <Photo
          id="home-hero"
          className="pt-hero__photo"
          alt="An orange arched niche in a plum wall, with a closed pink envelope standing on a small stack of coloured envelopes"
          sizes="(min-width: 960px) 47vw, 100vw"
          position="50% 50%"
          preload
        />
      </section>

      <section className="pt-wide py-16 md:py-20">
        <h2 className="display-lg m-0">Requests</h2>
        <p className="m-0 mt-3 mb-7 max-w-[58ch] text-ink-muted">
          This is the list the firm works from, filled with sample data. Choose a request to see what the assistant made of it.
        </p>
        <RequestShowcase />
      </section>

      <section className="pt-wide grid gap-x-16 gap-y-8 py-10 md:grid-cols-[1fr_1.6fr] md:py-16">
        <h2 className="display-lg m-0 max-w-[12ch]">Three steps that keep work moving</h2>
        <ol className="m-0 grid list-none gap-0 p-0">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[48px_1fr] gap-x-4 border-t border-line py-6 first:border-t-0 first:pt-0 md:grid-cols-[72px_1fr]">
              <span className="font-display text-[44px] leading-[44px] text-accent" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="title m-0 mb-1">{s.title}</h3>
                <p className="m-0 max-w-[56ch] text-ink-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="pt-wide py-10 md:py-16">
        <h2 className="display-lg m-0 mb-8 max-w-[16ch]">For small teams who sell their time</h2>
        <Photo
          id="services-niches"
          className="pt-niches"
          alt="Three arched niches in a plum wall, orange, pink and lilac, each holding a stack of folded paper in its own colour"
          sizes="94vw"
        />
        <dl className="m-0 mt-8 grid gap-8 md:grid-cols-3">
          {AUDIENCES.map(([name, body]) => (
            <div key={name}>
              <dt className="title">{name}</dt>
              <dd className="m-0 mt-1 max-w-[42ch] text-ink-muted">{body}</dd>
            </div>
          ))}
        </dl>
      </section>

      {articles.length > 0 && (
        <section className="pt-wide py-10 md:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display-lg m-0 max-w-[18ch]">Notes on running a small practice</h2>
            <ButtonLink href="/journal" variant="secondary">All articles</ButtonLink>
          </div>
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-3">
            {articles.map((a, i) => <ArticleCard key={a.slug} article={a} i={i} />)}
          </div>
        </section>
      )}
    </>
  );
}

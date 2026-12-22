"use client";

import { useRef, useState } from "react";
import { SHOWCASE } from "@/lib/showcase";
import { AssistantMark } from "./marks";
import { Metric, Stamp } from "./ui";

/** The firm's request list, working on sample data: choosing a row shows what the assistant wrote. */
export function RequestShowcase() {
  const [selected, setSelected] = useState(0);
  const panels = useRef<HTMLDivElement>(null);

  function choose(i: number) {
    setSelected(i);
    // On narrow screens the panel sits below the list, so bring it into view.
    if (window.matchMedia("(max-width: 1079px)").matches) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => panels.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" }));
    }
  }

  return (
    <div className="pt-show">
      <div className="pt-show__main">
        <div className="pt-show__metrics">
          <Metric label="New this week" value="7" tint="orange" />
          <Metric label="Median first reply" value="4h" tint="pale" i={1} />
          <Metric label="Collected this month" value="$3,050" tint="plum" i={2} />
        </div>
        <ul className="pt-ledger pt-show__list" aria-label="Requests">
          {SHOWCASE.map((r, i) => (
            <li key={r.ref} className="pt-show__row" data-selected={i === selected || undefined}>
              <div>
                <button type="button" className="pt-show__pick" aria-pressed={i === selected} aria-controls={`panel-${r.ref}`} onClick={() => choose(i)}>
                  {r.title}
                </button>
                <span className="pt-show__client">{r.company}</span>
              </div>
              <span className="pt-show__when">{r.received}</span>
              <span><Stamp status={r.status} /></span>
            </li>
          ))}
        </ul>
      </div>
      <div className="pt-pale pt-show__panels" ref={panels}>
        {SHOWCASE.map((r, i) => (
          <article key={r.ref} id={`panel-${r.ref}`} className="pt-show__panel" data-off={i !== selected || undefined}>
            <h3 className="display-md m-0">{r.title}</h3>
            <Stamp status={r.status} />
            <div>
              <span className="pt-margin__mark"><AssistantMark /> Read by the assistant</span>
              <p className="pt-margin__text mb-0">{r.summary}</p>
            </div>
            <dl>
              <dt className="text-ink-muted">Category</dt><dd>{r.category}</dd>
              <dt className="text-ink-muted">Urgency</dt><dd>{r.urgency}</dd>
              <dt className="text-ink-muted">Budget</dt><dd>{r.budget}</dd>
              <dt className="text-ink-muted">Client</dt><dd>{r.client}</dd>
            </dl>
            <div>
              <p className="pt-eyebrow">In their words</p>
              <p className="m-0 mt-1 text-[16px] leading-6">{r.message}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

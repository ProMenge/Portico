import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { STATUS_LABEL, type RequestStatus } from "@/lib/format";
import { AssistantMark } from "./marks";

type Variant = "primary" | "secondary" | "quiet" | "danger";

const cls = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

export function buttonClass(variant: Variant = "primary", size?: "sm") {
  return cls("pt-btn", `pt-btn--${variant}`, size === "sm" && "pt-btn--sm");
}

export function Button({
  variant = "primary",
  size,
  arrow,
  className,
  children,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: "sm"; arrow?: boolean }) {
  return (
    <button {...rest} className={cls(buttonClass(variant, size), className)}>
      {children}
      {arrow && <span className="pt-arrow" aria-hidden="true">→</span>}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size,
  arrow,
  className,
  children,
  ...rest
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "sm"; arrow?: boolean }) {
  return (
    <Link {...rest} className={cls(buttonClass(variant, size), className)}>
      {children}
      {arrow && <span className="pt-arrow" aria-hidden="true">→</span>}
    </Link>
  );
}

const STAMP_TONE: Record<RequestStatus, string> = {
  new: "new",
  in_review: "review",
  awaiting_payment: "review",
  paid: "done",
  done: "done",
  payment_failed: "failed",
};

export function Stamp({ status }: { status: RequestStatus }) {
  return <span className={`pt-stamp pt-stamp--${STAMP_TONE[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function DraftStamp({ published }: { published: boolean }) {
  return published ? (
    <span className="pt-stamp pt-stamp--done">Published</span>
  ) : (
    <span className="pt-stamp pt-stamp--draft">Draft</span>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  htmlFor: string;
}) {
  return (
    <div className={cls("pt-field", error && "pt-field--error")}>
      <label className="pt-field__label" htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <span className="pt-field__error" id={`${htmlFor}-error`} role="alert">{error}</span>
      ) : hint ? (
        <span className="pt-field__hint" id={`${htmlFor}-hint`}>{hint}</span>
      ) : null}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cls("pt-card", className)}>{children}</div>;
}

export function Banner({ tone, title, children }: { tone: "error" | "ok" | "info"; title?: string; children?: ReactNode }) {
  return (
    <div className={`pt-banner pt-banner--${tone}`} role={tone === "error" ? "alert" : "status"}>
      <p>
        {title && <strong>{title} </strong>}
        {children}
      </p>
    </div>
  );
}

export type Triage = {
  ai_state: "pending" | "done" | "skipped" | "failed" | "rate_limited";
  ai_summary: string | null;
  ai_category: string | null;
  ai_urgency: "low" | "normal" | "high" | null;
  ai_confidence: number | null;
};

const URGENCY = { low: "Low", normal: "Normal", high: "High" } as const;

export function Marginalia({ triage }: { triage: Triage }) {
  const pips = Math.round((triage.ai_confidence ?? 0) * 4);
  const waiting: Record<Exclude<Triage["ai_state"], "done">, string> = {
    pending: "Not summarised yet. Refresh in a moment.",
    skipped: "Not summarised: no AI key is configured.",
    failed: "The assistant could not summarise this one. Read the request below.",
    rate_limited: "Daily summary limit reached. Read the request below.",
  };
  return (
    <div className="pt-margin">
      <span className="pt-margin__mark"><AssistantMark /> Read by the assistant</span>
      {triage.ai_state === "done" && triage.ai_summary ? (
        <>
          <p className="pt-margin__text">{triage.ai_summary}</p>
          <dl className="pt-margin__facts">
            <div><dt>Category</dt><dd>{triage.ai_category}</dd></div>
            {triage.ai_urgency && <div><dt>Urgency</dt><dd>{URGENCY[triage.ai_urgency]}</dd></div>}
            <div>
              <dt>Confidence</dt>
              <dd>
                <span className="pt-confidence" role="img" aria-label={`${Math.round((triage.ai_confidence ?? 0) * 100)}%`}>
                  {[0, 1, 2, 3].map((i) => <i key={i} className={i < pips ? "on" : undefined} />)}
                </span>
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="pt-margin__text text-ink-muted">{waiting[triage.ai_state as keyof typeof waiting]}</p>
      )}
    </div>
  );
}

export function Metric({
  label,
  value,
  delta,
  tone,
  bars,
  i = 0,
}: {
  label: string;
  value: string;
  delta?: string;
  tone?: "up" | "down";
  bars?: number[];
  i?: number;
}) {
  const max = Math.max(1, ...(bars ?? [0]));
  return (
    <div className="pt-card pt-metric pt-rise" style={{ "--i": i } as React.CSSProperties}>
      <p className="pt-eyebrow">{label}</p>
      <span className="pt-metric__value">{value}</span>
      {delta && <span className={cls("pt-metric__delta", tone && `pt-metric__delta--${tone}`)}>{delta}</span>}
      {bars && (
        <div className="pt-bars" aria-hidden="true">
          {bars.map((b, idx) => <span key={idx} style={{ height: `${Math.max(8, (b / max) * 100)}%` }} />)}
        </div>
      )}
    </div>
  );
}

export function Colonnade({ heights = [62, 100, 80], tones = ["", "ochre", "stone"] }: { heights?: number[]; tones?: string[] }) {
  return (
    <div className="pt-colonnade h-full" aria-hidden="true">
      {heights.map((h, i) => (
        <div
          key={i}
          className={cls("pt-arch pt-rise", tones[i] && `pt-arch--${tones[i]}`)}
          style={{ aspectRatio: "auto", height: `${h}%`, "--i": i + 2 } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-4 py-16 text-center">
      <div className="pt-arch pt-arch--outline w-16" style={{ aspectRatio: "3 / 4" }} aria-hidden="true" />
      <p className="title m-0">{title}</p>
      {children && <div className="max-w-sm text-ink-muted">{children}</div>}
    </div>
  );
}

import Link from "next/link";
import { fmtDateTime, type RequestStatus } from "@/lib/format";
import { Stamp } from "./ui";

export type LedgerRow = {
  id: string;
  ref: string;
  title: string;
  client: string;
  created_at: string;
  status: RequestStatus;
};

export function Ledger({ rows, hrefBase, selectedId }: { rows: LedgerRow[]; hrefBase: string; selectedId?: string }) {
  return (
    <div className="pt-ledger-wrap">
      <div className="pt-ledger" role="table" aria-label="Requests">
        <div className="pt-ledger__head" role="row">
          <span role="columnheader">Ref</span>
          <span role="columnheader">Request · client</span>
          <span role="columnheader">Received</span>
          <span role="columnheader">Status</span>
        </div>
        {rows.map((r, i) => (
          <Link
            key={r.id}
            href={`${hrefBase}/${r.id}`}
            role="row"
            className="pt-ledger__row pt-rise"
            style={{ "--i": Math.min(i, 8), background: r.id === selectedId ? "var(--stone)" : undefined } as React.CSSProperties}
          >
            <span className="pt-ledger__id" role="cell">{r.ref}</span>
            <span className="pt-ledger__title" role="cell">{r.title}</span>
            <span className="pt-ledger__meta" role="cell">{r.client}</span>
            <span className="pt-ledger__meta pt-mono" role="cell">{fmtDateTime(r.created_at)}</span>
            <span className="pt-ledger__status" role="cell"><Stamp status={r.status} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** First sentence of the AI summary, else the start of the client's message. */
export function requestTitle(r: { ai_title: string | null; message: string }) {
  if (r.ai_title) return r.ai_title;
  const src = r.message;
  const first = src.split(/(?<=[.;!?])\s/)[0] ?? src;
  return first.length > 90 ? `${first.slice(0, 87).trimEnd()}…` : first.replace(/[.;]$/, "");
}

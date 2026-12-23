"use client";
import { useActionState } from "react";
import { Turnstile } from "@/components/turnstile";
import { Banner, Button, Field } from "@/components/ui";
import { submitRequest, type IntakeState } from "./actions";

const SERVICES = [
  ["legal", "Legal"],
  ["creative", "Creative"],
  ["advisory", "Advisory"],
  ["other", "Something else"],
] as const;

const BUDGETS = ["Under $300", "$300 – $800", "$800 – $1,500", "$1,500 – $3,000", "$3,000 – $6,000", "Over $6,000", "Not sure yet"];

export function RequestForm({ siteKey, nonce, defaultService, defaultEmail }: {
  siteKey: string;
  nonce?: string;
  defaultService?: string;
  defaultEmail?: string;
}) {
  const [state, action, pending] = useActionState<IntakeState, FormData>(submitRequest, {});
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const aria = (name: keyof NonNullable<IntakeState["errors"]>) =>
    e[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  return (
    <form action={action} className="grid gap-6" noValidate>
      {e.form && <Banner tone="error">{e.form}</Banner>}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Your name" htmlFor="name" error={e.name}>
          <input className="pt-input" id="name" name="name" autoComplete="name" required defaultValue={v.name} {...aria("name")} />
        </Field>
        <Field label="Email" htmlFor="email" error={e.email} hint="We reply here. Never shared.">
          <input className="pt-input" id="email" name="email" type="email" autoComplete="email" required
            defaultValue={v.email ?? defaultEmail} {...aria("email")} />
        </Field>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Company" htmlFor="company" hint="Optional.">
          <input className="pt-input" id="company" name="company" autoComplete="organization" defaultValue={v.company} />
        </Field>
        <Field label="Rough budget" htmlFor="budget" hint="Helps us suggest the right scope.">
          <select className="pt-input pt-select" id="budget" name="budget" defaultValue={v.budget ?? ""}>
            <option value="">Prefer not to say</option>
            {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </Field>
      </div>

      <fieldset className="m-0 grid gap-2 border-0 p-0">
        <legend className="pt-field__label mb-2">What kind of work?</legend>
        <div className="pt-choice">
          {SERVICES.map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="service" value={value} defaultChecked={(v.service ?? defaultService ?? "legal") === value} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {e.service && <span className="pt-field__error">{e.service}</span>}
      </fieldset>

      <Field label="What do you need?" htmlFor="message" error={e.message} hint="Plain words are fine. Mention any deadline.">
        <textarea className="pt-input" id="message" name="message" rows={5} required minLength={20} maxLength={4000}
          defaultValue={v.message} {...aria("message")} />
      </Field>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <Turnstile siteKey={siteKey} nonce={nonce} resetKey={state.attempt} />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending} aria-disabled={pending}>
          {pending ? "Sending…" : "Send request"}
        </Button>
        <p className="m-0 body-sm flex-1 basis-60 text-ink-muted">
          Concept project: requests go to a demo database, and nobody will reply.
        </p>
      </div>
    </form>
  );
}

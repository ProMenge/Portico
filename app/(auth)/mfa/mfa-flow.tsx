"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { OtpInput } from "@/components/otp-input";
import { Banner, Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/browser";

type Enrolment = { factorId: string; qr: string; secret: string };

export function MfaFlow({ next, required }: { next: string; required: boolean }) {
  const supabase = createClient();
  const router = useRouter();
  const [mode, setMode] = useState<"loading" | "verify" | "enrol">("loading");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrol, setEnrol] = useState<Enrolment | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) return setError("Your session has ended. Sign in again.");
      const verified = data.totp.find((f) => f.status === "verified");
      if (verified) {
        setFactorId(verified.id);
        setMode("verify");
        return;
      }
      // Clear half-finished enrolments, then start a fresh one.
      for (const f of data.all.filter((f) => f.status === "unverified")) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const res = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}` });
      if (res.error || !res.data) return setError("We couldn't start the set-up. Refresh to try again.");
      setFactorId(res.data.id);
      setEnrol({ factorId: res.data.id, qr: res.data.totp.qr_code, secret: res.data.totp.secret });
      setMode("enrol");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (value = code) => {
    if (!factorId || value.length !== 6) return;
    setError(null);
    start(async () => {
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: value });
      if (error) {
        setCode("");
        setError("That code didn't match. Codes change every 30 seconds; try the current one.");
        return;
      }
      router.replace(next);
      router.refresh();
    });
  };

  if (mode === "loading") {
    return error ? <Banner tone="error">{error}</Banner> : <p className="pt-mono text-ink-muted">Checking your account…</p>;
  }

  return (
    <form className="grid gap-6" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      {mode === "enrol" ? (
        <>
          <div>
            <p className="pt-eyebrow">{required ? "Required for staff" : "Recommended"}</p>
            <h1 className="display-lg mt-3 mb-2">Turn on two-step verification</h1>
            <p className="m-0 text-ink-muted">
              Scan this code with an authenticator app (1Password, Google Authenticator, Authy…), then enter the
              6-digit code it shows.
            </p>
          </div>
          {enrol && (
            <div className="pt-card grid justify-items-center gap-4">
              {/* Supabase returns the QR as an SVG data URI. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={enrol.qr} alt="QR code for your authenticator app" width={180} height={180} className="rounded-sm bg-white p-2" />
              <details className="w-full text-center">
                <summary className="cursor-pointer text-[14px] text-ink-muted">Can&rsquo;t scan? Enter the key by hand</summary>
                <code className="pt-mono mt-2 block break-all rounded-xs bg-stone p-2">{enrol.secret}</code>
              </details>
            </div>
          )}
        </>
      ) : (
        <div>
          <p className="pt-eyebrow">Two-step verification</p>
          <h1 className="display-lg mt-3 mb-2">Enter your code</h1>
          <p className="m-0 text-ink-muted">Open your authenticator app and type the 6-digit code for Portico.</p>
        </div>
      )}

      {error && <Banner tone="error">{error}</Banner>}
      <OtpInput value={code} onChange={setCode} onComplete={submit} disabled={pending} />
      <Button type="submit" arrow disabled={pending || code.length !== 6}>{pending ? "Checking…" : "Verify"}</Button>
      {mode === "enrol" && !required && (
        <button type="button" className="pt-btn pt-btn--quiet justify-self-start" onClick={() => router.replace(next)}>
          Not now
        </button>
      )}
    </form>
  );
}

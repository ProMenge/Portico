import type { Metadata } from "next";
import { safeNext } from "@/lib/safe-next";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <>
      <p className="pt-eyebrow">Client area</p>
      <h1 className="display-lg mt-3 mb-2">Sign in</h1>
      <p className="m-0 mb-8 text-ink-muted">Follow your requests, pay invoices and manage two-step verification.</p>
      {error === "link" && (
        <p className="mb-6 text-brick">That link has expired or was already used. Sign in, or sign up again for a new one.</p>
      )}
      <AuthForm mode="login" next={safeNext(next)} />
      <div className="mt-10 border-t border-line pt-6 text-[14px] leading-[22px] text-ink-muted">
        <strong className="text-ink">Demo:</strong> this is a concept project. If the owner shared demo credentials
        with you, use them here; otherwise create an account with any email you can open.
      </div>
    </>
  );
}

"use client";
import Link from "next/link";
import { useActionState } from "react";
import { Banner, Button, Field } from "@/components/ui";
import { signIn, signUp, type AuthState } from "./actions";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? signIn : signUp, {});
  if (state.ok) return <Banner tone="ok" title="Check your inbox.">{state.ok}</Banner>;
  return (
    <form action={action} className="grid gap-5">
      {state.error && <Banner tone="error">{state.error}</Banner>}
      <input type="hidden" name="next" value={next ?? "/portal"} />
      {mode === "signup" && (
        <Field label="Your name" htmlFor="fullName">
          <input className="pt-input" id="fullName" name="fullName" autoComplete="name" required />
        </Field>
      )}
      <Field label="Email" htmlFor="email" hint={mode === "signup" ? "Use the address you sent requests from." : undefined}>
        <input className="pt-input" id="email" name="email" type="email" autoComplete="email" required defaultValue={state.email} />
      </Field>
      <Field label="Password" htmlFor="password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
        <input className="pt-input" id="password" name="password" type="password" required minLength={8}
          autoComplete={mode === "login" ? "current-password" : "new-password"} />
      </Field>
      <Button type="submit" arrow disabled={pending}>
        {pending ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}
      </Button>
      <p className="m-0 text-[15px] text-ink-muted">
        {mode === "login" ? (
          <>New here? <Link className="text-verdigris" href="/signup">Create a client account</Link></>
        ) : (
          <>Already have an account? <Link className="text-verdigris" href="/login">Sign in</Link></>
        )}
      </p>
    </form>
  );
}

"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { publicEnv } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; ok?: string; email?: string };

const Credentials = z.object({
  email: z.email("Enter your email address."),
  password: z.string().min(8, "Passwords are at least 8 characters."),
});

export async function signIn(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = Credentials.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      error: error.code === "email_not_confirmed"
        ? "Confirm your email first: we sent you a link when you signed up."
        : "That email and password don't match.",
      email,
    };
  }

  const next = safeNext(formData.get("next"));
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    redirect(`/mfa?next=${encodeURIComponent(next)}`);
  }
  redirect(next);
}

const SignUp = Credentials.extend({
  fullName: z.string().trim().min(2, "Tell us your name.").max(120),
});

export async function signUp(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "");
  const parsed = SignUp.safeParse({ email, password: formData.get("password"), fullName: formData.get("fullName") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${publicEnv.siteUrl()}/auth/callback?next=/portal`,
    },
  });
  if (error) {
    return { error: error.code === "weak_password" ? "Choose a longer, less common password." : "We couldn't create the account. Try again in a minute.", email };
  }
  // Same message whether or not the address already has an account (no account enumeration).
  return { ok: `If ${parsed.data.email} can be used, a confirmation link is on its way. Open it on this device to finish.` };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

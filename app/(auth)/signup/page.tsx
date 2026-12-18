import type { Metadata } from "next";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <>
      <p className="pt-eyebrow">Client area</p>
      <h1 className="display-lg mt-3 mb-2">Create an account</h1>
      <p className="m-0 mb-8 text-ink-muted">
        Requests you sent from the same email appear in your account once you confirm the address.
      </p>
      <AuthForm mode="signup" />
    </>
  );
}

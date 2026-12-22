import type { Metadata } from "next";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignupPage() {
  return (
    <>
      <h1 className="display-lg mt-0 mb-3">Create an account</h1>
      <p className="m-0 mb-8 text-ink-muted">
        Requests you sent from the same email appear in your account once you confirm the address.
      </p>
      <AuthForm mode="signup" />
    </>
  );
}

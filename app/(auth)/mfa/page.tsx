import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { safeNext } from "@/lib/safe-next";
import { signOut } from "../actions";
import { MfaFlow } from "./mfa-flow";

export const metadata: Metadata = { title: "Two-step verification" };

export default async function MfaPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const viewer = await getViewer();
  const next = safeNext((await searchParams).next);
  if (!viewer) redirect(`/login?next=${encodeURIComponent(next)}`);
  // Staff must enrol; for clients it is optional (offered from the portal).
  const required = next.startsWith("/admin");
  return (
    <>
      <MfaFlow next={next} required={required} />
      <form action={signOut} className="mt-10 border-t border-line pt-6">
        <button className="pt-btn pt-btn--quiet pt-btn--sm -ml-2">Sign out</button>
      </form>
    </>
  );
}

import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Viewer = {
  id: string;
  email: string;
  role: "client" | "admin";
  fullName: string | null;
  aal: "aal1" | "aal2";
  hasMfa: boolean;
};

/** The signed-in user with their profile and assurance level, or null. */
export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (!claims?.sub) return null;

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const hasMfa = aal?.nextLevel === "aal2";
  const current = (aal?.currentLevel ?? "aal1") as "aal1" | "aal2";

  // With MFA enrolled but not passed, RLS hides the profile; fall back to claims.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", claims.sub)
    .maybeSingle();

  return {
    id: claims.sub,
    email: String(claims.email ?? ""),
    role: profile?.role === "admin" ? "admin" : "client",
    fullName: profile?.full_name ?? null,
    aal: current,
    hasMfa,
  };
}

/** Any signed-in client. Sends enrolled users through the code step first. */
export async function requireClient(next = "/portal") {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (viewer.hasMfa && viewer.aal !== "aal2") redirect(`/mfa?next=${encodeURIComponent(next)}`);
  return viewer;
}

/**
 * Admins must have enrolled TOTP and passed it in this session. The database
 * enforces the same rule through is_admin(); this only routes people politely.
 */
export async function requireAdmin(next = "/admin") {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(next)}`);
  // The role is readable unless the user enrolled 2FA and hasn't passed it yet.
  const roleKnown = !viewer.hasMfa || viewer.aal === "aal2";
  if (roleKnown && viewer.role !== "admin") redirect("/portal");
  if (viewer.aal !== "aal2") redirect(`/mfa?next=${encodeURIComponent(next)}`);
  // Profile is only readable at aal2 for enrolled users, so check role after the gate.
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/portal");
  return { ...viewer, role: "admin" as const };
}

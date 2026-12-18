import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { Banner, ButtonLink, Card } from "@/components/ui";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Security" };

async function removeFactor(formData: FormData) {
  "use server";
  const supabase = await createClient();
  // Supabase only allows this at aal2, so a stolen password alone can't turn 2FA off.
  await supabase.auth.mfa.unenroll({ factorId: String(formData.get("factorId")) });
  await supabase.auth.refreshSession();
  revalidatePath("/portal/security");
}

export default async function SecurityPage() {
  const supabase = await createClient();
  const viewer = await getViewer();
  const { data } = await supabase.auth.mfa.listFactors();
  const factors = data?.totp.filter((f) => f.status === "verified") ?? [];
  const isAdmin = viewer?.role === "admin";

  return (
    <div className="grid max-w-2xl gap-8">
      <div>
        <p className="pt-eyebrow">Account</p>
        <h1 className="display-lg mt-2 mb-2">Security</h1>
        <p className="m-0 text-ink-muted">Signed in as <span className="pt-mono">{viewer?.email}</span></p>
      </div>
      <Card className="grid gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="title m-0">Two-step verification</h2>
            <p className="m-0 mt-1 text-[15px] leading-6 text-ink-muted">
              A 6-digit code from an authenticator app, asked for each time you sign in.
            </p>
          </div>
          {factors.length ? <span className="pt-stamp pt-stamp--done">On</span> : <span className="pt-stamp pt-stamp--draft">Off</span>}
        </div>
        {factors.length ? (
          <ul className="m-0 grid list-none gap-2 border-t border-line p-0 pt-4">
            {factors.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-4">
                <span className="text-[15px]">{f.friendly_name ?? "Authenticator app"}</span>
                {isAdmin ? (
                  <span className="text-[14px] text-ink-muted">Required for admins</span>
                ) : (
                  <form action={removeFactor}>
                    <input type="hidden" name="factorId" value={f.id} />
                    <button className="pt-btn pt-btn--danger pt-btn--sm">Remove</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <ButtonLink href="/mfa?next=/portal/security" className="justify-self-start" arrow>Turn on</ButtonLink>
        )}
      </Card>
      <Banner tone="info">
        Your requests are protected in the database itself: each account can only read its own rows, and once two-step
        verification is on, not even your own data is readable without the code.
      </Banner>
    </div>
  );
}

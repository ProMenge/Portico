"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { serverEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requestTriage } from "@/lib/triage";
import { verifyTurnstile } from "@/lib/turnstile";

const BUDGETS = ["Under $300", "$300 – $800", "$800 – $1,500", "$1,500 – $3,000", "$3,000 – $6,000", "Over $6,000", "Not sure yet"] as const;

const Intake = z.object({
  name: z.string().trim().min(2, "Tell us your name.").max(120),
  email: z.email("Enter an email address we can reply to.").max(254),
  company: z.string().trim().max(120).optional().transform((v) => v || null),
  service: z.enum(["legal", "creative", "advisory", "other"], { message: "Choose the closest area." }),
  budget: z.enum(BUDGETS).optional(),
  message: z.string().trim().min(20, "A sentence or two, please (20 characters or more).").max(4000, "Keep it under 4,000 characters."),
  website: z.string().max(0).optional(), // honeypot
});

export type IntakeState = {
  errors?: Partial<Record<keyof z.infer<typeof Intake> | "form", string>>;
  values?: Record<string, string>;
  attempt?: number;
};

const MAX_PER_DAY = 5;

export async function submitRequest(prev: IntakeState, formData: FormData): Promise<IntakeState> {
  const raw = Object.fromEntries(
    ["name", "email", "company", "service", "budget", "message", "website"].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const attempt = (prev.attempt ?? 0) + 1;
  const fail = (errors: IntakeState["errors"]): IntakeState => ({ errors, values: raw, attempt });

  const parsed = Intake.safeParse({ ...raw, budget: raw.budget || undefined, website: raw.website || undefined });
  if (!parsed.success) {
    const errors: IntakeState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<IntakeState["errors"]>;
      if (key === "website") return fail({ form: "Something went wrong. Please try again." });
      errors[key] ??= issue.message;
    }
    return fail(errors);
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  const ok = await verifyTurnstile(String(formData.get("cf-turnstile-response") ?? ""), ip);
  if (!ok) return fail({ form: "We couldn't confirm you're not a bot. Please wait for the check to finish and try again." });

  const db = createAdminClient();
  const ipHash = ip ? createHash("sha256").update(`${serverEnv.triageSecret()}:${ip}`).digest("hex") : null;
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();

  const [byEmail, byIp] = await Promise.all([
    db.from("requests").select("id", { count: "exact", head: true }).eq("email", parsed.data.email.toLowerCase()).gte("created_at", since),
    ipHash
      ? db.from("requests").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since)
      : Promise.resolve({ count: 0 }),
  ]);
  if ((byEmail.count ?? 0) >= MAX_PER_DAY || (byIp.count ?? 0) >= MAX_PER_DAY) {
    return fail({ form: "You've sent several requests today. We'll reply to those first; please try again tomorrow." });
  }

  // Attach to the signed-in account when there is one.
  const session = await createClient();
  const { data: claims } = await session.auth.getClaims();
  const userId = claims?.claims?.sub ?? null;

  const { data: row, error } = await db
    .from("requests")
    .insert({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      company: parsed.data.company,
      service: parsed.data.service,
      budget: parsed.data.budget ?? null,
      message: parsed.data.message,
      ip_hash: ipHash,
      user_id: userId,
    })
    .select("id, ref")
    .single();

  if (error || !row) {
    console.error("intake insert failed", error);
    return fail({ form: "We couldn't save your request just now. Please try again in a minute." });
  }

  // Summarise after the response is sent; the visitor doesn't wait for the AI.
  after(() => requestTriage(row.id));

  redirect(`/request/thanks?ref=${encodeURIComponent(row.ref)}`);
}

import { timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Daily ping so a Supabase Free project never counts as inactive (it pauses
 * after a week without activity). Called by Vercel Cron (vercel.json) and,
 * as a backup, by .github/workflows/keepalive.yml.
 */
export async function GET(request: Request) {
  const expected = `Bearer ${serverEnv.cronSecret()}`;
  const got = request.headers.get("authorization") ?? "";
  if (got.length !== expected.length || !timingSafeEqual(Buffer.from(got), Buffer.from(expected))) {
    return new Response("unauthorized", { status: 401 });
  }

  const source = request.headers.get("user-agent")?.includes("vercel-cron") ? "vercel-cron" : "external";
  const db = createAdminClient();
  const { data, error } = await db.rpc("beat", { p_source: source });
  if (error) return Response.json({ ok: false }, { status: 500 });
  return Response.json({ ok: true, beat_at: data });
}

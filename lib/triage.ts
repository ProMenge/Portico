import "server-only";
import { publicEnv, serverEnv } from "@/lib/env";

/** Ask the triage Edge Function to summarise a request. Never throws. */
export async function requestTriage(requestId: string) {
  try {
    await fetch(`${publicEnv.supabaseUrl()}/functions/v1/triage-request`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-triage-secret": serverEnv.triageSecret() },
      body: JSON.stringify({ requestId }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (err) {
    console.error("triage call failed", err);
  }
}

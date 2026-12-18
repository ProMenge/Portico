import "server-only";
import Stripe from "stripe";
import { serverEnv } from "@/lib/env";

let client: Stripe | null = null;

export function stripe() {
  if (!client) {
    const key = serverEnv.stripeSecretKey();
    if (!key.startsWith("sk_test_") && !key.startsWith("rk_test_")) {
      throw new Error("Portico is a concept project: use a Stripe TEST key (sk_test_…).");
    }
    client = new Stripe(key, { appInfo: { name: "portico-concept" } });
  }
  return client;
}

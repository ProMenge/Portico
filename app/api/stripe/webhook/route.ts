import type Stripe from "stripe";
import { serverEnv } from "@/lib/env";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Stripe → Portico. Verifies the signature against the raw body, records the
 * event id for idempotency, then moves the request's status.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await request.text(), signature, serverEnv.stripeWebhookSecret());
  } catch {
    return new Response("invalid signature", { status: 400 });
  }

  const db = createAdminClient();

  // Stripe retries; handle each event once.
  const { error: dup } = await db.from("stripe_events").insert({ id: event.id, type: event.type });
  if (dup) {
    if (dup.code === "23505") return Response.json({ received: true, duplicate: true });
    return new Response("storage error", { status: 500 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const s = event.data.object;
        const requestId = s.metadata?.request_id;
        if (requestId && s.payment_status === "paid") {
          await db
            .from("requests")
            .update({ status: "paid", paid_at: new Date().toISOString(), stripe_session_id: s.id })
            .eq("id", requestId)
            .in("status", ["awaiting_payment", "payment_failed", "new", "in_review"]);
        }
        break;
      }
      case "checkout.session.async_payment_failed":
      case "checkout.session.expired": {
        const s = event.data.object;
        const requestId = s.metadata?.request_id;
        // Only the latest checkout for a request can mark it failed.
        if (requestId) {
          await db
            .from("requests")
            .update({ status: "payment_failed" })
            .eq("id", requestId)
            .eq("stripe_session_id", s.id)
            .eq("status", "awaiting_payment");
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    // Let Stripe retry: forget the event so the retry is processed.
    await db.from("stripe_events").delete().eq("id", event.id);
    console.error("webhook handling failed", err);
    return new Response("handler error", { status: 500 });
  }

  return Response.json({ received: true });
}

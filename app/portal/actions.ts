"use server";
import { redirect } from "next/navigation";
import { publicEnv } from "@/lib/env";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** Opens a Stripe Checkout session (test mode) for one of the caller's own requests. */
export async function startCheckout(formData: FormData) {
  const id = String(formData.get("requestId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/portal");

  // Read through RLS: this only succeeds for the owner (at aal2 if they enrolled 2FA).
  const supabase = await createClient();
  const { data: req } = await supabase
    .from("requests")
    .select("id, ref, ai_title, email, price_cents, currency, status")
    .eq("id", id)
    .maybeSingle();

  if (!req || !req.price_cents || !["awaiting_payment", "payment_failed"].includes(req.status)) {
    redirect(`/portal/requests/${id}?error=not_payable`);
  }

  const site = publicEnv.siteUrl();
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: req.email,
    client_reference_id: req.id,
    metadata: { request_id: req.id, ref: req.ref },
    payment_intent_data: { metadata: { request_id: req.id, ref: req.ref } },
    line_items: [{
      quantity: 1,
      price_data: {
        currency: req.currency,
        unit_amount: req.price_cents,
        product_data: { name: `${req.ref} · ${req.ai_title ?? "Fixed-fee engagement"}`, description: "Portico concept project — test payment" },
      },
    }],
    success_url: `${site}/portal/requests/${req.id}?paid=1`,
    cancel_url: `${site}/portal/requests/${req.id}?canceled=1`,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60, // 1 hour
  });

  // Only the server writes Stripe fields.
  await createAdminClient().from("requests").update({ stripe_session_id: session.id }).eq("id", req.id);

  redirect(session.url!);
}

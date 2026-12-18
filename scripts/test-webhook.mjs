// Sends signed Stripe test events to a running local app (npm run build && npm start) and checks the status changes.
// Needs STRIPE_WEBHOOK_SECRET=whsec_localtestsecret in .env.local and a local Supabase with the seed.
import Stripe from "stripe";
import { execSync } from "node:child_process";
const DB = "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
const sql = (q) => execSync(`psql ${DB} -Atc "${q}"`).toString().trim();
const stripe = new Stripe("sk_test_dummy");
const secret = "whsec_localtestsecret";
const id = sql("select id from requests where ref='REQ-0106'"); // awaiting_payment
sql(`update requests set stripe_session_id='cs_test_A' where id='${id}'`);

async function send(type, session, sig = secret, eventId = "evt_" + Math.random().toString(36).slice(2)) {
  const payload = JSON.stringify({ id: eventId, object: "event", type, data: { object: session } });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret: sig });
  const res = await fetch("http://localhost:3000/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": header, "content-type": "application/json" } });
  return `${res.status} ${await res.text()}`;
}
const s = (extra) => ({ id: "cs_test_A", object: "checkout.session", metadata: { request_id: id }, payment_status: "unpaid", ...extra });

console.log("bad signature      ", await send("checkout.session.completed", s({ payment_status: "paid" }), "whsec_wrong"));
console.log("old session expired", await send("checkout.session.expired", s({ id: "cs_test_OLD" })), "→", sql(`select status from requests where id='${id}'`));
console.log("current expired    ", await send("checkout.session.expired", s()), "→", sql(`select status from requests where id='${id}'`));
console.log("completed + paid   ", await send("checkout.session.completed", s({ payment_status: "paid" }), secret, "evt_fixed"), "→", sql(`select status, paid_at is not null from requests where id='${id}'`));
console.log("replay same event  ", await send("checkout.session.completed", s({ payment_status: "paid" }), secret, "evt_fixed"));
console.log("late expiry ignored", await send("checkout.session.expired", s()), "→", sql(`select status from requests where id='${id}'`));
const noSig = await fetch("http://localhost:3000/api/stripe/webhook", { method: "POST", body: "{}" });
console.log("no signature       ", noSig.status);

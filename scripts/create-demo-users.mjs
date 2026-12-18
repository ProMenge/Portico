// Creates (or updates) the demo admin and demo client in your Supabase project.
// Usage: fill DEMO_* and Supabase vars in .env.local, then `npm run demo-users`.
// The admin still has to enrol an authenticator app on first sign-in.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

const users = [
  { email: process.env.DEMO_ADMIN_EMAIL, password: process.env.DEMO_ADMIN_PASSWORD, name: "Ada Reyes", role: "admin" },
  { email: process.env.DEMO_CLIENT_EMAIL, password: process.env.DEMO_CLIENT_PASSWORD, name: "Marina Okafor", role: "client" },
];

async function findUser(email) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const hit = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (hit || data.users.length < 200) return hit ?? null;
  }
  return null;
}

for (const u of users) {
  if (!u.email || !u.password || u.password.startsWith("change-me")) {
    console.warn(`Skipping ${u.role}: set its email and a real password in .env.local`);
    continue;
  }
  let user = await findUser(u.email);
  if (user) {
    const { error } = await db.auth.admin.updateUserById(user.id, { password: u.password, email_confirm: true });
    if (error) throw error;
  } else {
    const { data, error } = await db.auth.admin.createUser({
      email: u.email,
      password: u.password,
      email_confirm: true, // also links earlier requests from this address
      user_metadata: { full_name: u.name },
    });
    if (error) throw error;
    user = data.user;
  }
  const { error } = await db.from("profiles").update({ role: u.role, full_name: u.name }).eq("id", user.id);
  if (error) throw error;
  console.log(`✓ ${u.role.padEnd(6)} ${u.email}`);
}

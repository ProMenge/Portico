"use server";
import { cookies } from "next/headers";

/** Cycles the colour theme: follow system → day → night → follow system. */
export async function cycleTheme() {
  const jar = await cookies();
  const current = jar.get("theme")?.value;
  const next = current === "day" ? "night" : current === "night" ? "system" : "day";
  if (next === "system") jar.delete("theme");
  else jar.set("theme", next, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
}

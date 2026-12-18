/** Only allow same-site relative paths as post-login destinations. */
export function safeNext(next: unknown, fallback = "/portal") {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : fallback;
}

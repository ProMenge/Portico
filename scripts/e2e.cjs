// End-to-end smoke test against a local build seeded with supabase/seed.sql
// and `npm run demo-users`. Run: node scripts/e2e.cjs [screenshot-dir]
// Needs Playwright (npx playwright install chromium) and psql on PATH.
const { chromium } = require("playwright");
const crypto = require("crypto");
const fs = require("fs");
const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = process.argv[2] || "e2e-shots";
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const ok = (name, cond, extra = "") => { results.push([cond ? "ok  " : "FAIL", name, extra]); };

function totp(secret) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = ""; for (const c of secret.replace(/=+$/, "").toUpperCase()) bits += alphabet.indexOf(c).toString(2).padStart(5, "0");
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8); counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = crypto.createHmac("sha1", key).update(counter).digest();
  const o = h[h.length - 1] & 0xf;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1e6)).padStart(6, "0");
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const watch = (page) => {
    page.on("console", (m) => { if (m.type() === "error" && !/challenges\.cloudflare|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
  };

  // ── Public pages, mobile and desktop ─────────────────────────────
  for (const [label, vp] of [["mobile", { width: 390, height: 844 }], ["desktop", { width: 1366, height: 900 }]]) {
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage(); watch(page);
    for (const path of ["/", "/services", "/journal", "/journal/intake-form-most-important-page", "/request", "/login"]) {
      const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      ok(`${label} ${path} 200`, res.status() === 200, res.status());
      ok(`${label} ${path} concept banner`, await page.locator(".pt-concept").isVisible());
      const name = path === "/" ? "home" : path.replaceAll("/", "_").slice(1);
      await page.screenshot({ path: `${OUT}/${label}-${name}.png`, fullPage: true });
    }
    await ctx.close();
  }

  // ── Security headers ─────────────────────────────────────────────
  const r = await fetch(BASE + "/");
  const csp = r.headers.get("content-security-policy") || "";
  ok("CSP has per-request nonce", /script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/.test(csp));
  ok("CSP frame-ancestors none", csp.includes("frame-ancestors 'none'"));
  ok("HSTS", !!r.headers.get("strict-transport-security"));
  ok("X-Frame-Options DENY", r.headers.get("x-frame-options") === "DENY");
  ok("nosniff", r.headers.get("x-content-type-options") === "nosniff");
  ok("no x-powered-by", !r.headers.get("x-powered-by"));
  const r2 = await fetch(BASE + "/");
  ok("nonce changes per request", (r2.headers.get("content-security-policy") || "") !== csp);

  // ── Protected routes redirect ────────────────────────────────────
  const red = await fetch(BASE + "/admin", { redirect: "manual" });
  ok("anon /admin → /login", red.status === 307 && (red.headers.get("location") || "").includes("/login?next=%2Fadmin"));

  // ── Intake validation (Turnstile can't load in this sandbox) ─────
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/request", { waitUntil: "networkidle" });
    await page.fill("#name", "A");
    await page.fill("#email", "not-an-email");
    await page.fill("#message", "too short");
    await page.click("button[type=submit]");
    await page.waitForSelector(".pt-field__error");
    const errs = await page.locator(".pt-field__error").allTextContents();
    ok("intake shows field errors", errs.length >= 3, errs.join(" | "));
    await page.screenshot({ path: `${OUT}/mobile-request-errors.png`, fullPage: true });
    await page.fill("#name", "Test Person");
    await page.fill("#email", "test@example.com");
    await page.fill("#message", "We need a contract reviewed before the end of the month, please.");
    await page.click("button[type=submit]");
    await page.waitForSelector(".pt-banner--error");
    ok("intake rejects missing Turnstile token", (await page.locator(".pt-banner--error").textContent()).includes("not a bot"));
    await ctx.close();
  }

  // ── Client: login, sees own requests only ────────────────────────
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(); watch(page);
    await page.goto(BASE + "/login?next=/portal");
    await page.fill("#email", "marina@example.com");
    await page.fill("#password", "ClientDemo!2026");
    await page.click("button[type=submit]");
    await page.waitForURL("**/portal");
    await page.waitForTimeout(600);
    const refs = await page.locator(".pt-ledger__id").allTextContents();
    ok("client sees exactly her 2 requests", refs.length === 2, refs.join(","));
    await page.screenshot({ path: `${OUT}/mobile-portal.png`, fullPage: true });
    await page.locator(".pt-ledger__row").first().click();
    await page.waitForURL("**/portal/requests/**");
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/mobile-portal-request.png`, fullPage: true });
    // Try to open someone else's request by id
    const other = require("child_process").execSync(`psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -Atc "select id from requests where ref='REQ-0102'"`).toString().trim();
    const res = await page.goto(`${BASE}/portal/requests/${other}`);
    ok("client gets 404 for another client's request", res.status() === 404, res.status());
    await page.goto(`${BASE}/admin`);
    ok("client sent back to /portal from /admin", page.url().endsWith("/portal"), page.url());
    await ctx.close();
  }

  // ── Admin: enrol TOTP, dashboard, price, publish ─────────────────
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await ctx.newPage(); watch(page);
    await page.goto(BASE + "/login?next=/admin");
    await page.fill("#email", "admin@portico.example.com");
    await page.fill("#password", "AdminDemo!2026");
    await page.click("button[type=submit]");
    await page.waitForURL("**/mfa**");
    await page.waitForSelector("details code", { state: "attached" });
    await page.screenshot({ path: `${OUT}/desktop-mfa-enrol.png`, fullPage: true });
    await page.click("details summary");
    const secret = (await page.locator("details code").textContent()).trim();
    const otp = page.locator(".pt-otp input").first();
    await otp.click();
    await page.keyboard.insertText(totp(secret)); // multi-digit fills all boxes
    await page.waitForURL("**/admin", { timeout: 15000 });
    await page.waitForTimeout(800);
    ok("admin reaches dashboard after TOTP", page.url().endsWith("/admin"));
    const metric = await page.locator(".pt-metric__value").first().textContent();
    ok("metrics render", /\d/.test(metric), metric);
    await page.screenshot({ path: `${OUT}/desktop-admin.png`, fullPage: true });
    await page.goto(BASE + "/admin?f=all");
    const count = await page.locator(".pt-ledger__row").count();
    ok("admin sees all 10 requests", count === 10, count);

    await page.locator(".pt-ledger__row", { hasText: "Exploring a franchise model" }).click();
    await page.waitForURL("**/admin/requests/**");
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/desktop-admin-request.png`, fullPage: true });
    await page.fill("#price", "750");
    await page.click("form:has(#price) button[type=submit]");
    await page.waitForURL("**saved=1");
    ok("price saved → Awaiting payment", (await page.locator(".pt-stamp").first().textContent()) === "Awaiting payment");

    await page.goto(BASE + "/admin/journal/new");
    await page.fill("#title", "Writing a scope sentence clients sign off");
    await page.fill("#dek", "One sentence that prevents most disputes.");
    await page.fill("#body", "Start with the outcome.\n\n## Three parts\n\n- What\n- By when\n- For how much\n\n> If you can't say it in one sentence, it isn't scoped yet.");
    await page.click("button[value=publish]");
    await page.waitForURL("**saved=publish");
    await page.screenshot({ path: `${OUT}/desktop-admin-editor.png`, fullPage: true });
    const pub = await page.goto(BASE + "/journal/writing-a-scope-sentence-clients-sign-off");
    ok("published article is public", pub.status() === 200);
    await page.screenshot({ path: `${OUT}/desktop-article-new.png`, fullPage: true });
    await ctx.close();

    // New session: admin now needs the code again
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await p2.goto(BASE + "/login?next=/admin");
    await p2.fill("#email", "admin@portico.example.com");
    await p2.fill("#password", "AdminDemo!2026");
    await p2.click("button[type=submit]");
    await p2.waitForURL("**/mfa**");
    await p2.waitForSelector(".pt-otp");
    ok("second login asks for code (no enrol)", (await p2.locator("h1").textContent()).includes("Enter your code"));
    await p2.screenshot({ path: `${OUT}/desktop-mfa-challenge.png` });
    await p2.goto(BASE + "/admin");
    ok("admin at aal1 can't open /admin", p2.url().includes("/mfa"), p2.url());
    await ctx2.close();
  }

  await browser.close();
  for (const [s, n, e] of results) console.log(s, n, e === "" ? "" : `(${e})`);
  console.log(`\n${results.filter((r) => r[0] === "ok  ").length}/${results.length} passed`);
  if (errors.length) console.log("Console errors:\n" + [...new Set(errors)].slice(0, 10).join("\n"));
  process.exit(results.every((r) => r[0] === "ok  ") ? 0 : 1);
})();

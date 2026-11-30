// Task 01 website browser tests through the real UI that need no emailed code.
// Secrets read from backend .env, never printed. Never calls /auth/logout.
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const ROOT = "D:/Projects/Pure Pool Backoffice(purepool)";
const SITE = "http://localhost:3000";
const env = Object.fromEntries(
  fs.readFileSync(`${ROOT}/backend_purepool/.env`, "utf8").split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"(.*)"$/, "$1")]; }),
);
// See admin-f01.mjs: the admin account is passed at run time, never stored.
if (process.env.TEST_ADMIN_EMAIL) env.ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
if (process.env.TEST_ADMIN_PASSWORD) env.ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;
fs.mkdirSync("shots", { recursive: true });

const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const results = {};
const step = (n) => console.error(`[step] ${n}`);
const settle = (ms = 1500) => new Promise((r) => setTimeout(r, ms));

async function newPage() {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(90000);
  await page.setViewport({ width: 1400, height: 900 });
  page.__net = [];
  page.on("response", (res) => {
    const req = res.request();
    if (!req.url().includes(":5000") || req.method() === "OPTIONS") return;
    page.__net.push(`${req.method()} ${new URL(req.url()).pathname} ${res.status()}${/^Bearer /.test(req.headers().authorization || "") ? " [Bearer]" : ""}`);
  });
  return page;
}
// Dev server: SSR inputs exist before React hydrates; typing earlier gets wiped.
const hydrated = (page, selector) =>
  page.waitForFunction(
    (sel) => { const el = document.querySelector(sel); return !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber")); },
    { timeout: 90000 }, selector,
  );
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.textContent.trim()));
const authCookies = async (page) => (await page.cookies(SITE)).filter((c) => c.name.startsWith("purepool_website_")).map((c) => c.name);
const fieldErrors = (page) => page.evaluate(() => [...document.querySelectorAll('[data-slot="field-error"], [role="alert"], .text-destructive')].map((e) => e.textContent.trim()).filter(Boolean));

// E01-10: home page shows the live annual plans
step("home plans");
let page = await newPage();
await page.goto(`${SITE}/`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("Straightforward pricing"));
const pricing = await page.evaluate(() => {
  const cards = [...document.querySelectorAll(".pricing-card")];
  return cards.map((c) => c.innerText.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 5).join(" | "));
});
await page.evaluate(() => document.querySelector(".pricing-card")?.scrollIntoView({ block: "center" }));
await settle(1200);
await page.screenshot({ path: "shots/F01-web-plans.png" });
const navLoggedOut = await page.evaluate(() => document.body.innerText.includes("Log In") || document.body.innerText.includes("Log in"));
results["E01-10 live plans"] = { cards: pricing, oldMonthlyPricesGone: !pricing.join(" ").includes("/ month"), navShowsLogIn: navLoggedOut };

// Guard: logged-out visitor on a protected page -> /login?next=
step("guard");
await page.goto(`${SITE}/my-pool`, { waitUntil: "domcontentloaded" });
results["guard: /my-pool logged out"] = { url: page.url() };

// E01-02 invalid: wrong password -> backend message, no cookies
step("wrong password");
await page.goto(`${SITE}/login`, { waitUntil: "domcontentloaded" });
await hydrated(page, 'input[name="email"]');
await page.type('input[name="email"]', env.ADMIN_EMAIL);
await page.type('input[name="password"]', "definitely-not-the-password");
await page.click('button[type="submit"]');
await settle(2500);
results["E01-02 wrong password"] = { url: page.url(), toasts: await toasts(page), cookies: await authCookies(page), requests: page.__net.splice(0) };

// Staff account on the customer portal -> refused, tokens not stored
step("staff refused");
page = await newPage();
await page.goto(`${SITE}/login`, { waitUntil: "domcontentloaded" });
await hydrated(page, 'input[name="email"]');
await page.type('input[name="email"]', env.ADMIN_EMAIL);
await page.type('input[name="password"]', env.ADMIN_PASSWORD);
await page.click('button[type="submit"]');
await settle(2500);
await page.screenshot({ path: "shots/F01-web-staff-refused.png" });
results["staff account refused"] = { url: page.url(), toasts: await toasts(page), cookies: await authCookies(page), requests: page.__net.splice(0) };

// Register validation: short password + mismatch -> no request sent
step("register validation");
await page.goto(`${SITE}/register`, { waitUntil: "domcontentloaded" });
await hydrated(page, 'input[name="fullName"]');
await page.type('input[name="fullName"]', "ZZ Test");
await page.type('input[name="email"]', "zz-test@example.com");
await page.type('input[name="password"]', "short1");
await page.type('input[name="confirmPassword"]', "different1");
await page.click('button[type="submit"]');
await settle(1200);
await page.screenshot({ path: "shots/F01-web-register-validation.png" });
results["register validation"] = { url: page.url(), errors: await fieldErrors(page), requests: page.__net.splice(0) };

// E01-05 (UI path): forgot password for an address with no account -> email-sent page
step("forgot password");
await page.goto(`${SITE}/forgot-password`, { waitUntil: "domcontentloaded" });
await hydrated(page, 'input[name="email"]');
await page.type('input[name="email"]', "no-account-f01@example.com");
await page.click('button[type="submit"]');
await page.waitForFunction(() => location.pathname.includes("email-sent"), { timeout: 30000 }).catch(() => null);
await settle(800);
const sentText = await page.evaluate(() => document.body.innerText);
results["E01-05 forgot password"] = {
  url: page.url(),
  showsEmail: sentText.includes("no-account-f01@example.com"),
  says15Minutes: sentText.includes("15 minutes"),
  requests: page.__net.splice(0),
};

// E01-09 invalid: wrong reset code -> backend message, stays on page
step("wrong reset code");
await page.goto(`${SITE}/forgot-password/verify?email=${encodeURIComponent("no-account-f01@example.com")}`, { waitUntil: "domcontentloaded" });
await hydrated(page, "input");
await settle(500);
const inputs = await page.$$("input");
await inputs[0].click();
await page.keyboard.type("123456");
await page.click('button[type="submit"]');
await settle(2500);
results["E01-09 wrong reset code"] = { url: page.url(), toasts: await toasts(page), requests: page.__net.splice(0) };

// Reset page without a verified code -> sent back to /forgot-password
step("reset without token");
await page.goto(`${SITE}/reset-password`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => location.pathname === "/forgot-password", { timeout: 30000 }).catch(() => null);
results["reset-password without token"] = { url: page.url() };

console.log(JSON.stringify(results, null, 2));
await browser.close();

// Task 01 admin browser tests through the real UI (no customer account needed).
// Secrets read from backend .env, never printed. Never calls /auth/logout.
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const ROOT = "D:/Projects/Pure Pool Backoffice(purepool)";
const APP = "http://localhost:5173";
const env = Object.fromEntries(
  fs.readFileSync(`${ROOT}/backend_purepool/.env`, "utf8").split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"(.*)"$/, "$1")]; }),
);
// The admin account can differ from backend .env (changed in the database). Pass it at run time:
// TEST_ADMIN_EMAIL / TEST_ADMIN_PASSWORD. Never write the password into a file.
if (process.env.TEST_ADMIN_EMAIL) env.ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
if (process.env.TEST_ADMIN_PASSWORD) env.ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;
fs.mkdirSync("shots", { recursive: true });

const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const results = {};
const step = (n) => console.error(`[step] ${n}`);

async function newPage(ctx) {
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  await page.setViewport({ width: 1400, height: 900 });
  page.__net = [];
  page.on("response", (res) => {
    const req = res.request();
    if (!req.url().includes(":5000") || req.method() === "OPTIONS") return;
    page.__net.push(`${req.method()} ${new URL(req.url()).pathname} ${res.status()}${/^Bearer /.test(req.headers().authorization || "") ? " [Bearer]" : ""}`);
  });
  return page;
}
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.textContent.trim()));
// Auth must never sit in browser storage. Other projects on localhost:5173 may leave their
// own keys, so only this app's names are checked.
const ourStorageKeys = (page) => page.evaluate(() => {
  const ours = (k) => /pure_pool|^pp_/i.test(k);
  return { local: Object.keys(localStorage).filter(ours), session: Object.keys(sessionStorage).filter(ours) };
});
const settle = (ms = 1500) => new Promise((r) => setTimeout(r, ms));
async function signIn(page, email, password) {
  await page.goto(`${APP}/sign-in`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector('input[name="email"]');
  await page.type('input[name="email"]', email);
  await page.type('input[name="password"]', password);
  await page.click('button[type="submit"]');
}

// E01-02 / F01-01 (part): admin signs in through the form -> /admin/overview, real name in sidebar
step("sign-in");
const ctx = await browser.createBrowserContext();
const page = await newPage(ctx);
// Keys written by earlier builds must be cleaned up on the next load.
await page.goto(`${APP}/sign-in`, { waitUntil: "domcontentloaded" });
await page.evaluate(() => {
  localStorage.setItem("persist:pure_pool_backoffice", '{"auth":"{}"}');
  localStorage.setItem("pp_admin_remember", "1");
});
await signIn(page, env.ADMIN_EMAIL, env.ADMIN_PASSWORD);
await page.waitForFunction(() => location.pathname === "/admin/overview", { timeout: 20000 }).catch(() => null);
await settle();
const sidebarText = await page.evaluate(() => document.querySelector("[data-sidebar='footer']")?.textContent?.trim() || document.body.innerText.slice(0, 0));
await page.screenshot({ path: "shots/F01-admin-overview.png" });
results["F01-01a sign in"] = {
  url: page.url(),
  sidebarShowsAdminEmail: sidebarText.includes(env.ADMIN_EMAIL),
  dummyNameGone: !sidebarText.includes("Laura"),
  toasts: await toasts(page),
  storage: await ourStorageKeys(page),
  requests: page.__net.splice(0),
};

// F01-01 (part): reload keeps the session, and the name comes back from /auth/me
step("reload");
await page.reload({ waitUntil: "domcontentloaded" });
await settle();
const sidebarAfterReload = await page.evaluate(() => document.querySelector("[data-sidebar='footer']")?.textContent?.trim() || "");
results["F01-01b reload keeps session"] = {
  url: page.url(),
  sidebarShowsAdminEmail: sidebarAfterReload.includes(env.ADMIN_EMAIL),
  storage: await ourStorageKeys(page),
  requests: page.__net.splice(0),
};

// Signed-in user opening /sign-in is sent back to the dashboard
step("sign-in while signed in");
await page.goto(`${APP}/sign-in`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => location.pathname.startsWith("/admin"), { timeout: 15000 }).catch(() => null);
results["signed-in user on /sign-in"] = { url: page.url() };

// F01-05: access cookie deleted -> next load refreshes silently and stays in
step("access cookie deleted");
await page.deleteCookie({ name: "pure_pool_backoffice_admin_accessToken", url: APP });
await page.goto(`${APP}/admin/overview`, { waitUntil: "domcontentloaded" });
await settle(2500);
const cookieNames = (await page.cookies(APP)).map((c) => c.name);
results["F01-05 silent refresh"] = {
  url: page.url(),
  accessCookieBack: cookieNames.includes("pure_pool_backoffice_admin_accessToken"),
  requests: page.__net.splice(0),
};

// Guard: a fresh browser context (no cookies) cannot open the dashboard
step("guard");
const ctx2 = await browser.createBrowserContext();
const anon = await newPage(ctx2);
await anon.goto(`${APP}/admin/customers`, { waitUntil: "domcontentloaded" });
await anon.waitForFunction(() => location.pathname === "/sign-in", { timeout: 15000 }).catch(() => null);
results["guard: logged out -> /sign-in"] = { url: anon.url(), requests: anon.__net.splice(0) };

// Wrong password -> backend message in toast, stays on sign-in
step("wrong password");
await signIn(anon, env.ADMIN_EMAIL, "definitely-not-the-password");
await settle(2000);
await anon.screenshot({ path: "shots/F01-admin-wrong-password.png" });
results["E01-02 wrong password"] = { url: anon.url(), toasts: await toasts(anon), requests: anon.__net.splice(0) };

// Remember-me unticked -> session cookies (no expiry)
step("remember me off");
const ctx3 = await browser.createBrowserContext();
const p3 = await newPage(ctx3);
await p3.goto(`${APP}/sign-in`, { waitUntil: "domcontentloaded" });
await p3.waitForSelector('input[name="email"]');
await p3.type('input[name="email"]', env.ADMIN_EMAIL);
await p3.type('input[name="password"]', env.ADMIN_PASSWORD);
await p3.click('input[type="checkbox"]');
await p3.click('button[type="submit"]');
await p3.waitForFunction(() => location.pathname === "/admin/overview", { timeout: 20000 }).catch(() => null);
const c3 = (await p3.cookies(APP)).filter((c) => c.name.startsWith("pure_pool_backoffice_admin_"));
results["remember me off -> session cookies"] = {
  url: p3.url(),
  cookies: c3.map((c) => ({ name: c.name, session: c.session })),
  storage: await ourStorageKeys(p3),
};

// Forgot password (address with no account): the email rides in a 15-minute cookie, a
// reload keeps the code step, and nothing goes to browser storage.
step("forgot password");
const ctx4 = await browser.createBrowserContext();
const p4 = await newPage(ctx4);
await p4.goto(`${APP}/forgot-password`, { waitUntil: "domcontentloaded" });
await p4.waitForSelector('input[name="email"]');
await p4.type('input[name="email"]', "no-account-f01@example.com");
await p4.click('button[type="submit"]');
await p4.waitForFunction(() => location.pathname === "/forgot-password/otp-verify", { timeout: 20000 }).catch(() => null);
await p4.reload({ waitUntil: "domcontentloaded" });
await settle();
const resetCookie = (await p4.cookies(APP)).find((c) => c.name === "pure_pool_backoffice_admin_resetEmail");
results["forgot password -> code step survives reload"] = {
  url: p4.url(),
  showsEmail: (await p4.evaluate(() => document.body.innerText)).includes("no-account-f01@example.com"),
  resetEmailCookie: resetCookie ? { sameSite: resetCookie.sameSite, minutesLeft: Math.round((resetCookie.expires - Date.now() / 1000) / 60) } : null,
  storage: await ourStorageKeys(p4),
  requests: p4.__net.splice(0),
};

console.log(JSON.stringify(results, null, 2));
await browser.close();

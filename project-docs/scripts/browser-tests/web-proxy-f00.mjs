// Task 00 website tests that don't need CORS: proxy.ts refresh/clear + Toaster mounted.
// Tokens are obtained server-side and never printed (only exp times / booleans).
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const ROOT = "D:/Projects/Pure Pool Backoffice(purepool)";
const API = "http://localhost:5000/api/v1";
const SITE = process.env.SITE || "http://localhost:3001";
const env = Object.fromEntries(
  fs.readFileSync(`${ROOT}/backend_purepool/.env`, "utf8").split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"(.*)"$/, "$1")]; }),
);
if (process.env.TEST_ADMIN_EMAIL) env.ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
if (process.env.TEST_ADMIN_PASSWORD) env.ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;
const login = await fetch(`${API}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD }),
}).then((r) => r.json());
const tokens = login.data;
const expOf = (t) => { try { return JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString()).exp; } catch { return null; } };

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage();
page.setDefaultTimeout(60000);
const A = "purepool_website_access_token", R = "purepool_website_refresh_token";
const jar = async () => Object.fromEntries((await page.cookies(SITE)).filter((c) => [A, R].includes(c.name)).map((c) => [c.name, c.value]));
const setJar = (access, refresh) => page.setCookie(
  ...[[A, access], [R, refresh]].filter(([, v]) => v).map(([name, value]) => ({ name, value, url: SITE, path: "/", sameSite: "Lax" })),
);
const results = {};

// W-01: expired/unreadable access + valid refresh -> proxy refreshes, new pair set in the browser
await setJar("garbage.access.token", tokens.refreshToken);
await page.goto(`${SITE}/about-us`, { waitUntil: "domcontentloaded" });
let c = await jar();
results["W-01 proxy refresh"] = {
  accessIsValidJwt: !!expOf(c[A]),
  accessExpiresInDays: expOf(c[A]) ? Math.round((expOf(c[A]) - Date.now() / 1000) / 86400) : null,
  refreshRotated: !!c[R] && c[R] !== tokens.refreshToken,
};

// W-02: valid access -> proxy does nothing on the next navigation
const before = await jar();
await page.goto(`${SITE}/help-center`, { waitUntil: "domcontentloaded" });
c = await jar();
results["W-02 no refresh when access valid"] = { unchanged: c[A] === before[A] && c[R] === before[R] };

// W-03: both tokens bad -> refresh rejected -> both cookies cleared
await setJar("garbage.a.b", "garbage.c.d");
await page.goto(`${SITE}/about-us`, { waitUntil: "domcontentloaded" });
c = await jar();
results["W-03 rejected refresh clears cookies"] = { cookiesLeft: Object.keys(c) };

// W-04: sonner Toaster is mounted on every page
results["W-04 toaster mounted"] = { present: await page.$("section[aria-label*='Notifications']").then(Boolean) };
await page.screenshot({ path: "shots/W-about-us.png" });

console.log(JSON.stringify(results, null, 2));
await browser.close();

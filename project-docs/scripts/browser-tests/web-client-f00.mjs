// Task 00 website clientFetch tests on http://localhost:3000 (CORS-allowed origin).
// Tokens are obtained server-side and never printed.
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const ROOT = "D:/Projects/Pure Pool Backoffice(purepool)";
const API = "http://localhost:5000/api/v1";
const SITE = "http://localhost:3000";
const env = Object.fromEntries(
  fs.readFileSync(`${ROOT}/backend_purepool/.env`, "utf8").split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"(.*)"$/, "$1")]; }),
);
if (process.env.TEST_ADMIN_EMAIL) env.ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
if (process.env.TEST_ADMIN_PASSWORD) env.ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;
const tokens = (await fetch(`${API}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD }),
}).then((r) => r.json())).data;

const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(90000);
await page.setViewport({ width: 1300, height: 800 });
const net = [], consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
page.on("response", (res) => {
  const req = res.request();
  if (!req.url().includes(":5000") || req.method() === "OPTIONS") return;
  const h = req.headers();
  net.push({ method: req.method(), path: new URL(req.url()).pathname, status: res.status(), bearer: /^Bearer .+/.test(h.authorization || "") });
});
const since = (i) => net.slice(i);
const A = "purepool_website_access_token", R = "purepool_website_refresh_token";
const jar = async () => Object.fromEntries((await page.cookies(SITE)).filter((c) => [A, R].includes(c.name)).map((c) => [c.name, c.value]));
const setCookie = (name, value) => page.evaluate((n, v) => { document.cookie = `${n}=${v}; path=/`; }, name, value);
const open = async () => {
  await page.goto(`${SITE}/foundation-check`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !!window.__f00);
};
const results = {};

await page.setCookie({ name: A, value: tokens.accessToken, url: SITE, path: "/" }, { name: R, value: tokens.refreshToken, url: SITE, path: "/" });
await open();

// W-05 (F00-02 web): authenticated browser call carries Bearer, no CORS error
let i = net.length;
results["W-05 bearer + no CORS"] = { status: await page.evaluate(() => window.__f00.me()), requests: since(i), corsErrors: consoleErrors.filter((e) => /CORS/i.test(e)) };

// W-06 (F00-03 web): 4xx -> toast shows backend error.message
i = net.length;
const wrong = await page.evaluate(() => window.__f00.wrongLogin());
await new Promise((r) => setTimeout(r, 700));
const toastText = await page.evaluate(() => [...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.textContent.trim()));
await page.screenshot({ path: "shots/W-06-error-toast.png" });
results["W-06 error toast"] = { wrapperResult: wrong, toastText, requests: since(i) };

// W-07 (F00-04 web): bad access cookie -> 3 parallel calls -> exactly one refresh -> all succeed
const refreshBefore = (await jar())[R];
await setCookie(A, "garbage.access.token");
i = net.length;
const statuses = await page.evaluate(() => window.__f00.parallelMe());
const after = await jar();
const w07 = since(i);
results["W-07 single refresh + retry"] = {
  finalStatuses: statuses,
  refreshCalls: w07.filter((r) => r.path.endsWith("/auth/refresh")).length,
  refreshRotated: !!after[R] && after[R] !== refreshBefore,
  requests: w07,
};

// W-08 (F00-05 web): both tokens bad -> cookies cleared, redirected to /login
await setCookie(A, "garbage.a.b");
await setCookie(R, "garbage.c.d");
i = net.length;
const nav = page.waitForNavigation({ timeout: 60000 }).catch(() => null);
await page.evaluate(() => window.__f00.me()).catch(() => null);
await nav;
results["W-08 session end"] = { url: page.url(), cookiesLeft: Object.keys(await jar()), requests: since(i) };
await page.screenshot({ path: "shots/W-08-login.png" });

results.consoleErrors = consoleErrors;
console.log(JSON.stringify(results, null, 2));
await browser.close();

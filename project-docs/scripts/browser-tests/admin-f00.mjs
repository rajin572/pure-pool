// Task 00 browser tests for the admin dashboard (F00-01..05).
// Secrets: admin credentials are read from backend .env and passed straight into the page;
// tokens and passwords are never printed. Network log shows only method/path/status/header presence.
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const ROOT = "D:/Projects/Pure Pool Backoffice(purepool)";
const SHOTS = path.resolve("shots");
fs.mkdirSync(SHOTS, { recursive: true });
const env = Object.fromEntries(
  fs.readFileSync(`${ROOT}/backend_purepool/.env`, "utf8").split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).replace(/^"(.*)"$/, "$1")]; }),
);
if (process.env.TEST_ADMIN_EMAIL) env.ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
if (process.env.TEST_ADMIN_PASSWORD) env.ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;
const creds = { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD };
const APP = "http://localhost:5173";

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--no-first-run"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1400, height: 900 });

const net = [];
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
page.on("requestfailed", (r) => { if (r.url().includes(":5000")) net.push({ failed: true, method: r.method(), path: new URL(r.url()).pathname, error: r.failure()?.errorText }); });
page.on("response", async (res) => {
  const req = res.request();
  if (!req.url().includes(":5000") || req.method() === "OPTIONS") return;
  const h = req.headers();
  net.push({
    method: req.method(),
    path: new URL(req.url()).pathname,
    status: res.status(),
    bearer: /^Bearer .+/.test(h.authorization || ""),
    tokenHeader: "token" in h,
  });
});
const mark = () => net.length;
const since = (i) => net.slice(i);

const results = {};
const step = (n) => console.error(`[step] ${n}`);
page.setDefaultTimeout(20000);
const loadModules = () => page.evaluate(async () => {
  const [{ store }, auth, api, wrap] = await Promise.all([
    import("/src/redux/store.ts"),
    import("/src/utils/authStorage.ts"),
    import("/src/redux/api/baseApi.ts"),
    import("/src/utils/tryCatchWrapper.ts"),
  ]);
  await import("/src/redux/features/auth/authApi.ts");
  window.__t = { store, auth, api, wrap: wrap.default };
  return true;
});

step("F00-01");
// ---------- F00-01: login request goes to localhost:5000, no CORS error ----------
await page.goto(`${APP}/sign-in`, { waitUntil: "domcontentloaded" });
await new Promise((r) => setTimeout(r, 1500));
await loadModules();
let i = mark();
const login = await page.evaluate(async (c) => {
  const { store, api, auth } = window.__t;
  const r = await store.dispatch(api.baseApi.endpoints.login.initiate({ body: c }));
  if (r.data?.success) auth.setAuthTokens(r.data.data);
  return { ok: !!r.data?.success, role: r.data?.data?.user?.role, error: r.error?.status };
}, creds);
results["F00-01"] = { login, requests: since(i), corsErrors: consoleErrors.filter((e) => /CORS/i.test(e)) };

step("F00-02");
// ---------- F00-02: authenticated call has Bearer, no `token` header ----------
i = mark();
const me = await page.evaluate(async () => {
  const { store, api } = window.__t;
  const r = await store.dispatch(api.baseApi.endpoints.getMe.initiate(undefined, { forceRefetch: true }));
  return { ok: !!r.data?.success, role: r.data?.data?.role, keys: Object.keys(r.data?.data || {}) };
});
results["F00-02"] = { me, requests: since(i) };

step("F00-03");
// ---------- F00-03: 4xx shows backend error.message in toast ----------
i = mark();
const wrong = await page.evaluate(async (email) => {
  const { store, api, wrap } = window.__t;
  const trigger = (req) => store.dispatch(api.baseApi.endpoints.login.initiate(req));
  return wrap(trigger, { body: { email, password: "definitely-wrong-password" } }, { toastLoadingMessage: "Signing in..." });
}, creds.email);
await new Promise((r) => setTimeout(r, 600));
const toastText = await page.evaluate(() => [...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.textContent.trim()));
await page.screenshot({ path: `${SHOTS}/F00-03-error-toast.png` });
results["F00-03"] = { wrapperResult: wrong, toastText, requests: since(i) };

step("F00-04");
// ---------- F00-04: corrupt access cookie -> one refresh, retry succeeds (incl. 3 parallel calls) ----------
const cookieNames = ["pure_pool_backoffice_admin_accessToken", "pure_pool_backoffice_admin_refreshToken"];
const refreshBefore = await page.evaluate(() => window.__t.auth.getRefreshToken());
await page.evaluate(() => document.cookie = "pure_pool_backoffice_admin_accessToken=garbage.token.value; path=/");
i = mark();
const parallel = await page.evaluate(async () => {
  const { api } = window.__t;
  const rs = await Promise.all([1, 2, 3].map(() => api.authorizedFetch("/auth/me")));
  return rs.map((r) => r.status);
});
const refreshAfter = await page.evaluate(() => window.__t.auth.getRefreshToken());
const f04req = since(i);
results["F00-04"] = {
  finalStatuses: parallel,
  refreshCalls: f04req.filter((r) => r.path.endsWith("/auth/refresh")).length,
  refreshTokenRotated: !!refreshAfter && refreshAfter !== refreshBefore,
  requests: f04req,
};

step("F00-05");
// ---------- F00-05: corrupt both tokens -> cookies cleared, redirected to /sign-in ----------
await page.goto(`${APP}/admin/overview`, { waitUntil: "domcontentloaded" });
await new Promise((r) => setTimeout(r, 1500));
await loadModules();
await page.evaluate(() => {
  document.cookie = "pure_pool_backoffice_admin_accessToken=garbage.a.b; path=/";
  document.cookie = "pure_pool_backoffice_admin_refreshToken=garbage.c.d; path=/";
});
i = mark();
const nav = page.waitForNavigation({ timeout: 10000 }).catch(() => null);
await page.evaluate(async () => {
  const { store, api } = window.__t;
  await store.dispatch(api.baseApi.endpoints.getMe.initiate(undefined, { forceRefetch: true }));
});
await nav;
const cookiesLeft = (await page.cookies()).filter((c) => cookieNames.includes(c.name)).map((c) => c.name);
await page.screenshot({ path: `${SHOTS}/F00-05-redirect-sign-in.png` });
results["F00-05"] = { url: page.url(), authCookiesLeft: cookiesLeft, requests: since(i) };

results.consoleErrors = consoleErrors;
console.log(JSON.stringify(results, null, 2));
await browser.close();

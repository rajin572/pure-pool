// Logout UI: after "Log out" the Navbar must stop showing the user at once (no reload), and a
// reload keeps showing a logged-out page. The API is STUBBED in the browser (GET /auth/me and
// POST /auth/logout answer from the test), so no real account, token or session is touched.
import puppeteer from "puppeteer-core";

const SITE = "http://localhost:3000";
const FAKE_USER = { id: "ui-check", name: "Stub Customer", email: "stub@example.test", role: "CUSTOMER", accountStatus: "APPROVED", emailVerified: true };
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(60000);
await page.setViewport({ width: 1500, height: 900 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const stubbed = [];
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,OPTIONS" };

await page.setRequestInterception(true);
page.on("request", (req) => {
  const url = new URL(req.url());
  if (url.port !== "5000") return req.continue();
  if (req.method() === "OPTIONS") return req.respond({ status: 204, headers: cors });
  stubbed.push(`${req.method()} ${url.pathname}`);
  const json = (data) => req.respond({ status: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ success: true, data }) });
  if (url.pathname.endsWith("/auth/me")) return json(FAKE_USER);
  if (url.pathname.endsWith("/auth/logout")) return json({ message: "Logged out" });
  return req.respond({ status: 404, headers: cors, body: "{}" }); // anything else is a surprise
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const navText = () => page.evaluate(() => (document.querySelector("header")?.innerText || "").replace(/\s+/g, " "));
const cookieNames = async () => (await page.cookies(SITE)).filter((c) => c.name.startsWith("purepool_website_")).map((c) => c.name);
const out = {};

await page.setCookie({ name: "purepool_website_access_token", value: "ui-check.stub.token", url: SITE });
await page.goto(`${SITE}/`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => (document.querySelector("header")?.innerText || "").includes("Stub Customer"));
out.signedIn = { navShowsUser: (await navText()).includes("Stub Customer"), navShowsLogIn: (await navText()).includes("Log In") };

// Open the profile menu, then confirm the logout dialog.
await page.evaluate(() => [...document.querySelectorAll("header div")].find((d) => d.textContent.trim().startsWith("Stub Customer") && d.className.includes("cursor-pointer"))?.click());
await page.waitForFunction(() => [...document.querySelectorAll("*")].some((e) => e.children.length === 0 && e.textContent.trim() === "Log out"));
await page.evaluate(() => [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Log out")?.click());
await page.waitForFunction(() => document.body.innerText.includes("Log out of Pure Pool?"));
await page.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Log out")?.click());

// No reload from here on: the same page must flip to the logged-out navbar.
const t0 = Date.now();
await page.waitForFunction(() => { const t = document.querySelector("header")?.innerText || ""; return !t.includes("Stub Customer") && /Log In/i.test(t); }, { timeout: 15000 }).catch(() => null);
await sleep(1500); // let router.replace("/") + refresh() finish
out.afterLogoutNoReload = { navShowsUser: (await navText()).includes("Stub Customer"), navShowsLogIn: /Log In/i.test(await navText()), ms: Date.now() - t0, cookies: await cookieNames() };
await page.screenshot({ path: "shots/web-logout-after.png", clip: { x: 0, y: 0, width: 1500, height: 120 } });

await page.reload({ waitUntil: "domcontentloaded" });
await sleep(1500);
out.afterReload = { navShowsUser: (await navText()).includes("Stub Customer"), navShowsLogIn: /Log In/i.test(await navText()) };

console.log(JSON.stringify({ ...out, stubbedApiCalls: stubbed, errors }, null, 2));
await browser.close();

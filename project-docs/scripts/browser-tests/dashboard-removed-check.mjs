// /dashboard is gone (404), the onboarding success page offers "Pool Settings" -> /pool-settings,
// and the pool-settings page is still guarded. No API calls are made.
import puppeteer from "puppeteer-core";

const SITE = "http://localhost:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(90000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const apiCalls = [];
page.on("request", (r) => { if (r.url().includes(":5000")) apiCalls.push(`${r.method()} ${new URL(r.url()).pathname}`); });
const out = {};

// Logged out: /pool-settings still goes to the login page.
const guard = await page.goto(`${SITE}/pool-settings`, { waitUntil: "domcontentloaded" });
out.poolSettingsLoggedOut = { url: page.url() };

// /dashboard no longer exists (a visitor with a token cookie reaches Next's 404).
await page.setCookie({ name: "purepool_website_access_token", value: "ui-check-only", url: SITE });
const dash = await page.goto(`${SITE}/dashboard`, { waitUntil: "domcontentloaded" });
out.dashboard = { status: dash.status() };

// Onboarding success page.
await page.goto(`${SITE}/onboarding?step=success`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.body.innerText.includes("View My Pool"));
out.successButtons = await page.evaluate(() =>
  [...document.querySelectorAll("a")].filter((a) => /View My Pool|Pool Settings|Dashboard/.test(a.textContent)).map((a) => ({ text: a.textContent.trim(), href: a.getAttribute("href") })));
console.log(JSON.stringify({ ...out, apiCalls, errors }, null, 2));
await browser.close();

// OTP card resend countdown: shows "Resend in Ns" (never "Expired"), survives reloads,
// is kept per email, then enables Resend. No API calls are made (Resend is never clicked
// before the wait ends, and the final click is skipped).
import puppeteer from "puppeteer-core";

const SITE = "http://localhost:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(90000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const apiCalls = [];
page.on("request", (r) => { if (r.url().includes(":5000")) apiCalls.push(`${r.method()} ${new URL(r.url()).pathname}`); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const open = async (email, path = "/register/verify") => {
  await page.goto(`${SITE}${path}?email=${encodeURIComponent(email)}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelector("input") && Object.keys(document.querySelector("input")).some((k) => k.startsWith("__reactFiber")));
  await sleep(700); // the saved countdown is applied right after the first render
};
const state = () => page.evaluate(() => {
  const btn = [...document.querySelectorAll("button")].find((b) => b.textContent.includes("Resend it"));
  const text = document.body.innerText;
  const left = Number(text.match(/Resend in (\d+)s/)?.[1] ?? 0);
  return { left, saysExpired: text.includes("Expired"), says15: text.includes("valid for 15 minutes"), resendDisabled: btn?.disabled };
});
const out = {};

await open("timer-check@example.com");
out.firstVisit = await state();
await sleep(12000);
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.querySelector("input") && Object.keys(document.querySelector("input")).some((k) => k.startsWith("__reactFiber")));
await sleep(700);
out.afterReloadAt12s = await state(); // must be ~33, not 45
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.querySelector("input") && Object.keys(document.querySelector("input")).some((k) => k.startsWith("__reactFiber")));
await sleep(700);
out.afterSecondReload = await state(); // still counting down

await open("someone-else@example.com");
out.otherEmailStartsFresh = await state(); // ~45

// The cookie holds one email per key, so coming back to the first email starts a fresh wait.
await open("timer-check@example.com");
out.backToFirstEmailStartsFresh = await state(); // ~45
await sleep(46000);
out.afterFullWait = await state(); // 0, button enabled
const cookie = (await page.cookies(SITE)).find((c) => c.name === "purepool_website_otp_verify");
out.cookie = cookie ? { sameSite: cookie.sameSite, minutesLeft: Math.round((cookie.expires - Date.now() / 1000) / 60) } : null;
await page.screenshot({ path: "shots/otp-timer-after.png" });
console.log(JSON.stringify({ ...out, apiCalls, errors }, null, 2));
await browser.close();

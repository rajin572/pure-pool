// Onboarding starts blank: empty text fields with placeholders, no pre-picked demo data,
// and the review page shows "Not provided" instead of invented values. Nothing is sent to the API.
import puppeteer from "puppeteer-core";

const SITE = "http://localhost:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(90000);
await page.setViewport({ width: 1200, height: 1000 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const apiCalls = [];
page.on("request", (r) => { if (r.url().includes(":5000")) apiCalls.push(`${r.method()} ${new URL(r.url()).pathname}`); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = {};

// /onboarding is a signed-in page; the proxy only checks that a token cookie exists, and this
// screen makes no API call yet, so a placeholder value is enough to open it.
await page.setCookie({ name: "purepool_website_access_token", value: "ui-check-only", url: SITE });
await page.goto(`${SITE}/onboarding?step=1`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => { const el = document.querySelector('input[name="poolAddress"]'); return !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber")); });
await sleep(500);

out.step1 = await page.evaluate(() => {
  const field = (sel) => { const el = document.querySelector(sel); return { value: el.value, placeholder: el.placeholder.slice(0, 40) }; };
  return {
    poolAddress: field('input[name="poolAddress"]'),
    postalCode: field('input[name="postalCode"]'),
    city: field('input[name="city"]'),
    gateCode: field('input[name="gateCode"]'),
    accessNotes: field('textarea[name="accessNotes"]'),
  };
});
await page.screenshot({ path: "shots/onboarding-step1-blank.png" });

const next = async () => { await page.click('button[type="submit"]'); await sleep(900); };
await next(); // -> step 2
out.step2 = await page.evaluate(() => ({
  volume: { value: document.querySelector('input[name="approximateVolume"]').value, placeholder: document.querySelector('input[name="approximateVolume"]').placeholder },
  dims: ["lengthMeters", "widthMeters", "depthMeters"].map((n) => document.querySelector(`input[name="${n}"]`).value),
}));
await next(); // -> step 3
await next(); // -> step 4
out.step4 = await page.evaluate(() => ({ heading: document.body.innerText.match(/Added photos \(\d of 4\)/)?.[0], thumbnails: document.querySelectorAll('img[alt^="Pool photo"]').length }));
await next(); // -> step 5
out.step5 = await page.evaluate(() => ({
  notes: { value: document.querySelector('textarea[name="equipmentNotes"]').value },
  checkedBoxes: [...document.querySelectorAll('button[role="checkbox"]')].filter((b) => b.getAttribute("aria-checked") === "true").length,
}));
await next(); // -> review
const review = await page.evaluate(() => document.body.innerText);
out.review = {
  notProvidedCount: (review.match(/Not provided/g) || []).length,
  noDemoText: !/Acacias|28223|Pozuelo|4920|55,000|Zodiac|LED Lighting|2 site photos/.test(review),
  photosLine: review.match(/No photos added|\d site photos? attached/)?.[0],
  features: review.match(/Special Features\s*\n?([^\n]+)/)?.[1],
};
await page.screenshot({ path: "shots/onboarding-review-blank.png", fullPage: true });

console.log(JSON.stringify({ ...out, apiCalls, errors }, null, 2));
await browser.close();

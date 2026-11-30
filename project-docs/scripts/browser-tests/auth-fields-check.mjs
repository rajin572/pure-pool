// Auth fields: strength + requirements checklist, eye toggle a11y, Caps Lock hint, focus ring,
// autofill hints. Nothing is submitted, so no API call is made (checked at the end).
import puppeteer from "puppeteer-core";

const SITE = "http://localhost:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(90000);
await page.setViewport({ width: 1300, height: 950 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const apiCalls = [];
page.on("request", (r) => { if (r.url().includes(":5000")) apiCalls.push(`${r.method()} ${new URL(r.url()).pathname}`); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hydrated = (sel) => page.waitForFunction((s) => { const el = document.querySelector(s); return !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber")); }, {}, sel);
const out = {};

// A reset token cookie lets /reset-password open without a real code (nothing is submitted).
await page.setCookie({ name: "purepool_website_reset_token", value: "ui-check-only", url: SITE });
await page.goto(`${SITE}/reset-password`, { waitUntil: "domcontentloaded" });
await hydrated('input[name="newPassword"]');
await sleep(500);

const panel = () => page.evaluate(() => {
  const text = (sel) => document.querySelector(sel)?.textContent?.trim() ?? null;
  const rules = [...document.querySelectorAll('ul[aria-label="Password requirements"] li')].map((li) => ({
    text: li.textContent.replace(/\s*\((done|not yet)\)\s*$/, "").trim(),
    met: /\(done\)/.test(li.textContent),
  }));
  const bars = [...document.querySelectorAll(".grid-cols-4 > div")].map((d) => d.className.match(/bg-(red|amber|emerald|gray)-\d+/)?.[0]);
  return { label: text('[aria-live="polite"]'), bars, rules };
});
const typeInto = async (name, value) => {
  await page.click(`input[name="${name}"]`, { clickCount: 3 });
  await page.keyboard.press("Backspace");
  if (value) await page.type(`input[name="${name}"]`, value);
};

out.empty = await panel();
await typeInto("newPassword", "short1");
out.tooShort = await panel();
await typeInto("newPassword", "abcdefghij");
out.tenLower = await panel();
await typeInto("newPassword", "Abcdefghij");
out.mixedCase = await panel();
await typeInto("newPassword", "Abcdefghij1!");
await typeInto("confirmPassword", "Abcdefghij1");
out.confirmMismatch = await panel();
await typeInto("confirmPassword", "Abcdefghij1!");
out.confirmMatch = await panel();
await page.screenshot({ path: "shots/auth-fields-reset.png" });

// Eye toggle: label, aria-pressed and the input type change together.
const eye = async () => page.evaluate(() => {
  const input = document.querySelector('input[name="newPassword"]');
  const btn = input.parentElement.querySelector("button");
  return { type: input.type, label: btn.getAttribute("aria-label"), pressed: btn.getAttribute("aria-pressed") };
});
out.eyeBefore = await eye();
await page.click('input[name="newPassword"]');
await page.evaluate(() => document.querySelector('input[name="newPassword"]').parentElement.querySelector("button").click());
out.eyeAfter = await eye();
out.caretStaysInField = await page.evaluate(() => document.activeElement?.getAttribute("name"));

// Caps Lock hint (synthetic event: headless Chrome has no real Caps Lock key).
await page.focus('input[name="confirmPassword"]');
await page.evaluate(() => {
  const el = document.querySelector('input[name="confirmPassword"]');
  el.dispatchEvent(new KeyboardEvent("keydown", { key: "A", bubbles: true, modifierCapsLock: true }));
});
await sleep(200);
const capsOn = await page.evaluate(() => document.body.innerText.includes("Caps Lock is on"));
await page.evaluate(() => {
  const el = document.querySelector('input[name="confirmPassword"]');
  el.dispatchEvent(new KeyboardEvent("keyup", { key: "A", bubbles: true, modifierCapsLock: false }));
});
await sleep(200);
out.capsLock = { shownWhenOn: capsOn, hiddenWhenOff: !(await page.evaluate(() => document.body.innerText.includes("Caps Lock is on"))) };

// Roomy auth look: 48px tall, 16px side padding, rounded-xl; same size for text and password fields.
const box = (name) => page.evaluate((n) => {
  const el = document.querySelector(`input[name="${n}"]`);
  const s = getComputedStyle(el);
  return { height: Math.round(el.getBoundingClientRect().height), padLeft: s.paddingLeft, padRight: s.paddingRight, radius: s.borderTopLeftRadius };
}, name);
out.resetFieldBox = { newPassword: await box("newPassword"), confirmPassword: await box("confirmPassword") };

// Focus ring is visible on keyboard focus (the border/ring transition takes ~150ms).
await page.focus('input[name="newPassword"]');
await page.keyboard.press("Tab");
await page.keyboard.down("Shift"); await page.keyboard.press("Tab"); await page.keyboard.up("Shift");
await sleep(500);
out.focusRing = await page.evaluate(() => {
  const el = document.querySelector('input[name="newPassword"]');
  const s = getComputedStyle(el);
  const probe = document.createElement("i"); probe.style.color = "var(--color-blue-600)"; document.body.appendChild(probe);
  const blue = getComputedStyle(probe).color; probe.remove();
  return { focusVisible: el.matches(":focus-visible"), borderIsBlue600: s.borderTopColor === blue, ringShadow: /\b3px\b/.test(s.boxShadow) };
});
await page.screenshot({ path: "shots/auth-fields-reset-focus.png" });

// Register + login autofill hints.
await page.goto(`${SITE}/register`, { waitUntil: "domcontentloaded" });
await hydrated('input[name="fullName"]');
await sleep(400);
out.registerFieldBox = Object.fromEntries(await Promise.all(["fullName", "email", "phoneNumber", "password", "confirmPassword"].map(async (n) => [n, (await box(n)).height])));
out.registerAutocomplete = await page.evaluate(() =>
  Object.fromEntries(["fullName", "email", "phoneNumber", "password", "confirmPassword"].map((n) => [n, document.querySelector(`input[name="${n}"]`)?.getAttribute("autocomplete")])));
await page.type('input[name="password"]', "abc");
await page.type('input[name="confirmPassword"]', "abc");
out.registerShortAndMatching = await panel();
await page.screenshot({ path: "shots/auth-fields-register.png" });
await page.goto(`${SITE}/login`, { waitUntil: "domcontentloaded" });
await hydrated('input[name="email"]');
out.loginAutocomplete = await page.evaluate(() =>
  Object.fromEntries(["email", "password"].map((n) => [n, document.querySelector(`input[name="${n}"]`)?.getAttribute("autocomplete")])));

console.log(JSON.stringify({ ...out, apiCalls, errors }, null, 2));
await browser.close();

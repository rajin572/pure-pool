// Sanity check after moving the email code from a modal to /register/verify (no account created).
import puppeteer from "puppeteer-core";
const SITE = "http://localhost:3000";
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(90000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
const hydrated = (sel) => page.waitForFunction((s) => { const el = document.querySelector(s); return !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber")); }, {}, sel);
await page.goto(`${SITE}/register`, { waitUntil: "domcontentloaded" });
await hydrated('input[name="fullName"]');
const register = await page.evaluate(() => ({ hasForm: !!document.querySelector('input[name="fullName"]'), modal: !!document.querySelector(".fixed.inset-0.z-50") }));
await page.goto(`${SITE}/register/verify?email=${encodeURIComponent("someone@example.com")}`, { waitUntil: "domcontentloaded" });
await hydrated("input");
const verify = await page.evaluate(() => ({ url: location.pathname + location.search, codeInputs: document.querySelectorAll("input").length, showsEmail: document.body.innerText.includes("someone@example.com") }));
await page.screenshot({ path: "shots/F01-web-register-verify-page.png" });
console.log(JSON.stringify({ register, verify, pageErrors: errors }, null, 2));
await browser.close();

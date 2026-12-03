# Things we need to talk about with the backend and UI teams
# Backend আর UI টিমের সাথে যে বিষয়গুলো নিয়ে কথা বলা দরকার

Last updated 3 Dec 2026 (answers from the backend developer and the owner recorded; D-01 parked; all items below have a current status). / সর্বশেষ আপডেট ৩ ডিসেম্বর ২০২৬ (backend developer ও owner-এর উত্তর লেখা হয়েছে; D-01 স্থগিত)।

---

## 1. What happened / কী হয়েছিল

**English.** We connected the admin dashboard and the customer website to the backend, one Postman folder at a time. Almost every endpoint now has a screen that uses it. A handful do not. The backend has the endpoint, but nobody ever designed a screen or button for it. We did not make up screens for them, because a screen nobody designed is a product decision, not a coding job (and a button that pretends to work is against our own rule, ADR-0006). So these items were left alone and written down here.

**বাংলা।** আমরা Postman-এর এক এক folder ধরে admin dashboard আর customer website-কে backend-এর সাথে জুড়েছি। প্রায় সব endpoint-এর এখন একটা screen আছে যেটা তাকে ব্যবহার করে। কয়েকটার নেই। Backend-এ endpoint আছে, কিন্তু তার জন্য কেউ কোনো screen বা button design করেনি। আমরা নিজে থেকে screen বানাইনি, কারণ যে screen কেউ design করেনি সেটা বানানো মানে product-এর সিদ্ধান্ত নেওয়া, শুধু code লেখা নয় (আর যে button কাজ করার ভান করে সেটা আমাদের নিজেদের নিয়ম ADR-0006-এর বিরুদ্ধে)। তাই এগুলো ছুঁইনি, এখানে লিখে রেখেছি।

> Everything else that is still open (code gaps, untested tasks, blockers, open questions) is in [remaining-work.md](remaining-work.md). / বাকি সব খোলা বিষয় (কোডের ঘাটতি, test না হওয়া task, blocker, খোলা প্রশ্ন) [remaining-work.md](remaining-work.md)-এ।

## 2. What we need now / এখন আমাদের কী দরকার

**English.** A yes or no (and a few details) on each item below, from the person named next to it. Nothing here blocks the testing we are doing today. Each item says what happens if we simply leave it as it is.

**বাংলা।** নিচের প্রতিটি বিষয়ে পাশে নাম লেখা মানুষটির কাছ থেকে একটা হ্যাঁ বা না (আর কিছু খুঁটিনাটি)। এর কোনোটাই আজকের testing আটকে রাখছে না। প্রতিটি বিষয়ে লেখা আছে, কিছু না করলে কী হবে।

## 3. How to use this file / এই ফাইল কীভাবে ব্যবহার করবেন

1. Pick an item. Send its questions to the person named (Backend, UI or Owner). / একটা বিষয় বেছে নিন। তার প্রশ্নগুলো নাম লেখা মানুষটিকে পাঠান (Backend, UI বা Owner)।
2. Write what they said in that item's **Answer** line. / তাঁরা যা বললেন সেটা ওই বিষয়ের **Answer** লাইনে লিখুন।
3. If the answer is "yes, build it", the **How it would be built** part of that item is the starting plan. Turn it into a normal task. / উত্তর "হ্যাঁ, বানাও" হলে ওই বিষয়ের **How it would be built** অংশটাই শুরুর পরিকল্পনা। সেটাকে সাধারণ task বানান।
4. Add a row to the table at the bottom. / সবার নিচের table-এ একটা row যোগ করুন।

Who "Backend", "UI" and "Owner" are / কারা Backend, UI, Owner: **Backend** = the backend developers (we never edit `backend_purepool/`, see ADR-0001). **UI** = the designer or whoever owns Figma. **Owner** = the project owner, for business decisions. / **Backend** = backend ডেভেলপাররা (আমরা `backend_purepool/` কখনো বদলাই না, ADR-0001)। **UI** = designer বা Figma যাঁর হাতে। **Owner** = প্রজেক্ট ওনার, ব্যবসার সিদ্ধান্তের জন্য।

---

## 4. All items at a glance / সব বিষয় এক নজরে

| ID | Topic / বিষয় | Ask / কাকে | How urgent / কতটা জরুরি | When we need the answer / উত্তর কখন দরকার |
|---|---|---|---|---|
| [D-01](#d-01) | PARKED 1 Dec (owner: one pool per customer for now). A customer adds a second pool or address / গ্রাহকের দ্বিতীয় pool বা ঠিকানা | Backend, UI, Owner | Low now | Only if the client wants multi-pool customers; then ask the backend developer for the approve endpoint first. / Client multi-pool চাইলে তবেই। |
| [D-02](#d-02) | BUILT 1 Dec (website and customer app), waiting for a test payment. Pay an invoice by card on the website / Website-এ কার্ডে invoice পরিশোধ | Owner | High | Test before go-live. / Go-live-এর আগে test। |
| [D-03](#d-03) | BUILT 29 Nov, browser test pending. Issue the repair balance invoice by hand / Repair balance invoice হাতে দেওয়া | Owner (test) | Medium | Before go-live check. / Go-live যাচাইয়ের আগে। |
| [D-04](#d-04) | BUILT, narrowed to Extra visits only on 3 Dec (Q-22), browser test pending. Apply the free extra visit by hand / Free extra visit হাতে apply করা | Owner (test), Client (Emergency?) | Medium | Only if the office will turn automatic mode off. / অফিস automatic mode বন্ধ করলে তবেই। |
| [D-05](#d-05) | BUILT 29 Nov, browser test pending. Office adds a document to a customer / অফিস গ্রাহকের document যোগ করা | Owner (test) | Medium | Whenever convenient. / সুবিধামতো সময়ে। |
| [D-06](#d-06) | BUILT 29 Nov, browser test pending. Office opens a request for a customer / অফিস গ্রাহকের হয়ে request খোলা | Owner (test) | Low | Whenever convenient. / সুবিধামতো সময়ে। |
| [D-07](#d-07) | CLOSED 3 Dec (Q-25): no separate send. Send a quote on its own / Quote আলাদা করে পাঠানো | — | — | Nothing to do. / কিছু করার নেই। |
| [D-08](#d-08) | 2 OF 3 BUILT 29 Nov. Removing an assignee is open: the backend rejects `null`. Three small gaps in the Leads page / Leads page-এর তিনটি ছোট ঘাটতি | Owner (yes to a backend change) | Low | Whenever convenient. / সুবিধামতো সময়ে। |
| [D-09](#d-09) | BUILT 30 Nov (device test pending); add / edit pool stays off (D-01). Customer app screens the design leaves empty or does not have / Customer app-এর ফাঁকা বা না-থাকা screen | Owner (test) | High | Device test with the app tasks. / App task-এর device test-এর সাথে। |
| [D-10](#d-10) | DONE 1 Dec (Q-44: the backend added the fields and the report PDF). Customer app data the backend does not return / Customer app-এর যে data backend দেয় না | Owner (test) | Medium | Device test of CA task 09. / CA task 09-এর device test। |
| [D-11](#d-11) | BUILT 30 Nov to 1 Dec (device test pending). Technician app visit-flow and quick-action gaps / Technician app-এর visit flow ও quick action-এর ঘাটতি | Owner (test) | High | Device test of TA tasks 06, 07, 09, 10. / TA task 06, 07, 09, 10-এর device test। |
| [D-13](#d-13) | RESOLVED 1 Dec: the office sets the password. A new technician sets the first password / নতুন technician-এর প্রথম password | Backend, UI, Owner | High | Before real technicians are onboarded. Not blocking tests (use Forgot password or a password from Postman). / আসল technician onboard করার আগে। test আটকাচ্ছে না। |
| [D-12](#d-12) | DONE 1 Dec (Q-46: the backend emits the event and a technician can start an office chat). Technician app chat gaps / Technician app chat-এর ঘাটতি | Owner (test) | Low | Device test of TA task 11. / TA task 11-এর device test। |

"How much work" below is a rough feeling (small, medium, large), not an estimate. / নিচে "How much work" একটা মোটামুটি ধারণা (ছোট, মাঝারি, বড়), সঠিক হিসাব নয়।

---

<a id="d-01"></a>
## D-01. A customer adds a second pool or address / গ্রাহকের দ্বিতীয় pool বা ঠিকানা

*Endpoints: `POST /properties`, `GET /properties`, `POST /pools`*

**What is going on / ব্যাপারটা কী.**
A customer gets one pool and one address, both created while they sign up. After that there is no way to add another. The backend can do it (a customer can own many pools, and the website even has a pool switcher), but no screen offers it.
একজন গ্রাহক সাইন-আপের সময়ই একটা pool আর একটা ঠিকানা পান। তারপর আর কিছু যোগ করার উপায় নেই। Backend পারে (একজন গ্রাহকের অনেক pool থাকতে পারে, website-এ pool switcher-ও আছে), কিন্তু কোনো screen সেই সুযোগ দেয় না।

**Why we did not build it / কেন বানাইনি.**
The three endpoints only make sense together: pick or create an address, then create the pool on it. Creating just an address leaves an empty address and no pool. And there is no design for it.
তিনটি endpoint একসাথে হলেই অর্থ হয়: ঠিকানা বাছো বা বানাও, তারপর তাতে pool বানাও। শুধু ঠিকানা বানালে pool ছাড়া ফাঁকা ঠিকানা পড়ে থাকে। তাছাড়া এর কোনো design নেই।

**The part that worries us / যে জায়গাটা নিয়ে চিন্তা.**
We read the backend code. A new pool starts as "pending verification". The only place that moves a pool out of pending is the sign-up review, and that works on the customer's sign-up. For a customer who is already approved there is no sign-up waiting, so we found nothing that would approve the extra pool. It would sit pending forever and the office would never see it. We may have missed something, which is why this is a question, not a claim.
আমরা backend-এর code পড়েছি। নতুন pool শুরু হয় "pending verification" অবস্থায়। Pending থেকে বের করে আনে শুধু sign-up review, আর সেটা গ্রাহকের sign-up নিয়ে কাজ করে। যে গ্রাহক আগেই approved, তার কোনো sign-up অপেক্ষায় নেই, তাই বাড়তি pool approve করার কিছু আমরা পাইনি। Pool চিরকাল pending থাকবে, অফিস কখনো দেখবে না। আমরা কিছু মিস করে থাকতে পারি, তাই এটা দাবি নয়, প্রশ্ন।

**Questions / প্রশ্ন.**

*Backend*
1. How should the office review and approve a second pool for a customer who is already approved? Is something planned, or should it go through Pool corrections? / আগেই approved গ্রাহকের দ্বিতীয় pool অফিস কীভাবে review ও approve করবে? কিছু পরিকল্পনায় আছে, নাকি Pool corrections দিয়ে হবে?
2. Does an extra pool get its own installation quote, and who creates it? / বাড়তি pool-এর জন্য কি আলাদা installation quote হয়, আর কে বানায়?
3. What is `contacts` on a property for (a list of people with `VIEW` or `MANAGE`)? Who can be added, and can `MANAGE` edit the pool? / Property-র `contacts` (`VIEW` বা `MANAGE` সহ মানুষের তালিকা) কীসের জন্য? কাকে যোগ করা যায়, `MANAGE` কি pool edit করতে পারে?

*UI*
4. Do we want "Add a pool" on the customer website? If yes, where does it live (My Pool switcher or Pool Settings)? / Customer website-এ কি "Add a pool" চাই? চাইলে কোথায় থাকবে (My Pool switcher নাকি Pool Settings)?
5. Does the office need the same on the admin Customer page, for people who sign up by phone or on paper? / ফোনে বা কাগজে সাইন-আপ করা গ্রাহকের জন্য অফিসের admin Customer page-এও কি একই জিনিস লাগবে?

**If we do nothing / কিছু না করলে.**
Nothing breaks. Customers have their first pool and address from onboarding. They just cannot add a second one.
কিছু ভাঙবে না। Onboarding থেকেই গ্রাহকের প্রথম pool আর ঠিকানা থাকে। শুধু দ্বিতীয়টা যোগ করা যাবে না।

**How it would be built (if the answer is yes) / কীভাবে বানানো হবে (উত্তর হ্যাঁ হলে).** Work: medium to large, because the approval question must be solved first. / কাজ: মাঝারি থেকে বড়, কারণ আগে approval-এর প্রশ্নটার সমাধান লাগবে।
1. Backend answers question 1 (otherwise the new pool is stuck). / Backend ১ নম্বর প্রশ্নের উত্তর দেবে (নইলে নতুন pool আটকে যাবে)।
2. Website: an "Add a pool" button in My Pool. Step 1: choose one of the customer's addresses (`GET /properties`) or type a new one (`POST /properties`). Step 2: pool details, same fields as onboarding steps 2 to 5. Then `POST /pools`. Then a "waiting for review" message. / Website: My Pool-এ "Add a pool" button। ধাপ ১: গ্রাহকের ঠিকানা বাছাই (`GET /properties`) বা নতুন লেখা (`POST /properties`)। ধাপ ২: pool-এর details, onboarding-এর ধাপ ২ থেকে ৫-এর মতো fields। তারপর `POST /pools`। তারপর "waiting for review" বার্তা।
3. Admin (only if UI says yes to question 5): same flow on the Customer page, passing `customerId`. / Admin (UI ৫ নম্বরে হ্যাঁ বললে): Customer page-এ একই flow, `customerId` দিয়ে।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [04](tasks/04-customers.md) rows #10, #11 and the Notes bullet "Website properties"; task [06](tasks/06-pools.md) row #1 and the Notes bullet "No screen creates a `/pools` or `/documents` record". Tests E04-10, E04-11, E06-01 are marked "Not run". Contract: [endpoints.md](endpoints.md) lines 69, 70, 99; [api-spec.yaml](../04-architecture/api-spec.yaml) lines 2093, 2150, 3334. Backend: `routes/customers.routes.js` 56 to 82, `services/customers.service.js` `createProperty` 507, `properties` 548, `reviewSignup` about 338 to 350, `services/pools.service.js` `createPool` 48. Related docs: [glossary.md](../01-discovery/glossary.md) "Pools and properties", [roles.md](../02-product/roles.md) line 133, [test-plan.md](test-plan.md) line 46.

**Status 2026-11-29: NOT built, and why / কেন বানানো হয়নি.** We re-read the backend for the approval question and it is confirmed, not just a worry. `POST /pools` and `POST /onboarding/pool` both create the pool as `PENDING_VERIFICATION` / `PENDING_REVIEW` and attach it to a `Signup` only if one is `WAITING` (`pools.service.js` 48 to 64, `customers.service.js` 450 to 465). An already-approved customer has no waiting sign-up, so the pool gets no sign-up and `notifyOffice` is not called. The only code that moves a pool out of pending is `reviewSignup` (`customers.service.js` 337), which needs that sign-up. So an extra pool added from the website would sit pending forever and the office would never see it. A button that creates it would be a fake action (ADR-0006). **One question for the backend developer:** how should the office see and approve a second pool for an approved customer? Once they answer, the website part is the plan in 'How it would be built' below.
আমরা backend আবার পড়েছি, এটা এখন নিশ্চিত, শুধু আশঙ্কা নয়। `POST /pools` আর `POST /onboarding/pool` দুটোই pool-কে `PENDING_VERIFICATION` / `PENDING_REVIEW` করে বানায় এবং শুধু `WAITING` sign-up থাকলে তাতে জোড়ে। আগেই approved গ্রাহকের কোনো waiting sign-up নেই, তাই pool কোনো sign-up পায় না আর `notifyOffice` ডাকা হয় না। Pool-কে pending থেকে বের করে শুধু `reviewSignup`, যার ওই sign-up লাগে। তাই website থেকে বাড়তি pool যোগ করলে চিরকাল pending থাকবে, অফিস কখনো দেখবে না। এমন button নকল কাজ হবে (ADR-0006)। **Backend developer-কে একটি প্রশ্ন:** আগেই approved গ্রাহকের দ্বিতীয় pool অফিস কীভাবে দেখবে ও approve করবে?

**Answer / উত্তর:** **2026-12-01, owner: one pool per customer for now**, no add-pool button in the website or the app (Q-53: skip). 2026-12-03, backend developer (QA_ANSWERS_BN.md): it is possible on the backend: `POST /properties`, then `POST /pools`; the new pool starts `PENDING_REVIEW`, the office approves it, and each pool then goes through its own quote, contract and installation. We still found no office screen or endpoint that approves an extra pool of an already approved customer (`pools.service.js` 57 to 58; `notifyOffice` is not called), so before anything is built the backend developer must name the approve step. Business question for the client: any discount on a second pool (none today).

---

<a id="d-02"></a>
## D-02. Pay an invoice by card on the website / Website-এ কার্ডে invoice পরিশোধ

*Endpoint: `POST /invoices/:id/payment-intent`*

**What is going on / ব্যাপারটা কী.**
A customer cannot pay an invoice by card on the website today. The invoice window says "Online card payment isn't available yet, please contact the office". The only way an invoice gets paid is the office pressing "Mark as paid" in the admin.
এখন গ্রাহক website-এ কার্ডে invoice পরিশোধ করতে পারেন না। Invoice-এর window-তে লেখা "Online card payment isn't available yet, please contact the office"। Invoice পরিশোধ হওয়ার একমাত্র উপায় অফিসের admin-এ "Mark as paid" চাপা।

**Why we did not build it / কেন বানাইনি.**
Two things are missing, and neither is in our hands: the backend's Stripe webhook secret (`STRIPE_WEBHOOK_SECRET`) is empty, and the website has no Stripe publishable key. Without both, a card payment could never be confirmed, so a pay button would only look like it works. We chose to show the honest message instead.
দুটি জিনিস নেই, দুটোই আমাদের হাতে নেই: backend-এর Stripe webhook secret (`STRIPE_WEBHOOK_SECRET`) ফাঁকা, আর website-এর কোনো Stripe publishable key নেই। দুটো ছাড়া কার্ড পেমেন্ট কখনো confirm হবে না, তাই pay button শুধু কাজ করার ভান করত। আমরা তার বদলে সত্যি কথাটা দেখানোই বেছে নিয়েছি।

**Why it matters / কেন গুরুত্বপূর্ণ.**
Paying the installation invoice is what switches the contract on and books the installation job. Right now only the office can trigger that.
Installation invoice পরিশোধ হলেই contract চালু হয় আর installation job বুক হয়। এখন এটা শুধু অফিসই চালু করতে পারে।

**Questions / প্রশ্ন.**

*Backend / Owner*
1. Which Stripe account and keys do we use for testing, and which for production? / Testing-এ কোন Stripe account ও key, আর production-এ কোনটা?
2. Can the Stripe webhook reach the local and staging environments? / Stripe webhook কি local ও staging environment-এ পৌঁছাতে পারবে?
3. Should the website get the publishable key from an env variable or from an API? (Today no API returns it.) / Website publishable key নেবে env variable থেকে, নাকি API থেকে? (এখন কোনো API এটা দেয় না।)

**If we do nothing / কিছু না করলে.**
Everything works, but customers have to contact the office to pay, and the office presses "Mark as paid". Fine for testing, probably not for go-live.
সবকিছু চলে, কিন্তু গ্রাহককে পরিশোধ করতে অফিসে যোগাযোগ করতে হয়, আর অফিস "Mark as paid" চাপে। Testing-এর জন্য ঠিক আছে, go-live-এর জন্য সম্ভবত নয়।

**How it would be built (once keys exist) / কীভাবে বানানো হবে (key পাওয়া গেলে).** Work: medium. / কাজ: মাঝারি।
1. Put the publishable key in the website env. / Website env-এ publishable key বসানো।
2. Invoice window: a "Pay by card" button calls `POST /invoices/:id/payment-intent` and gets a `clientSecret`. / Invoice window-তে "Pay by card" button `POST /invoices/:id/payment-intent` call করে `clientSecret` পায়।
3. Show Stripe's card form (needs the `@stripe/stripe-js` package) and confirm the payment with the `clientSecret`. / Stripe-এর card form দেখানো (`@stripe/stripe-js` package লাগবে) এবং `clientSecret` দিয়ে পেমেন্ট confirm করা।
4. The webhook marks the invoice paid; the window refreshes. Test with a Stripe test card. / Webhook invoice paid করে; window refresh হয়। Stripe test card দিয়ে test।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [08](tasks/08-billing.md) row #5, the "Pay" line in its screens list, test E08-05. Also [B-01](blockers.md) and [Q-03](../01-discovery/qa.md). Contract: [endpoints.md](endpoints.md) line 147; [api-spec.yaml](../04-architecture/api-spec.yaml) line 7351. Backend: `routes/billing.routes.js` 45, `services/billing.service.js` `checkout` 308 and `stripeWebhook` 339. Website: `src/components/invoices/InvoiceViewModal.tsx` line 135.

**Status 2026-12-01: BUILT / তৈরি হয়েছে.** The webhook secret and the test publishable key are set; the website and the customer app take card payment with the backend's `clientSecret` (task 08). Left: the owner's test payment with a public webhook URL (blocker B-01). The 29 Nov note below is history.

**Status 2026-11-29: still blocked / এখনো আটকে আছে.** Checked again (without reading the values): the backend has `STRIPE_SECRET_KEY` but `STRIPE_WEBHOOK_SECRET` is empty, and neither the backend nor the website has a Stripe publishable key or an `@stripe/stripe-js` package. A card form would collect a payment that is never confirmed, so it is not built. It needs the owner or backend to provide the webhook secret and the publishable key.
আবার দেখা হয়েছে (মান না পড়ে): backend-এ `STRIPE_SECRET_KEY` আছে কিন্তু `STRIPE_WEBHOOK_SECRET` ফাঁকা, আর backend বা website কোথাও Stripe publishable key বা `@stripe/stripe-js` নেই। Card form এমন পেমেন্ট নিত যা কখনো confirm হয় না, তাই বানানো হয়নি। Owner বা backend-কে webhook secret ও publishable key দিতে হবে।

**Answer / উত্তর:** **2026-12-01, owner: card payment with the backend's `clientSecret`, in both the website and the app** (Q-37, no RevenueCat). Built. Test card `4242 4242 4242 4242`; the invoice turns paid when the webhook arrives, so the screen re-fetches the invoice after paying (backend developer, Q-03). Locally: `stripe listen --forward-to localhost:5000/api/v1/webhooks/stripe`. Left: the owner's test payment (B-01).

---

<a id="d-03"></a>
## D-03. Issue the repair balance invoice by hand / Repair balance invoice হাতে দেওয়া

*Endpoint: `POST /quotes/:id/repair-balance`*

**What is going on / ব্যাপারটা কী.**
A repair is billed in two parts: a deposit first, a balance after the work. Normally the backend issues the balance by itself once the repair visit report is approved and the deposit is paid. This endpoint lets the office do it by hand, but there is no button for it.
Repair-এর বিল দুই ভাগে: আগে deposit, কাজের পরে balance। সাধারণত repair visit report approve হলে আর deposit পরিশোধিত থাকলে backend নিজেই balance দেয়। এই endpoint অফিসকে হাতে দেওয়ার সুযোগ দেয়, কিন্তু তার কোনো button নেই।

**Why we did not build it / কেন বানাইনি.**
The manual call needs the id of a completed repair visit linked to the quote, and the quote must be accepted with its deposit invoiced. No admin screen shows that combination. The admin code for the call is already written; only the button is missing.
হাতে দিতে হলে quote-এর সাথে যুক্ত সম্পন্ন repair visit-এর id লাগে, আর quote-কে accepted ও deposit invoiced হতে হয়। কোনো admin screen এই মিলটা দেখায় না। Call-এর admin code আগেই লেখা আছে; শুধু button নেই।

**Questions / প্রশ্ন.**
- *Backend:* When does the automatic path NOT fire (for example deposit unpaid when the report is approved), so that the office would need the manual button? / কোন অবস্থায় automatic পথ কাজ করে না (যেমন report approve-এর সময় deposit বাকি), যাতে অফিসের হাতে button লাগবে?
- *UI:* If it is needed, where does the button go: the quote page, the visit report, or the repair visit? / লাগলে button কোথায় যাবে: quote page, visit report, নাকি repair visit-এ?

**If we do nothing / কিছু না করলে.**
Normal repairs work through the automatic path. Only the unusual case (automatic did not fire) would need a developer.
সাধারণ repair automatic পথেই চলে। শুধু অস্বাভাবিক অবস্থায় (automatic কাজ করেনি) developer লাগবে।

**How it would be built / কীভাবে বানানো হবে.** Work: small. / কাজ: ছোট।
On the admin repair quote page, show "Issue balance invoice" when the quote is accepted and deposit-invoiced. Let the office pick the completed repair visit, call the endpoint, refresh the invoice list.
Admin-এর repair quote page-এ quote accepted ও deposit invoiced হলে "Issue balance invoice" দেখানো। অফিস সম্পন্ন repair visit বাছবে, endpoint call হবে, invoice তালিকা refresh হবে।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [07](tasks/07-sales.md) row #7, the Notes bullet about `repairVisitId`, tests E07-07 and F07-04. Contract: [endpoints.md](endpoints.md) line 125; [api-spec.yaml](../04-architecture/api-spec.yaml) line 5928. Backend: `routes/sales.routes.js` 33, `services/sales.service.js` `issueRepairBalance` 494 and `autoIssueRepairBalance` about 524. Admin code: `redux/features/quotes/quotesApi.ts` line 51.

**Status 2026-11-29: BUILT.** The admin quote page shows 'Issue balance invoice' on an accepted repair quote whose deposit is invoiced. A window lists the pool's completed repair visits that belong to the quote and the office picks one. Needs the owner's browser test (task 07, E07-07, F07-04).

**Answer / উত্তর:** 2026-12-03, backend developer: a repair is billed 50 percent deposit and 50 percent at the end; the manual route for the balance is `POST /quotes/:id/repair-balance` (what we call). The developer also named `POST /invoices`, which creates a plain invoice and is not the repair-balance step. Built; browser test pending.

---

<a id="d-04"></a>
## D-04. Apply the free extra visit by hand / Free extra visit হাতে apply করা

*Endpoint: `POST /visits/:id/complimentary-entitlement`*

**What is going on / ব্যাপারটা কী.**
Each pool gets one free extra visit per contract year. Normally the backend applies it by itself when an extra or emergency visit report is approved. The manual endpoint does the same thing on request, with no button. (Reading the allowance is already wired: Customer page, Pools tab, "Extra visits".)
প্রতি contract বছরে প্রতিটি pool একটি free extra visit পায়। Extra বা emergency visit report approve হলে backend সাধারণত নিজেই এটা apply করে। হাতের endpoint অনুরোধে একই কাজ করে, কিন্তু button নেই। (Allowance পড়ার অংশ আগেই wired: Customer page, Pools tab, "Extra visits"।)

**Why we did not build it / কেন বানাইনি.**
It needs a button on a visit, and no design has one. It only becomes necessary if the office turns automatic mode off in Business Policies (task 12).
এর জন্য visit-এ একটা button লাগে, আর কোনো design-এ নেই। অফিস Business Policies-এ (task 12) automatic mode বন্ধ করলে তবেই এটা জরুরি হয়ে ওঠে।

**Questions / প্রশ্ন.**
- *UI:* Where does "Apply free extra visit" go: the visit drawer on the Schedule board, or the visit report? / "Apply free extra visit" কোথায় যাবে: Schedule board-এর visit drawer-এ, নাকি visit report-এ?
- *Backend / Owner:* Will the office ever use manual mode, or is automatic the only mode we support? / অফিস কি কখনো manual mode ব্যবহার করবে, নাকি শুধু automatic-ই আমরা সমর্থন করব?

**If we do nothing / কিছু না করলে.**
Fine as long as automatic mode stays on. If someone turns it off, nobody can apply the free visit from the UI.
Automatic mode চালু থাকলে ঠিক আছে। কেউ বন্ধ করলে UI থেকে আর free visit apply করা যাবে না।

**How it would be built / কীভাবে বানানো হবে.** Work: small. / কাজ: ছোট।
A button in the visit drawer, shown only for completed extra visits. It calls the endpoint and refreshes the "Extra visits" tab. The backend refuses with a clear message (`Completed extra visit required`) if the visit does not qualify, and we show that message.
Visit drawer-এ একটা button, শুধু সম্পন্ন extra visit-এ দেখানো হবে। Endpoint call করবে আর "Extra visits" tab refresh করবে। Visit যোগ্য না হলে backend পরিষ্কার বার্তা (`Completed extra visit required`) দিয়ে মানা করে, আমরা সেই বার্তাই দেখাব।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [08](tasks/08-billing.md) row #16 and test E08-16. Policy side: task [12](tasks/12-administration.md) (Business Policies, `complimentaryExtraVisitPolicy`). Contract: [endpoints.md](endpoints.md) line 158; [api-spec.yaml](../04-architecture/api-spec.yaml) line 8032. Backend: `routes/billing.routes.js` 10, `services/billing.service.js` `complimentaryVisitStatus` 551 and `applyExtraVisitAllowance` 574.

**Status 2026-12-03: BUILT, narrowed to Extra only (Q-22).** The Schedule visit drawer shows 'Apply free extra visit' for completed Extra visits only; Emergency is hidden because the default policy refuses it. Whether Emergency should also qualify is the client's business decision (backend developer, 2026-12-03); nothing changes in the frontend until the client confirms. (First built 2026-11-29 for Extra and Emergency.) The message says whether the free visit was used or a pending charge was queued. Needs the owner's browser test (task 08, E08-16).

**Answer / উত্তর:** 2026-12-03, backend developer (Q-22): the free visit applies to `EXTRA` visits only, and whether Emergency should qualify is the client's business decision. Done: the button shows only on completed Extra visits. Nothing changes for Emergency until the client confirms.

---

<a id="d-05"></a>
## D-05. Office adds a document to a customer / অফিস গ্রাহকের document যোগ করা

*Endpoint: `POST /documents`*

**What is going on / ব্যাপারটা কী.**
Customers can see their documents on the website (that part is wired). But there is no screen for the office to add one, such as a manual, a warranty or a certificate. Documents that show up today come from other flows (contracts, invoices, reports).
গ্রাহক website-এ নিজের document দেখতে পান (সেই অংশ wired)। কিন্তু অফিসের কাছে document যোগ করার, যেমন manual, warranty বা certificate, কোনো screen নেই। এখন যে document দেখা যায় সেগুলো অন্য flow থেকে আসে (contract, invoice, report)।

**Questions / প্রশ্ন.**
- *UI:* Where does "Add document" go: the Customer page, the Pool, or an Equipment row? / "Add document" কোথায় যাবে: Customer page, Pool, নাকি Equipment row-তে?
- *Backend:* Which `kind` values are valid, and what does `visibility` change for the customer? / কোন `kind` মান বৈধ, আর `visibility` গ্রাহকের জন্য কী বদলায়?

**If we do nothing / কিছু না করলে.**
The office cannot attach a custom document. Contract, invoice and report documents keep working.
অফিস নিজের মতো করে document জুড়তে পারবে না। Contract, invoice ও report-এর document চলতে থাকবে।

**How it would be built / কীভাবে বানানো হবে.** Work: small to medium. / কাজ: ছোট থেকে মাঝারি।
An "Add document" window: upload the file (`POST /uploads`), fill in kind, title and who can see it, then `POST /documents` with the file's URL. The linked pool, equipment, contract and visit must all belong to the same pool (the backend checks and returns an error if not).
"Add document" window: ফাইল upload (`POST /uploads`), kind, title আর কে দেখতে পাবে সেটা পূরণ, তারপর ফাইলের URL দিয়ে `POST /documents`। যুক্ত pool, equipment, contract ও visit সবই একই pool-এর হতে হবে (না হলে backend error দেয়)।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [06](tasks/06-pools.md) row #12, the Notes bullet "No screen creates a `/pools` or `/documents` record", test E06-12. Contract: [endpoints.md](endpoints.md) line 112; [api-spec.yaml](../04-architecture/api-spec.yaml) line 4437. Backend: `routes/pools.routes.js` 12, `services/pools.service.js` `createDocument` 651, `middleware/workflow-validation.js` `createDocument` 401. The wired list call: website `DocumentsServiceApi.ts` line 23.

**Status 2026-11-29: BUILT (one placement chosen).** Customer page > Pools tab > each pool now has a 'Documents' sub-tab with the list and an 'Add document' window (file, title, kind, who can see it, optional equipment). It is on the pool because the backend ties a document to a pool. If the designer wants it somewhere else, only the placement changes. Needs the owner's browser test (task 06, E06-12).

**Answer / উত্তর:** 2026-12-03, backend developer: `POST /documents` is for the office; kinds `MANUAL, WARRANTY, CERTIFICATE, REPORT, CONTRACT, INVOICE, OTHER` (stated by the developer, not checked in the code); upload the file first with `POST /uploads`. Placement (pool Documents tab) is built; no designer has asked for another place.

---

<a id="d-06"></a>
## D-06. Office opens a request for a customer / অফিস গ্রাহকের হয়ে request খোলা

*Endpoint: `POST /service-requests` (admin side)*

**What is going on / ব্যাপারটা কী.**
Customers open their own requests on the website (wired). The admin Requests page has no "New request" button. A customer who phones in with a problem cannot be entered by the office.
গ্রাহক website-এ নিজের request খোলেন (wired)। Admin-এর Requests page-এ "New request" button নেই। ফোনে সমস্যা জানানো গ্রাহকের request অফিস ঢোকাতে পারে না।

**Questions / প্রশ্ন.**
- *Owner:* Should the office open requests on a customer's behalf? / অফিস কি গ্রাহকের হয়ে request খুলবে?
- *UI:* If yes, where do the buttons go (Requests page, Customer page)? / হ্যাঁ হলে button কোথায় যাবে (Requests page, Customer page)?

**If we do nothing / কিছু না করলে.**
The office has to ask the customer to open the request on the website, or ask a developer.
অফিসকে গ্রাহককে বলতে হবে website-এ নিজে request খুলতে, বা developer-কে বলতে হবে।

**How it would be built / কীভাবে বানানো হবে.** Work: small. / কাজ: ছোট।
A "New request" button on the Requests page: choose the customer's pool, kind, urgency and description, then `POST /service-requests`. The backend already accepts the office calling it (it has no role guard).
Requests page-এ "New request" button: গ্রাহকের pool, kind, urgency ও description বাছাই, তারপর `POST /service-requests`। Backend-এ অফিসের call আগেই চলে (role guard নেই)।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [10](tasks/10-service-requests.md) Notes bullet "Admin `createRequest`". Contract: [endpoints.md](endpoints.md) line 191 (marked `WEB`); [api-spec.yaml](../04-architecture/api-spec.yaml) line 9773. Backend: `services/requests.service.js` `createRequest` line 51.

**Status 2026-11-29: BUILT.** The admin Requests page has a 'New request' button. The office searches the customer's pool, picks what they need and the urgency, and writes the description. Urgent and emergency requests also open an emergency. Needs the owner's browser test (task 10).

**Answer / উত্তর:** 2026-12-03, backend developer: the office may call `POST /service-requests` with a `poolId`; the customer is taken from the pool. Built; browser test pending.

---

<a id="d-07"></a>
## D-07. Send a quote on its own / Quote আলাদা করে পাঠানো

*Endpoint: `POST /quotes/:id/send`*

**What is going on / ব্যাপারটা কী.**
When the office prices a quote and presses "Send to customer", the screen calls `PATCH /quotes/:id/price` with `send: true`, and the backend sends it in the same step. The separate send endpoint is never called. "Remind" already covers a quote that was sent.
অফিস quote-এর দাম ঠিক করে "Send to customer" চাপলে screen `PATCH /quotes/:id/price` call করে `send: true` দিয়ে, আর backend একই ধাপে পাঠিয়ে দেয়। আলাদা send endpoint কখনো call হয় না। পাঠানো quote-এর জন্য "Remind" আছে।

**Question / প্রশ্ন.**
- *Backend:* Is there a case where a priced quote stays as a draft and needs a separate send? If not, we need to do nothing. / এমন কোনো অবস্থা আছে কি যেখানে দাম দেওয়া quote draft থেকে যায় আর আলাদা send লাগে? না থাকলে আমাদের কিছু করার নেই।

**If we do nothing / কিছু না করলে.** Nothing. / কিছুই না।

**How it would be built (only if needed) / কীভাবে বানানো হবে (শুধু লাগলে).** Work: very small. A "Send" button on a priced draft quote. / কাজ: খুবই ছোট। দাম দেওয়া draft quote-এ একটা "Send" button।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [07](tasks/07-sales.md) row #4, the Notes bullet on `POST /quotes/:id/send`, test E07-04. Contract: [endpoints.md](endpoints.md) line 122; [api-spec.yaml](../04-architecture/api-spec.yaml) line 5574.

**Status 2026-11-29: nothing to build.** The backend does the send inside the price step (`send: true`), so a separate button would be a duplicate. Left as is unless the backend developer names a case that needs it.

**Answer / উত্তর:** **2026-12-03, backend developer (Q-25): closed.** Pricing and sending are one action (the price call with `send: true`). `TO_PRICE` opens the pricing step; `DRAFT` is priced but not yet sent and opens the editable preview. No separate Send button.

---

<a id="d-08"></a>
## D-08. Three small gaps in the Leads page / Leads page-এর তিনটি ছোট ঘাটতি

*Endpoints: `GET /leads`, `PATCH /leads/:id`. The Leads page was built on 24 Nov 2026 and works. / Leads page ২৪ নভেম্বর ২০২৬-এ বানানো হয়েছে এবং কাজ করে।*

These three limits come from the backend, not from the page. / এই তিনটি সীমা backend থেকে আসে, page থেকে নয়।

**1. The tabs show no numbers / Tab-এ সংখ্যা নেই.**
`GET /leads` returns only the page, limit and total. The Sign-ups page shows a count on each tab because that endpoint sends counts. Leads cannot.
`GET /leads` শুধু page, limit ও total দেয়। Sign-ups page-এর প্রতিটি tab-এ সংখ্যা দেখায় কারণ ওই endpoint counts পাঠায়। Leads পারে না।
*Ask Backend:* can `counts` be added? / `counts` যোগ করা যাবে কি?
*Then UI work:* show the numbers on the tabs (small). / তারপর UI-র কাজ: tab-এ সংখ্যা দেখানো (ছোট)।

**2. An assignee cannot be removed / Assignee সরানো যায় না.**
The office can assign a lead to a staff member, but cannot un-assign it, because the backend only accepts an id (it rejects `null`).
অফিস lead কোনো staff-কে দিতে পারে, কিন্তু সরাতে পারে না, কারণ backend শুধু id নেয় (`null` ফেরত দেয়)।
*Ask Backend:* can `null` be allowed? / `null` অনুমতি দেওয়া যাবে কি?
*Then UI work:* a "Nobody" option in the assignee list (small). / তারপর UI-র কাজ: assignee তালিকায় "Nobody" option (ছোট)।

**3. Turning a lead into a customer / Lead-কে গ্রাহক বানানো.**
The backend lets us attach a `customerId` to a lead, and there is a status called "Converted". But the page has no customer picker, and nothing creates a customer from a lead. Today "Converted" is just a label the office sets by hand.
Backend lead-এ `customerId` জুড়তে দেয়, আর "Converted" নামে একটা status আছে। কিন্তু page-এ customer picker নেই, আর lead থেকে গ্রাহক তৈরি করার কিছু নেই। এখন "Converted" শুধু একটা লেবেল যা অফিস হাতে বসায়।
*Ask Owner / UI:* is "Converted" just a manual label, or should the office link the customer who signed up with the same email? / "Converted" কি শুধু হাতে বসানো লেবেল, নাকি একই email-এ সাইন-আপ করা গ্রাহকের সাথে অফিস লিঙ্ক করবে?
*If linking is wanted:* a customer picker in the lead window (medium). / লিঙ্ক চাইলে: lead window-তে customer picker (মাঝারি)।

**If we do nothing / কিছু না করলে.** The Leads page keeps working as it is. / Leads page যেমন আছে তেমনই চলবে।

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [04](tasks/04-customers.md) rows #14 and #15, the Notes bullet "Leads", tests F04-06, E04-14, E04-15. Question [Q-04](../01-discovery/qa.md) (answered). Contract: [endpoints.md](endpoints.md) lines 73 and 74; [api-spec.yaml](../04-architecture/api-spec.yaml) line 2310. Backend: `routes/customers.routes.js` 54 and 55, `services/customers.service.js` `leads` 596 and `updateLead` 599, `middleware/workflow-validation.js` `updateLead` 505. Admin code: `pages/NewCustomers/Leads/LeadsPage.tsx`, `Components/Leads/LeadDetailModal.tsx`, `redux/features/leads/leadsApi.ts`, `types/leads.type.ts`.

**Status 2026-11-29:** (1) Tab counts: BUILT on our side. The backend sends none, so each tab asks for one row of its status and reads the total (four small calls). (3) Customer picker: BUILT, the lead window searches customers and sets `customerId`. (2) Removing an assignee: NOT possible, the backend rejects `null`. Needs the owner's browser test (F04-06, F04-07).

**Answer / উত্তর:** 2026-12-03, backend developer: the lead's assignee can be set but not cleared (the validator accepts only an id); lead statuses are `NEW, CONTACTED, CONVERTED, CLOSED`. The developer offered to accept `null` (a very small change). Backend edits have been allowed since 1 Dec, so only the owner's yes is missing; then add a "Nobody" option to the assignee list. "Converted" stays a manual status; the customer picker covers linking.

---

<a id="d-09"></a>
## D-09. Customer app: screens the design leaves empty or does not have / Customer app: যে screen design-এ ফাঁকা বা নেই

*Endpoints marked `CA?` in [endpoints.md](endpoints.md): notifications list, `GET /plans`, contracts (detail, sign, PDF), quotes (list, detail, respond, repair-sign, reopen, PDF), `POST /properties`, `PATCH /properties/:id`, `POST /pools`, `PATCH /pools/:id`, service request cancel, conversations (`CUSTOMER_SUPPORT`, `AI_SUPPORT`, `ai-reply`, `handoff`). Added 30 Nov 2026.*

**What is going on / ব্যাপারটা কী.**
The customer app (`purepool_main_app`) is a 1:1 copy of the client's Flutter design. Some screens in that design are only a header with nothing inside (Contracts, My plans, Notification settings), and some buttons go nowhere (Home "Quotes", the floating chat button, tapping a request in My requests, "+ Add Pool"). The backend supports all of these. We do not invent screens (ADR-0006, ADR-0007 §5).
Customer app (`purepool_main_app`) হলো client-এর Flutter design-এর হুবহু কপি। ওই design-এ কিছু screen শুধু একটা header, ভেতরে কিছু নেই (Contracts, My plans, Notification settings), আর কিছু button কোথাও যায় না (Home-এর "Quotes", ভাসমান chat button, My requests-এ request-এ চাপ দেওয়া, "+ Add Pool")। Backend এগুলো সবই সমর্থন করে। আমরা নিজে থেকে screen বানাই না (ADR-0006, ADR-0007 §5)।

**Why it matters / কেন জরুরি.** Without Quotes and Contracts in the app, a customer must use the website to accept the installation quote and sign the contract. Without a notifications list, app notifications cannot be read anywhere.
App-এ Quotes আর Contracts না থাকলে installation quote accept আর contract sign করতে customer-কে website-এ যেতে হবে। Notification list না থাকলে app-এর notification কোথাও পড়া যাবে না।

**Question / প্রশ্ন.**
- *UI / Owner:* Will the designer add these screens (Quotes list + detail with accept/decline/sign, Contracts list + sign + PDF, My plans, Notifications list, Notification settings toggles, Request detail + cancel, Add / edit pool, Support chat)? Which ones, in what order? / designer কি এই screen-গুলো যোগ করবেন? কোনগুলো, কোন ক্রমে?

**If we do nothing / কিছু না করলে.** The app works for everything else; these actions stay website-only. / বাকি সব app-এ চলবে; এই কাজগুলো শুধু website-এ থাকবে।

**How it would be built / কীভাবে বানানো হবে.** Each screen becomes part of its task's CA track (07 quotes/contracts/plans, 02 notifications, 10 request detail, 04/06 add-edit pool, 11 chat). The website versions (tasks 07, 10, 11) show the data and actions to copy. Work: medium to large, mostly design.

**Answer / উত্তর:** **2026-11-30, owner: build them all**, matching the app's existing design exactly (the website screen is the model for data and actions). The backend's features are final from the client. / **২০২৬-১১-৩০, owner: সবগুলো বানাতে হবে**, app-এর বর্তমান design-এর সাথে হুবহু মিলিয়ে (data আর কাজের জন্য website-এর screen নমুনা)। Backend-এর feature client-এর কাছ থেকে চূড়ান্ত।
Screens to build / যে screen বানাতে হবে: Quotes (list, detail, accept / decline, repair sign, reopen, PDF) · Contracts (list, detail, sign, PDF) · My plans · Notifications list · Notification settings toggles · Request detail + cancel · Support chat (AI assistant with "talk to a human", and message your technician) from the chat button and Contact us. Add / edit pool waits for the backend answer in [D-01](#d-01) (an extra pool of an approved customer cannot be approved today). / Add / edit pool [D-01](#d-01)-এর backend উত্তরের অপেক্ষায়।

**Status 2026-12-03: BUILT 30 Nov in the customer app** (quotes, contracts, My plans, notifications, request detail and cancel, support chat, PDF download); add / edit pool stays off (D-01). Needs the owner's device test.

---

<a id="d-10"></a>
## D-10. Customer app: data the design shows but the backend does not return / Customer app: design যা দেখায় কিন্তু backend দেয় না

*Endpoints: `GET /visit-reports/:id`, `GET /pools/:id`, `GET /documents`. Added 30 Nov 2026.*

**What is going on / ব্যাপারটা কী.**
- History details: technician photo, arrival and departure time, a description per chemical, a "Recommendation" text, and "Download report" (no report PDF endpoint). / History details: technician-এর ছবি, আসা-যাওয়ার সময়, প্রতিটি chemical-এর বর্ণনা, "Recommendation", আর "Download report" (report PDF-এর endpoint নেই)।
- Home next visit: technician phone (not returned). / Home-এর next visit: technician-এর ফোন নম্বর আসে না।
- Documents and Invoices lists: file size (not returned). / Documents আর Invoices list: file size আসে না।

**Question / প্রশ্ন.**
- *Backend:* Can the customer view of the report include these fields, and is a report PDF planned? ([Q-44](../01-discovery/qa.md)) / report-এর customer view-এ এগুলো দেওয়া যাবে কি, report PDF কি আসবে?
- *UI:* If not, may the app hide these parts? / না হলে app কি এই অংশগুলো লুকিয়ে রাখতে পারে?

**If we do nothing / কিছু না করলে.** The app hides what it cannot fill (no sample values). / app যা পূরণ করতে পারে না তা লুকিয়ে রাখবে (নমুনা মান দেখাবে না)।

**Answer / উত্তর:** 2026-11-30, owner: everything the backend supports is shown. For fields the backend does not return, [Q-44](../01-discovery/qa.md) to the backend developer stays open; until then those parts stay hidden (no sample values). / Backend যা দেয় না সেগুলো Q-44-এর উত্তর না আসা পর্যন্ত লুকানো থাকবে। 2026-12-01: Q-44 answered, the backend now returns them; the History details screen shows the technician, arrival/departure, chemical descriptions, recommendation and a report PDF download (CA 09).

**Status 2026-12-03: DONE.** Q-44 was answered on 1 Dec: the backend now returns the technician (name, photo), arrival and departure times, a description per chemical and a recommendation, and a report PDF (`GET /visit-reports/:id/pdf`). The customer app shows them and has "Download report". Technician phone and file size are still not returned and stay hidden. Needs the owner's device test.

---

<a id="d-11"></a>
## D-11. Technician app: design gaps in the visit flow and quick actions / Technician app: visit flow আর quick action-এর design ঘাটতি

*Endpoints: `POST /quotes`, `POST /incidents`, `POST /pools/:poolId/corrections`, `POST /visits/:id/report`, `POST /visits/:id/complete-installation`, notifications. Added 30 Nov 2026.*

**What is going on / ব্যাপারটা কী.**
1. Request quote and Emergency ask for a **customer name as free text**; the backend needs a pool id. The design has no result list to pick from. Plan: reuse the field as a search box and show matches with the existing list style. / Request quote আর Emergency-তে customer-এর নাম লিখতে হয়; backend চায় pool id। বেছে নেওয়ার list design-এ নেই।
2. **Pool data verification** screen exists but nothing opens it; its water list has "Bromine", which the backend does not know. / Pool data verification screen আছে কিন্তু কোথাও থেকে খোলে না; তাতে "Bromine" আছে যা backend চেনে না।
3. **Chemical over the allowance**: the backend requires a reason, the design has no reason field. / অনুমোদিত পরিমাণের বেশি chemical দিলে backend কারণ চায়, design-এ কারণ লেখার জায়গা নেই।
4. **Installation visits** need a "complete installation" step after the report; the design has none. / Installation visit-এ report-এর পরে "complete installation" ধাপ লাগে; design-এ নেই।
5. No **notifications list**; the bell opens Notification settings (an empty screen). / Notification list নেই; bell চাপলে ফাঁকা Notification settings খোলে।
6. Smaller: "Weekly maintenance" text has no backend field (visits have no frequency); "reports sent back" count has no place; part "info" line has no field; the submitted dialog cannot show report flags. / ছোট বিষয়: "Weekly maintenance" লেখার field নেই; ফেরত পাঠানো report-এর count দেখানোর জায়গা নেই; part-এর "info" লাইনের field নেই; submit dialog-এ flag দেখানোর জায়গা নেই।

**Question / প্রশ্ন.**
- *UI:* Designs (or a yes to the plan in item 1) for items 1–5; where should Pool data verification be opened from (Step 0 "Confirm pool")? / ১–৫-এর design; Pool data verification কোথা থেকে খুলবে?
- *Backend:* see [Q-47](../01-discovery/qa.md) for the verification values.

**If we do nothing / কিছু না করলে.** Items 1 and 3 block real quote/incident requests and some visit reports; 2, 4 and 5 stay unused. / ১ আর ৩ না হলে quote/incident আর কিছু report পাঠানো যাবে না; ২, ৪, ৫ অব্যবহৃত থাকবে।

**Answer / উত্তর:** **2026-11-30, owner: build them**, in the technician app's existing design. / **২০২৬-১১-৩০, owner: বানাতে হবে**, technician app-এর বর্তমান design-এ।
1. Pool picker: search box + result list (existing list-tile style) for Request quote and Emergency. 2. Pool data verification opens from visit step 0 ("Confirm pool"); water types follow the backend values (Q-47). 3. A reason field in the Add Chemical sheet when the quantity is over the allowance. 4. A "Complete installation" step / button for installation visits. 5. A Notifications list (the bell opens it; Notification settings gets its toggles). 6. Small items: visit title instead of "Weekly maintenance", a "sent back" badge on Home, report flags in the submitted dialog.

**Status 2026-12-03: BUILT.** Pool picker, Pool data verification (water types as in Q-47, `BROMINE` now valid), chemical reason (shown as soon as the draft says a chemical is over its allowance, because the backend now returns `allowanceQuantity`), complete installation, notifications list, equipment status chips (Q-54), recommendation field. Needs the owner's device test.

---

<a id="d-12"></a>
## D-12. Technician app: chat gaps / Technician app: chat-এর ঘাটতি

*Endpoints: `/conversations*`, Socket.IO. Added 30 Nov 2026.*

**What is going on / ব্যাপারটা কী.** The chat design shows online/busy dots (no presence in the backend), has no "new chat" (a technician cannot list office users, so the office must start chats), and would allow image-only messages (the backend requires text). The guide's `conversation:updated` event is never sent. / Chat design-এ online/busy চিহ্ন আছে (backend-এ presence নেই), "নতুন chat" নেই (technician অফিসের লোকদের list পায় না, তাই অফিসকেই chat শুরু করতে হবে), আর শুধু ছবি পাঠানো যায় এমন ভাব (backend লেখা চায়)।

**Question / প্রশ্ন.** *Backend:* [Q-46](../01-discovery/qa.md). *UI:* may we hide the presence dots and show "Your office will start the chat" in the empty state? / presence চিহ্ন লুকিয়ে, খালি অবস্থায় "অফিস chat শুরু করবে" দেখাতে পারি কি?

**If we do nothing / কিছু না করলে.** Chat works for office-started conversations; the dots are hidden. / অফিস শুরু করা chat চলবে; চিহ্নগুলো লুকানো থাকবে।

**Answer / উত্তর:** 2026-11-30, owner: build what the backend supports (attachments with text, read ticks, live updates). Presence dots stay hidden and chats are started by the office, because the backend has no presence and no way for a technician to start one ([Q-46](../01-discovery/qa.md) open). / Backend যা সমর্থন করে তা বানানো হবে; presence আর নতুন chat backend-এ নেই, তাই Q-46-এর উত্তর পর্যন্ত লুকানো।

**Status 2026-12-03: DONE.** Q-46 was answered on 1 Dec: the backend emits `conversation:updated`, and a technician starts an office chat with `POST /conversations {}` (the app has "Message the office"). Presence dots stay hidden (the backend has no presence). Needs the owner's device test.

---

<a id="d-13"></a>
## D-13. A new technician sets the first password / নতুন technician-এর প্রথম password set করা

*Endpoints: `POST /technicians` (the invite), `POST /auth/reset-password`, `POST /auth/forgot-password`, `POST /auth/verify-reset-code`. Technician app. Added 30 Nov 2026 (owner: discuss with the backend developer first, then build).*

**What is going on / ব্যাপারটা কী.**
When the office creates a technician in the Back Office, no password is typed (the form says "They'll receive an email to set their own password"). The backend then emails a **setup code**: a 64-character token (valid 7 days) with the text *"Open the technician app, choose "Set password" and use this code"* and the raw call `POST /api/v1/auth/reset-password {"resetToken": "<code>", "newPassword": "..."}`. There is no link.
Office Back Office-এ technician বানালে password লেখা হয় না (form-এ লেখা "They'll receive an email to set their own password")। তখন backend একটা **setup code** email করে: ৬৪ অক্ষরের token (৭ দিন মেয়াদ), সাথে লেখা *"Open the technician app, choose "Set password" and use this code"* আর `POST /api/v1/auth/reset-password {"resetToken": "<code>", "newPassword": "..."}` call-টা। কোনো link নেই।

But the technician app (the Flutter design we copied) has **no "Set password" option and no place to paste a long code**. Its only password screens are Forgot password (email → **6-digit** code → new password) and Change password (needs the old password). So the email's instruction cannot be followed in the app. It is the same kind of gap as the staff invite (blocker B-02).
কিন্তু technician app-এ (যে Flutter design আমরা কপি করেছি) **"Set password" নামে কোনো option নেই, লম্বা code বসানোর জায়গাও নেই**। এর password screen শুধু Forgot password (email → **৬ অঙ্কের** code → নতুন password) আর Change password (পুরনো password লাগে)। তাই email-এর নির্দেশ app-এ মানা যায় না। Staff invite-এর (blocker B-02) মতোই একই ধরনের ফাঁক।

**A way that works today without any change / আজই কোনো পরিবর্তন ছাড়া যা কাজ করে.**
The technician account is created as approved, so **Forgot password works for it**: the technician enters the email in the app's "Forgot password", gets a normal 6-digit code by email, and sets the first password with it (we checked `requestPasswordReset` and `resetPassword` in the backend). It works but nobody tells the technician to do it, and it makes the first code in the invite email useless (a new reset code replaces it).
Technician account approved অবস্থায় তৈরি হয়, তাই **Forgot password এর জন্য কাজ করে**: technician app-এর "Forgot password"-এ email দিলে email-এ সাধারণ ৬ অঙ্কের code আসে, তা দিয়ে প্রথম password set করা যায় (backend-এর `requestPasswordReset` ও `resetPassword` পড়ে দেখেছি)। কাজ করে, কিন্তু technician-কে কেউ বলে না এটা করতে, আর invite email-এর code-টা অকেজো হয়ে যায় (নতুন reset code পুরনোটা বদলে দেয়)।

**Why we did not build it / কেন বানাইনি.**
Every real fix is a decision: a new "Set password" screen (design), or a change to the invite (backend), or giving the office a password field (admin form). We do not edit the backend (ADR-0001) and we do not invent screens for a flow the client has not approved.
প্রতিটি আসল সমাধান একটা সিদ্ধান্ত: নতুন "Set password" screen (design), বা invite বদলানো (backend), বা office-কে password-এর ঘর দেওয়া (admin form)। আমরা backend বদলাই না (ADR-0001), আর client যে flow approve করেননি তার জন্য screen বানাই না।

**Questions / প্রশ্ন.**

*Backend*
1. What did the backend developer intend with *"choose Set password"*: a screen in the technician app that takes the long setup code? Is it planned in the client's design? / *"choose Set password"* দিয়ে backend developer কী বুঝিয়েছেন: technician app-এ এমন একটা screen যেটা লম্বা setup code নেয়? এটা কি client-এর design-এ পরিকল্পিত?
2. Could the invite email carry a 6-digit code (same as Forgot password) or a link instead of the 64-character token? / Invite email-এ ৬৪ অক্ষরের token-এর বদলে ৬ অঙ্কের code (Forgot password-এর মতো) বা link দেওয়া যায় কি?
3. Is it fine to tell technicians to use "Forgot password" for the first login (change the email text), or should that be avoided? / প্রথম login-এর জন্য technician-কে "Forgot password" ব্যবহার করতে বলা (email-এর লেখা বদলে) ঠিক হবে, নাকি এড়ানো উচিত?

*UI / Owner*
4. If the app should get a "Set password" path: where does it live (a link under Sign in, or a step inside Forgot password that also accepts the long code)? Is there a design? / App-এ "Set password" path লাগলে সেটা কোথায় থাকবে (Sign in-এর নিচে link, নাকি Forgot password-এর ভেতরে এমন ধাপ যা লম্বা code-ও নেয়)? কোনো design আছে কি?
5. Or should the office type a first password in the Back Office form (the backend already accepts a `password` for testing) and hand it to the technician? / নাকি office Back Office form-এ প্রথম password লিখে technician-কে দেবে (backend `password` আগে থেকেই নেয়, testing-এর জন্য)?

**If we do nothing / কিছু না করলে.**
Nothing breaks. For our own tests we create technicians through Postman with a `password` (or use Forgot password in the app). A real technician who only reads the invite email is stuck until someone tells them to use "Forgot password".
কিছু ভাঙবে না। নিজেদের test-এ আমরা Postman-এ `password` দিয়ে technician বানাই (বা app-এর Forgot password ব্যবহার করি)। যে আসল technician শুধু invite email পড়বেন তিনি আটকে থাকবেন, যতক্ষণ না কেউ বলে দেয় "Forgot password" ব্যবহার করতে।

**How it would be built (after the answers) / কীভাবে বানানো হবে (উত্তরের পর).** Work: small to medium.
- If the email changes to a 6-digit code or a link: nothing in the app (or a deep link in `app.json`).
- If the app takes the long code: a "Set password" screen in the technician app's design (setup code, new password, confirm) calling `POST /auth/reset-password {resetToken, newPassword}` (`authApi.resetPassword` already exists), then sign-in.
- If the office types the password: a password field in the admin Create Technician modal (`POST /technicians {password}`), plus a line telling the technician to change it in Password & security.

**Where this is mentioned / কোথায় উল্লেখ আছে.** Task [01](tasks/01-authentication.md) (TA track), [qa.md](../01-discovery/qa.md) Q-51, task [05](tasks/05-team.md) (Create Technician). Backend: `services/auth.service.js` `createTechnician` (about 600 to 660), `requestPasswordReset` 236, `resetPassword` 296.

**Status 2026-12-01: RESOLVED.** The owner decided the office sets the technician's password: the admin "New technician" form has a password field and no email is sent. The 30 Nov note below is history.

**Status 2026-11-30: NOT built, waiting for the backend developer.** The technician app's forgot-password flow is wired and works with the 6-digit code; that is the only first-password path today.
**Answer / উত্তর:** **2026-12-01 (Q-51), resolved.** The admin "New technician" form has an optional password: filled, the technician signs in with it; empty, the backend uses `TECHNICIAN_DEFAULT_PASSWORD` from its `.env` (12 to 72 characters), and if that is empty it emails a setup code as before. The technician can also use the app's Forgot password (email, 6-digit code).

---

## 5. Not up for discussion / আলোচনার বিষয় নয়

The 11 technician-app endpoints (marked `TECH` in [endpoints.md](endpoints.md)) are never wired in the web apps (ADR-0004). Since 30 Nov 2026 they are wired in the technician app (ADR-0007); until its tracks are done, use their Postman requests for test data.
Technician app-এর ১১টি endpoint ([endpoints.md](endpoints.md)-এ `TECH` চিহ্নিত) web app-এ কখনো জোড়া হবে না (ADR-0004)। ৩০ নভেম্বর ২০২৬ থেকে এগুলো technician app-এ জোড়া হবে (ADR-0007); সেটা শেষ না হওয়া পর্যন্ত test data-র জন্য Postman request ব্যবহার করুন।

## 6. Which task each item belongs to / কোন item কোন task-এর

Each of these task files links back to this file. / এই task ফাইলগুলো প্রত্যেকে এই ফাইলে ফিরে লিঙ্ক করে।

| Task | Endpoint rows | Tests | Items |
|---|---|---|---|
| [04 Customers](tasks/04-customers.md) | #10, #11 (properties), #14, #15 (leads) | E04-10, E04-11, E04-14, E04-15, F04-06 | D-01, D-08 |
| [06 Pools](tasks/06-pools.md) | #1 (`POST /pools`), #12 (`POST /documents`) | E06-01, E06-12 | D-01, D-05 |
| [07 Sales](tasks/07-sales.md) | #4 (`/send`), #7 (`/repair-balance`) | E07-04, E07-07 | D-07, D-03 |
| [08 Billing](tasks/08-billing.md) | #5 (`/payment-intent`), #16 (`/complimentary-entitlement`) | E08-05, E08-16 | D-02, D-04 |
| [10 Service Requests](tasks/10-service-requests.md) | Notes: admin `createRequest` | none (website side is wired) | D-06 |
| Mobile apps, "Mobile apps" section of tasks 02, 03, 04, 05, 06, 07, 09, 10, 11 | `CA?` / `TA?` rows in [endpoints.md](endpoints.md) | CA / TA device cases | D-09, D-10, D-11, D-12 |
| [01 Authentication](tasks/01-authentication.md) (TA track) | `POST /auth/reset-password`, `POST /technicians` | TA 01-01, TA 01-02 | D-13 |

Other places with facts: [endpoints.md](endpoints.md) (who uses each endpoint; `WEB?` and `ADMIN?` mean it was never confirmed), [api-spec.yaml](../04-architecture/api-spec.yaml) (request and response examples), [qa.md](../01-discovery/qa.md) (Q-03 Stripe, Q-04 leads), [blockers.md](blockers.md) (B-01 card payments), [screens.md](../03-design/screens.md), [test-plan.md](test-plan.md).
আরও তথ্যের জায়গা: [endpoints.md](endpoints.md) (কে কোন endpoint ব্যবহার করে; `WEB?`, `ADMIN?` মানে কখনো নিশ্চিত হয়নি), [api-spec.yaml](../04-architecture/api-spec.yaml) (request ও response-এর উদাহরণ), [qa.md](../01-discovery/qa.md) (Q-03 Stripe, Q-04 leads), [blockers.md](blockers.md) (B-01 কার্ড পেমেন্ট), [screens.md](../03-design/screens.md), [test-plan.md](test-plan.md)।

## 7. Decision log / সিদ্ধান্তের খাতা

Fill this in when something is decided, so nobody has to remember. / কিছু ঠিক হলে এখানে লিখুন, যাতে কাউকে মনে রাখতে না হয়।

| ID | Date / তারিখ | Who decided / কে ঠিক করল | What was decided / কী ঠিক হল | Task created / তৈরি হওয়া task |
|---|---|---|---|---|
| D-09, D-11 | 2026-11-30 | Owner | Build every app screen the backend supports but the app lacks, in the app's exact design (see the answers above; ADR-0007 amendment) | CA / TA tracks of tasks 02, 03, 07, 09, 10, 11 |
| D-10, D-12 | 2026-11-30 | Owner | Show everything the backend supports; what the backend lacks stays hidden until Q-44 / Q-46 are answered | CA 09, TA 11 |
| D-01 | 2026-12-01 | Owner | One pool per customer for now; no add-pool button (Q-53 skipped). Reopen only if the client wants multi-pool customers and the backend names the approve step | None |
| D-02 | 2026-12-01 | Owner | Card payment in the website and the app with the backend's `clientSecret`, no RevenueCat (Q-37) | Task 08 (built; test payment left) |
| D-04 | 2026-12-03 | Backend developer, owner | Free extra visit button on Extra visits only (Q-22); Emergency is the client's decision | Task 08 (button narrowed) |
| D-07 | 2026-12-03 | Backend developer | No separate Send quote (Q-25) | None |
| D-10, D-12 | 2026-12-01 | Owner, backend | Backend added the report fields and PDF (Q-44) and the `conversation:updated` event plus technician-started office chat (Q-46) | CA 09, TA 11 (built) |
| D-13 | 2026-12-01 | Owner, backend developer | Office sets the technician's first password in the admin form, or a default password from the backend `.env`; Forgot password also works (Q-51) | Task 05 (built) |
| | | | | |

# What is still pending
# যা এখনো বাকি আছে

Updated 23 Dec 2026 (new section "Open after 23 December 2026"); before that 3 Dec 2026 (items 2, 3, 4, 8, 9, 10 brought up to date; the 1 to 3 Dec answers are recorded). / ৩ ডিসেম্বর ২০২৬ (২, ৩, ৪, ৮, ৯, ১০ নম্বর হালনাগাদ; ১ থেকে ৩ ডিসেম্বরের উত্তর লেখা হয়েছে)।

This file lists the work that is not finished yet. Endpoints that have no screen are in [need-to-discussion.md](need-to-discussion.md).
এই ফাইলে বাকি কাজের তালিকা। যে endpoint-এর screen নেই সেগুলো [need-to-discussion.md](need-to-discussion.md)-এ।

We made this list by reading the task files and searching the code. We did not open every screen by hand, so something may be missing. If you find more, add it here.
আমরা task file পড়ে আর code খুঁজে এই তালিকা বানিয়েছি। প্রতিটি screen হাতে দেখিনি, তাই কিছু বাদ থাকতে পারে। আরও পেলে এখানে যোগ করুন।

## Open after 23 December 2026 / ২৩ ডিসেম্বর ২০২৬-এর পর যা বাকি

Saved at the owner's request so it can be picked up later. Source: the client messages of 23 Dec (`01-discovery/notes.md`, items A–J) and the questions sent back (`01-discovery/qa.md`, Q-65–Q-70). Everything else from those messages is built and tested (see `changelog.md`, 2026-12-23).

**Waiting for the client's answers (Q-65 to Q-70, sent 23 Dec):**

| # | What / কী | Why it waits / কেন বাকি |
|---|---|---|
| P1 | Schedule every visit as soon as the plan is paid: installation and all maintenance visits, with the technician and the pool cleaner ("piscinero") (item C) | **Done 23 Dec** (see `changelog.md` 2026-12-23, "P1–P3"). Not live until deployed; the technician app still needs a device check after the owner builds it. |
| P2 | Warranty tab: report a machine fault with photos and a description (item A) | **Done 23 Dec** (see `changelog.md` 2026-12-23, "P1–P3"). Not live until deployed; the technician app still needs a device check after the owner builds it. |
| P3 | Split payments ("Pagos fraccionados") (item G) | **Done 23 Dec** (see `changelog.md` 2026-12-23, "P1–P3"). Not live until deployed; the technician app still needs a device check after the owner builds it. |
| P4 | Apple Pay (item H) | Not code: the client registers the website domain in their Stripe account (Settings → Payment methods → Apple Pay). Bancontact/EPS can be switched off there (Q-70) |

**Waiting for the owner / Owner-এর কাছ থেকে লাগবে:**

| # | What / কী | Why it waits / কেন বাকি |
|---|---|---|
| P5 | Customer APK crashes on opening (item D) | The APK file is needed (install it on the emulator and read the crash log; no build) |
| P6 | Website "Madrid" content, in about 25 files: footer address "Calle de Velázquez 94, Madrid", help center "Madrid Office", "24/7 Madrid Dispatch", SEO text | The company is in Alicante. Which address or area should it say: Benissa (registered office, Calle els Riberers 1, 03720), Alcoi (client's documents, Plaça Espanya 1, 03801), or just "Alicante"? The client sees this first |
| P7 | Customer app Contact us: the office name and address are still placeholders ("Pure Pool Services S.L., Paseo de la Castellana 200, Madrid") | Same question as P6 (`purepool_main_app/src/features/profile/data.ts`) |
| P8 | Enter the 5 plans and their prices (item F): Balance, Infinity, Smart Check, Oasis Service, First In Line | The data is in `notes.md` (23 Dec, item F). Enter it in the admin after deploy. Owner or Claude? When entering them, also set each plan's **instalment price** (split table in `notes.md`) and the **months** of each calendar period (Terms and costs). |
| P9 | "Nichito" SMS Outbox screenshot (item J) | Probably from another project, sent by mistake. Owner to confirm |

**After the deploy / Deploy-এর পর:**

| # | What / কী | Why it waits / কেন বাকি |
|---|---|---|
| P10 | Live Company details email | The saved live value keeps the old email until it is changed in Administration › Business policies › Company details (PDFs print it) |
| P11 | New APKs for both apps (keyboard fix, contact details, visit day) | The owner builds them. The technician app's keyboard fix was not run on the emulator (no technician APK installed) |
| P12 | Live check: real data, a real Stripe payment, WhatsApp on a phone | Possible only on the live system |

Nothing from 22–23 Dec is committed or deployed yet. The client is still testing the old live version.

## Quick list / সংক্ষেপে

| # | Problem / সমস্যা | Can we start now? / এখন শুরু করা যায়? |
|---|---|---|
| [1](#r-01) | Admin bell shows fake notifications / Admin bell-এ নকল notification | **Built 29 Nov**, needs the owner's test / বানানো হয়েছে |
| [2](#r-02) | Help Center shows made-up phone numbers and FAQ / Help Center-এ বানানো ফোন নম্বর ও FAQ | Parked: owner said keep the dummy text for now (Q-43) / স্থগিত: owner বলেছেন এখন dummy লেখাই থাকুক |
| [3](#r-03) | New staff cannot accept an invite by link / নতুন staff link দিয়ে invite accept করতে পারে না | **Done 1 Dec** (page and email link) |
| [4](#r-04) | 3 website pages not built / ৩টি website page বানানো হয়নি | **Done 1 Dec** (built), owner's test pending |
| [5](#r-05) | Tasks 04 to 12 are not tested yet / Task 04 থেকে 12 test হয়নি | Waiting for the owner / Owner-এর অপেক্ষায় |
| [6](#r-06) | Task 02: 2 test cases not run / Task 02-এর ২টি test চালানো হয়নি | **Yes** / হ্যাঁ |
| [7](#r-07) | Two small checks not done / ২টি ছোট check বাকি | Later, during tests / পরে, test-এর সময় |
| [8](#r-08) | Things blocked by others / অন্যের কারণে আটকে আছে | Mostly closed; see the table / বেশিরভাগ বন্ধ, table দেখুন |
| [9](#r-09) | Questions nobody answered / যে প্রশ্নের উত্তর আসেনি | Almost all answered; see the list / প্রায় সবই উত্তর পেয়েছে |
| [10](#r-10) | The two mobile apps / দুটি mobile app | **Built 30 Nov to 1 Dec**, waiting for the owner's device tests |

---

<a id="r-01"></a>
## 1. Admin bell shows fake notifications / Admin bell-এ নকল notification

**Problem / সমস্যা.**
The bell at the top of the admin dashboard shows 3 notifications that are typed in the code: "New verification pending", "Dispute opened", "Payment failed". They never change and always say "3 unread". They are left over from an old project.
Admin dashboard-এর উপরের bell-এ ৩টি notification দেখায় যেগুলো code-এ লেখা: "New verification pending", "Dispute opened", "Payment failed"। এগুলো কখনো বদলায় না, সবসময় "3 unread" লেখা থাকে। পুরনো প্রজেক্টের জিনিস।

**Why it is wrong / কেন ভুল.**
Our rule says a finished screen must never show sample data. Also, this is where staff should see new sign-ups and requests.
আমাদের নিয়ম: শেষ হওয়া screen-এ নমুনা data থাকবে না। আর staff এখানেই নতুন sign-up ও request দেখবেন।

**Our earlier mistake / আমাদের আগের ভুল.**
In task 11 we wrote "there is no endpoint for the admin bell". That was wrong. The backend already sends notifications to every office user, and `GET /notifications` returns the signed-in user's own list. So the admin can use the same endpoints as the website. We fixed that note in the changelog and in task 11.
Task 11-এ আমরা লিখেছিলাম "admin bell-এর endpoint নেই"। কথাটা ভুল ছিল। Backend প্রতিটি office user-কে notification পাঠায়, আর `GET /notifications` সাইন-ইন করা ব্যক্তির নিজের তালিকা দেয়। তাই website-এর মতো admin-ও একই endpoint ব্যবহার করতে পারে। Changelog ও task 11-এ লেখাটা শুধরে দিয়েছি।

**What to do / কী করতে হবে.** (small work / ছোট কাজ)
1. Delete the fake list. / নকল তালিকা মুছে ফেলা।
2. Show the real unread count and the real list, with loading, empty and error states. / আসল unread সংখ্যা ও আসল তালিকা দেখানো, loading, empty, error অবস্থাসহ।
3. Click on a notification marks it read and opens the related page. Add "Mark all as read". / Notification-এ click করলে read হবে ও সংশ্লিষ্ট page খুলবে। "Mark all as read" যোগ করা।
4. When a new notification arrives live, refresh the list. The admin app already shows a toast for it. / নতুন notification লাইভ এলে তালিকা refresh করা। Admin app আগেই toast দেখায়।

The website already has a working bell we can copy: `NotificationBell.tsx`.
Website-এ কাজ করা bell আছে যেটা দেখে বানানো যায়: `NotificationBell.tsx`।

**How to test / Test.** Submit the home contact form on the website. A new lead notifies the office. The admin bell count goes up. Click it and it opens. "Mark all as read" makes it 0.
Website-এর home contact form জমা দিন। নতুন lead অফিসকে notify করে। Admin bell-এর সংখ্যা বাড়ে। Click করলে খোলে। "Mark all as read" দিলে ০ হয়।

**Needs a decision? / সিদ্ধান্ত লাগবে?** No. / না।

**Files / ফাইল.** Admin `src/Components/Layout/Topbar.tsx` lines 8 to 34. Backend: `services/shared/activity.js` (`notifyOffice`), `services/support.service.js` (`notifications`).

**Status / অবস্থা:** BUILT 29 Nov 2026, awaiting the owner's browser test. The fake list and the hardcoded "4" are gone. `Components/Layout/NotificationBell.tsx` uses `GET /notifications/unread-count` (polled every minute and refreshed live by the socket `notification:new` event), `GET /notifications` (when the panel opens), `PATCH /notifications/:id/read` and `POST /notifications/read-all`, with loading, empty and error states. Clicking a notification marks it read and opens the page for its `resourceType` (Quote, Signup, Lead, Incident, ServiceRequest, PoolCorrection, Contract, Invoice, PendingCharge, Visit). Test as written above. / ২৯ নভেম্বর ২০২৬-এ বানানো হয়েছে, owner-এর browser test-এর অপেক্ষায়।

---

<a id="r-02"></a>
## 2. Help Center shows made-up phone numbers and FAQ / Help Center-এ বানানো ফোন নম্বর ও FAQ

**Problem / সমস্যা.**
The website Help Center shows text that nobody confirmed:
- Phone numbers: hotline `+34 910 000 000`, customer service `+34 910 123 456`, WhatsApp `+34 600 123 456`. Email `support@purepool.es`.
- Address "Calle de Velázquez 45, Madrid" and opening hours.
- 6 FAQ answers with promises, like "technicians arrive in 60 to 90 minutes" and "2 to 5 year warranty".
Website-এর Help Center-এ এমন লেখা আছে যা কেউ নিশ্চিত করেনি:
- ফোন নম্বর: hotline `+34 910 000 000`, customer service `+34 910 123 456`, WhatsApp `+34 600 123 456`। Email `support@purepool.es`।
- ঠিকানা "Calle de Velázquez 45, Madrid" ও খোলার সময়।
- ৬টি FAQ-এর উত্তর যেখানে প্রতিশ্রুতি আছে, যেমন "technician ৬০ থেকে ৯০ মিনিটে পৌঁছায়" ও "২ থেকে ৫ বছরের warranty"।

**Why it matters / কেন গুরুত্বপূর্ণ.**
A customer with an emergency may call that number. A wrong number or a promise the company cannot keep is a real business problem.
জরুরি অবস্থায় গ্রাহক ওই নম্বরে ফোন করতে পারেন। ভুল নম্বর বা কোম্পানি রাখতে পারবে না এমন প্রতিশ্রুতি আসল ব্যবসার সমস্যা।

**Why we did not fix it ourselves / কেন আমরা নিজে ঠিক করিনি.**
The backend has no endpoint for this, and only the company knows the real numbers and terms. We cannot guess them.
এর জন্য backend-এ কোনো endpoint নেই, আর আসল নম্বর ও শর্ত শুধু কোম্পানি জানে। আমরা আন্দাজ করতে পারি না।

**What we need from the owner / Owner-এর কাছ থেকে কী লাগবে.**
1. The real hotline, customer service number, WhatsApp, email, address and opening hours. / আসল hotline, customer service নম্বর, WhatsApp, email, ঠিকানা ও খোলার সময়।
2. Which FAQ answers are true, or should we remove the FAQ? / কোন FAQ উত্তর সত্যি, নাকি FAQ সরিয়ে দেব?

**What to do after that / তারপর কী করতে হবে.** (small work / ছোট কাজ)
Put the real information in one static file and delete the made-up text. If the owner does not know yet, hide the numbers and the FAQ instead of showing wrong ones. The contact form on the same page already works.
আসল তথ্য একটি static ফাইলে রাখা ও বানানো লেখা মুছে ফেলা। Owner এখনো না জানলে ভুল তথ্য দেখানোর বদলে নম্বর ও FAQ লুকিয়ে রাখা। একই page-এর contact form আগেই কাজ করে।

**Files / ফাইল.** `src/service/HelpCenterService/HelpCenterServiceApi.ts` (`EMERGENCY_INFO` and `MOCK_HELP_FAQS`). Question Q-11 in `qa.md`.

**Status / অবস্থা:** PARKED 1 Dec (Q-43, owner: skip for now, keep the dummy text). The made-up numbers and FAQ are still in the website and both apps, so they **must be replaced with the client's real contact details, FAQ, Terms and Privacy text before go-live**. The contact form now always posts a public lead (`POST /public/leads`) and the office gets an email. / স্থগিত: owner বলেছেন এখন dummy লেখা থাকুক। Go-live-এর আগে আসল তথ্য বসাতেই হবে।

---

<a id="r-03"></a>
## 3. New staff cannot accept an invite / নতুন staff invite accept করতে পারে না

**Problem / সমস্যা.**
An admin can invite a new staff member. The backend emails them a token (valid for 48 hours), not a link. To finish, they must send the token and a new password to `POST /staff/accept-invite`. There is no page for this in either app. Today it works only through Postman.
Admin নতুন staff-কে invite করতে পারেন। Backend email-এ একটি token পাঠায় (৪৮ ঘণ্টা বৈধ), link নয়। শেষ করতে token ও নতুন password `POST /staff/accept-invite`-এ পাঠাতে হয়। কোনো app-এ এর page নেই। এখন শুধু Postman দিয়ে হয়।

**Why it matters / কেন গুরুত্বপূর্ণ.**
A real new staff member cannot join without a developer's help.
আসল নতুন staff developer-এর সাহায্য ছাড়া যোগ দিতে পারেন না।

**Questions / প্রশ্ন.**
- Backend: can the email contain a real link, like `<admin URL>/accept-invite?token=...`? / Email-এ কি আসল link থাকতে পারে?
- Backend: this password needs 12 characters, other passwords need 10. Is that on purpose? (Q-35) / এই password-এ ১২ অক্ষর লাগে, অন্যগুলোতে ১০। ইচ্ছাকৃত?
- Owner: build the page now, even before the link is in the email? / Email-এ link আসার আগেই কি page বানানো হবে?

**What to do / কী করতে হবে.** (small work / ছোট কাজ)
Build an admin page `/accept-invite`. It reads the token from the URL (or lets the person paste it), asks for a new password (12 to 72 characters) twice, calls the endpoint, and then sends the person to sign in. If it fails (expired, already used), show the backend message.
Admin-এ `/accept-invite` page বানানো। URL থেকে token পড়বে (বা কেউ paste করতে পারবে), নতুন password দুইবার চাইবে (১২ থেকে ৭২ অক্ষর), endpoint call করবে, তারপর sign-in-এ পাঠাবে। ব্যর্থ হলে (মেয়াদ শেষ, আগেই ব্যবহৃত) backend-এর বার্তা দেখাবে।

**Files / ফাইল.** `blockers.md` B-02, `qa.md` Q-08 and Q-35, task 05. Backend `routes/auth.routes.js` line 47.

**Correction 29 Nov 2026:** the admin page already exists, built in task 05: `pure_pool_backoffice_admin_dashboard/src/pages/Auth/AcceptInvite.tsx`, route `/staff/accept-invite` (the original text above is out of date). What is still open is only the backend side: the email carries a raw token, not a link (B-02, Q-08), so the person must paste the token. / সংশোধন: Admin page আগেই আছে (task 05), উপরের লেখা পুরনো। এখনো খোলা শুধু backend-এর দিক: email-এ link নয়, raw token আসে।

**Status / অবস্থা:** DONE 1 Dec. The page is public at `/accept-invite` (also `/staff/accept-invite`); the invite email now links to `<ADMIN_URL>/accept-invite?token=...` (backend env `ADMIN_URL`; without it the old raw-token text is sent); the password rule is 12 to 72 characters everywhere (Q-35). Set `ADMIN_URL` to the live admin address at deploy time. Needs the owner's test. / ১ ডিসেম্বর শেষ। Deploy-এর সময় `ADMIN_URL` live admin ঠিকানায় বসাতে হবে।

---

<a id="r-04"></a>
## 4. Three website pages not built / ৩টি website page বানানো হয়নি

**Problem / সমস্যা.**
The backend notes mention three website pages that were never built: `/contact`, `/contracts-renewals` and `/equipment-manuals-warranties`.
Backend-এর notes-এ ৩টি website page-এর কথা আছে যা কখনো বানানো হয়নি: `/contact`, `/contracts-renewals`, `/equipment-manuals-warranties`।

**Our opinion / আমাদের মত.**
They may not be needed any more, because other pages now do the same job:
- `/contact`: the Help Center already has a working contact form.
- `/contracts-renewals`: the website already has `/contracts`.
- `/equipment-manuals-warranties`: the website already has `/documents`. But the office has no way to add manuals yet (see D-05 in need-to-discussion.md), so this page would be empty.
এগুলো হয়তো আর লাগবে না, কারণ অন্য page এখন একই কাজ করে:
- `/contact`: Help Center-এ কাজ করা contact form আছে।
- `/contracts-renewals`: Website-এ `/contracts` আছে।
- `/equipment-manuals-warranties`: Website-এ `/documents` আছে। কিন্তু অফিসের manual যোগ করার উপায় এখনো নেই (need-to-discussion.md-এর D-05 দেখুন), তাই এই page ফাঁকা থাকত।

**Question for the owner / Owner-কে প্রশ্ন.** Do you still want these three pages? Is there a design for them? / এই তিনটি page কি এখনো চান? এদের design আছে কি?

**If we do nothing / কিছু না করলে.** Nothing breaks. / কিছু ভাঙে না।

**Status / অবস্থা:** DONE 1 Dec (Q-13: the backend supports what these pages show, so all three were built, plus `/notifications` and `/messages`). `/contracts-renewals` is a read-only view over `GET /contracts` because customers have no renewal endpoint. Static gates pass; not browser tested. / ১ ডিসেম্বর শেষ। Browser test বাকি।

---

<a id="r-05"></a>
## 5. Tasks 04 to 12 are not tested yet / Task 04 থেকে 12 test হয়নি

**Problem / সমস্যা.**
Tasks 00 to 03 are finished and have a report. Tasks 04 to 12 are built and pass the type check and build, but the owner has not tested them in the browser yet. So they are not marked Done and have no report.
Task 00 থেকে 03 শেষ ও report আছে। Task 04 থেকে 12 বানানো এবং type check ও build পাশ করেছে, কিন্তু owner এখনো browser-এ test করেননি। তাই Done নয়, আর report নেই।

| Task | Built / বানানো |
|---|---|
| 04 Customers (and the new Leads page) | 23 Nov |
| 05 Team | 23 Nov |
| 06 Pools | 23 Nov |
| 07 Sales | 23 Nov |
| 08 Billing | 24 Nov |
| 09 Field Operations | 24 Nov |
| 10 Service Requests | 24 Nov |
| 11 Support and AI | 24 Nov |
| 12 Administration | 24 Nov |

**Best order / সবচেয়ে ভালো ক্রম.**
Test in this order, 04 to 12. Later tasks use data from earlier ones. For example, approving a sign-up (04) creates the installation quote that task 07 prices, and paying that invoice (08) creates the job shown in task 09.
এই ক্রমে test করুন, 04 থেকে 12। পরের task আগের task-এর data ব্যবহার করে। যেমন sign-up approve (04) করলে installation quote হয় যা task 07-এ দাম হয়, আর সেই invoice পরিশোধ (08) করলে job হয় যা task 09-এ দেখা যায়।

**What happens / কীভাবে হবে.**
1. We give you a short checklist for one task. / আমরা একটি task-এর ছোট checklist দিই।
2. You run it and tell us pass or fail for each step. / আপনি চালিয়ে প্রতিটি ধাপের pass বা fail জানান।
3. We write the report and mark the task Done. / আমরা report লিখি ও task Done করি।

**Status / অবস্থা:** Tell us which task to start with. / কোন task দিয়ে শুরু করব জানান।

---

<a id="r-06"></a>
## 6. Task 02: two test cases not run / Task 02-এর ২টি test চালানো হয়নি

**Problem / সমস্যা.**
Task 02 was closed as "Done with known gaps" (15 of 17 passed). These were skipped because no page needed them at that time:
- **F02-00 and F02-02:** a customer whose account is still waiting for approval opens a restricted page (like `/billing`). They should be sent to `/onboarding` or see a clear message, with no crash.
- **F02-01, second half:** after the customer submits onboarding, the admin sees them in Sign-ups.
Task 02 "Done with known gaps" হিসেবে বন্ধ হয়েছিল (১৭-র মধ্যে ১৫ পাশ)। এগুলো বাদ ছিল কারণ তখন কোনো page-এর এগুলো লাগেনি:
- **F02-00 ও F02-02:** যে গ্রাহকের account এখনো approval-এর অপেক্ষায়, তিনি restricted page (যেমন `/billing`) খুললে `/onboarding`-এ যাওয়া বা পরিষ্কার বার্তা দেখা উচিত, crash নয়।
- **F02-01-এর দ্বিতীয় অংশ:** গ্রাহক onboarding জমা দিলে admin Sign-ups-এ তাঁকে দেখেন।

**Can we test now? / এখন test করা যায়?** Yes. My Pool, Quotes, Billing and Sign-ups are now real pages. / হ্যাঁ। My Pool, Quotes, Billing ও Sign-ups এখন আসল page।

**How to test / Test.**
1. Register a new customer. Finish onboarding and submit. Do not approve them. / নতুন গ্রাহক register করুন। Onboarding শেষ করে জমা দিন। Approve করবেন না।
2. As that customer open `/billing`, `/my-pool` and `/quotes`. Expected: redirect to `/onboarding` or a clear waiting message. In the Network tab you may see `403 ACCOUNT_PENDING_REVIEW`. / ওই গ্রাহক হিসেবে `/billing`, `/my-pool`, `/quotes` খুলুন। প্রত্যাশা: `/onboarding`-এ redirect বা পরিষ্কার অপেক্ষার বার্তা। Network tab-এ `403 ACCOUNT_PENDING_REVIEW` দেখা যেতে পারে।
3. In the admin open Sign-ups. The same customer is under Waiting. / Admin-এ Sign-ups খুলুন। একই গ্রাহক Waiting-এ আছেন।

**Status / অবস্থা:** Ready to test. / Test-এর জন্য প্রস্তুত।

---

<a id="r-07"></a>
## 7. Two small checks not done / ২টি ছোট check বাকি

1. **Task 08:** after an installation invoice is paid, the contract should become active and an installation job should appear on the Schedule. How: in the admin press "Mark as paid" on the installation invoice, then open Schedule. (Card payment is not possible yet, see D-02.)
   **Task 08:** installation invoice পরিশোধ হলে contract চালু হবে ও Schedule-এ installation job দেখা যাবে। কীভাবে: Admin-এ installation invoice-এ "Mark as paid" দিন, তারপর Schedule খুলুন। (কার্ড পেমেন্ট এখনো সম্ভব নয়, D-02 দেখুন।)
2. **Task 10:** we need test emergencies, but creating them is only possible from the technician app. How: in Postman run `Report Incident` with severity `CAUTION` or `CRITICAL`. Then check the admin Emergency page and the red banner at the top.
   **Task 10:** test emergency লাগবে, কিন্তু সেগুলো শুধু technician app থেকে বানানো যায়। কীভাবে: Postman-এ `Report Incident` চালান, severity `CAUTION` বা `CRITICAL` দিয়ে। তারপর admin Emergency page ও উপরের লাল banner দেখুন।

**Status / অবস্থা:** Do these during the task tests. / Task test-এর সময় করুন।

---

<a id="r-08"></a>
## 8. Things blocked by others / অন্যের কারণে আটকে আছে

We cannot fix these ourselves. / এগুলো আমরা নিজে ঠিক করতে পারি না।

| Problem / সমস্যা | What it blocks / কী আটকায় | Who can fix / কে ঠিক করবে |
|---|---|---|
| **B-01.** Stripe: the webhook secret and the test publishable key are set (1 Dec); card payment is built in the website and the app. Left: the owner's test payment through a public webhook URL. / Webhook secret ও publishable key বসানো, card payment বানানো। বাকি: owner-এর test payment। | Nothing until the test payment passes. See D-02. / Test payment পাশ না হওয়া পর্যন্ত যাচাই হয়নি। | Owner |
| ~~**B-02.** No accept-invite page.~~ **Closed 1 Dec.** | Page and email link done, see item 3. | — |
| ~~**B-03.** Local backend background jobs on the shared database.~~ **Closed 1 Dec** (Q-01: the database is development data only and the workers stay on). At deploy time production gets its own database. | — | Owner |
| ~~**B-04.** No Figma links.~~ **Closed 1 Dec** (Q-05: one Figma file for the website and the dashboard). | — | — |
| **Old passwords and keys.** An old `.env.example` once contained the MongoDB password and Stripe, OpenAI and Gmail keys. They were removed from the file, but they should be **changed**. / পুরনো `.env.example`-এ MongoDB password ও Stripe, OpenAI, Gmail key ছিল। ফাইল থেকে সরানো হয়েছে, কিন্তু সেগুলো **বদলে ফেলা** উচিত। | Anything that was in a shared file may be exposed. This is not ours to do, we only remind. / যা কখনো shared ফাইলে ছিল তা ফাঁস হয়ে থাকতে পারে। এটা আমাদের করার নয়, আমরা শুধু মনে করাই। | Owner, Backend |

---

<a id="r-09"></a>
## 9. Questions nobody answered / যে প্রশ্নের উত্তর আসেনি

Full text is in [qa.md](../01-discovery/qa.md). When a question is answered, write the answer there and set it to `Answered`. Below is a short version and what we assumed meanwhile.
পূর্ণ লেখা [qa.md](../01-discovery/qa.md)-তে। উত্তর এলে সেখানে লিখে `Answered` করুন। নিচে সংক্ষেপে আর ততদিন আমরা কী ধরেছি।

**Update 3 Dec 2026.** Almost every question is now answered in [qa.md](../01-discovery/qa.md); the table below is the 23 Nov assumption list and is kept as history. **Still open:** only Q-07 (live backend URL; the owner will send it after the backend is deployed). Q-01 is answered: the database holds development data only, production is a separate setup, and the local workers stay on. **Waiting on the client, not on us:** real contact details, FAQ, Terms and Privacy text (Q-43, item 2), whether Emergency visits also get the free extra visit (Q-22), the water-range values (Q-36, defaults in use). / প্রায় সব প্রশ্নের উত্তর এখন qa.md-তে। নিচের table ২৩ নভেম্বরের অনুমান, ইতিহাস হিসেবে রাখা।

### Questions for the owner (history) / Owner-এর জন্য (ইতিহাস)

| Q | Question / প্রশ্ন | What we assumed / আমরা যা ধরেছি |
|---|---|---|
| Q-01 | Can the local background jobs be switched off while testing? / Test-এর সময় local background job বন্ধ করা যাবে? | Nothing changed. / কিছু বদলাইনি। |
| Q-02 | Can we remove buttons that have no backend endpoint (for example "delete customer")? / Backend endpoint নেই এমন button (যেমন "delete customer") সরানো যাবে? | We already removed them. Each task's Notes list them. Please confirm. / আমরা আগেই সরিয়েছি। প্রতিটি task-এর Notes-এ আছে। নিশ্চিত করুন। |
| Q-05 | Figma links? / Figma link? | Use the existing UI. / আগের UI-ই ধরেছি। |
| Q-06 | Is the chemical allowance formula correct? / Chemical allowance-এর সূত্র কি ঠিক? | We show what the backend returns. / Backend যা দেয় তাই দেখাই। |
| Q-07 | Which backend address do the live admin and website use? / Live admin ও website কোন backend ঠিকানা ব্যবহার করে? | We use the local backend. / আমরা local backend ব্যবহার করি। |
| Q-09 | Which roles can enter the admin dashboard? / কোন role admin dashboard-এ ঢুকতে পারবে? | ADMIN, MANAGER, BACK_OFFICE. |
| Q-10 | `/signup` and `/register`, `/billing` and `/invoices` are duplicates. Keep both? / এগুলো একই জিনিসের দুটি করে page। দুটোই রাখব? | Kept both. / দুটোই রেখেছি। |
| Q-15, Q-16 | Dark mode? Which colour for default buttons? / Dark mode চাই? Default button-এর রং কোনটা? | Not changed. / বদলাইনি। |
| Q-17 | Should the website have "Delete my account"? / Website-এ "Delete my account" থাকবে? | We built it. Task 02 says the owner agreed on 23 Nov. Please confirm so we can close it. / বানানো হয়েছে। Task 02 বলে owner ২৩ নভেম্বর রাজি ছিলেন। নিশ্চিত করুন, তাহলে বন্ধ করব। |
| Q-18 | Schedule: full page or a side drawer for a visit? / Schedule: visit-এর জন্য পূর্ণ page নাকি পাশের drawer? | Not decided. / ঠিক হয়নি। |
| Q-19 | Should address forms have a map picker? / Address form-এ map picker থাকবে? | No. Plain text address. Without map coordinates, technician distance and route suggestions are limited. / না। সাধারণ লেখা ঠিকানা। Map coordinates ছাড়া technician-এর দূরত্ব ও route সাজেশন সীমিত। |

Items 2, 3 and 4 above are also open questions (Q-11, Q-08, Q-13). / উপরের ২, ৩, ৪ নম্বরও খোলা প্রশ্ন (Q-11, Q-08, Q-13)।

### Questions for the backend team / Backend টিমের জন্য

**All answered by 3 Dec 2026** (Q-20 to Q-33, Q-35, Q-36, Q-44 to Q-47; the backend developer's PDF of 3 Dec plus the owner's overrides: Sunday = 0, use the values the code sends, keep the seeded water ranges). Original text: there were about 17 small technical questions (Q-20 to Q-33, Q-35, Q-36). Examples: what is the difference between quote `TO_PRICE` and `DRAFT`, which unit pool sizes use, and whether `CAUTION` and `HIGH` are the same severity. None of them stops us today. We chose the safest reading and wrote it in the task Notes. Full list: [qa.md](../01-discovery/qa.md), section B.
প্রায় ১৭টি ছোট technical প্রশ্ন আছে (Q-20 থেকে Q-33, Q-35, Q-36)। যেমন: quote-এর `TO_PRICE` ও `DRAFT`-এর পার্থক্য কী, pool-এর মাপ কোন এককে, `CAUTION` ও `HIGH` কি একই severity। কোনোটাই আজ আমাদের আটকাচ্ছে না। আমরা নিরাপদ ব্যাখ্যা বেছে task-এর Notes-এ লিখেছি। পূর্ণ তালিকা: [qa.md](../01-discovery/qa.md), section B।

<a id="r-10"></a>
## 10. Mobile apps not connected yet / Mobile app এখনো জোড়া হয়নি

**Status 3 Dec 2026: BUILT.** Both apps were connected to the backend on 30 Nov and 1 Dec (all tracks of tasks 00 to 12 that apply to them, see the app status board in [implementation-plan.md](implementation-plan.md)). Nothing is device tested yet: the owner runs the checklists on a phone. Open for the apps: card payment test (B-01), real contact text (item 2), the add-pool screens (parked, D-01). The text below is the original 30 Nov plan, kept as history.

**English.** `purepool_main_app` (customers) and `purepool_technician_app` (technicians) show the client's Flutter design with sample data. The plan to connect them was written on 30 Nov 2026 (ADR-0007): each task file has a "Mobile apps" section, the app status board is in [implementation-plan.md](implementation-plan.md#mobile-apps-added-2026-11-30), and device testing is in [test-plan.md](test-plan.md#mobile-apps). Start with app task 00 (fix the template API layer). Owner decisions needed along the way: Q-37 to Q-43, Q-48 to Q-50; design gaps: D-09 to D-12.

**বাংলা।** `purepool_main_app` (গ্রাহক) আর `purepool_technician_app` (technician) এখন client-এর Flutter design নমুনা data দিয়ে দেখায়। এগুলো জোড়ার পরিকল্পনা ৩০ নভেম্বর ২০২৬-এ লেখা হয়েছে (ADR-0007): প্রতিটি task file-এ "Mobile apps" অংশ, app-এর status board [implementation-plan.md](implementation-plan.md#mobile-apps-added-2026-11-30)-এ, আর phone-এ test-এর নিয়ম [test-plan.md](test-plan.md#mobile-apps)-এ। শুরু app task 00 দিয়ে (template-এর API layer ঠিক করা)। পথে owner-এর সিদ্ধান্ত লাগবে: Q-37 থেকে Q-43, Q-48 থেকে Q-50; design-এর ঘাটতি: D-09 থেকে D-12।

---

## Progress log / অগ্রগতির খাতা

Write here when something changes. / কিছু বদলালে এখানে লিখুন।

| # | Date / তারিখ | What happened / কী হল |
|---|---|---|
| 1 | 2026-11-29 | Built the admin bell (item 1) and the buttons that were missing for D-03, D-04, D-05, D-06 and two of the three Leads gaps (D-08), see [need-to-discussion.md](need-to-discussion.md) and the [changelog](changelog.md). Not built: D-01 (an extra pool cannot be approved by the office on the backend, question for the backend developer) and D-02 (no Stripe webhook secret or publishable key). Item 2 (Help Center) still needs the owner's real contact details. Admin `tsc -b` passes. |
| 2 | 2026-11-30 | Wrote the plan to connect the two mobile apps (item 10): ADR-0007, a "Mobile apps" section in every task file, the App column in endpoints.md, the app status board, device testing in the test plan, Q-37 to Q-50, D-09 to D-12. No code changed. |
| 3 | 2026-12-01 | Owner answers (Q-01 to Q-59), backend edits allowed; staff invite link, public lead email, 12-character passwords, card payment, report PDF, `conversation:updated`, pool enums; website pages `/notifications`, `/contact`, `/contracts-renewals`, `/equipment-manuals-warranties`, `/messages`. Items 3 and 4 closed; B-02, B-03, B-04 closed; see the [changelog](changelog.md). |
| 4 | 2026-12-03 | Backend developer's answers Q-20 to Q-33 and Q-36 recorded with the owner's overrides (Sunday = 0, use the code's values, keep the seeded water ranges). Free extra visit button narrowed to Extra (Q-22). Water ranges editable (Q-36). Docs brought up to date: need-to-discussion.md, remaining-work.md, implementation-plan.md, answer-sheet.md. |

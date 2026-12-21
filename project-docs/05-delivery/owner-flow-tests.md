# Owner flow tests (business order)

Created 2026-12-05 at the owner's request. Instead of going task by task (01, 02, 03 …), these tests follow the real business flow from [journeys.md](../02-product/journeys.md): sign-in → a new customer signs up → office approves → quote → contract → payment → installation → maintenance → reports → billing. One flow's output is the next flow's input, so **run them in order**. Everything is included, also what passed in the task-by-task run of 2026-12-05 (Task 01 and 02), so the whole list can be checked again from the start.

- The owner runs each flow by hand and reports Pass or Fail per line (for example "3.5 fail" with a screenshot).
- Claude then ticks the "Owner manual" column of [test-tracker.md](test-tracker.md) for the rows listed under "Tracker rows" at the end of each flow.

Surfaces: **Admin** = `localhost:5173`, **Web** = `localhost:3000`, **CA** = customer app, **TA** = technician app. On Admin and Web keep **F12 → Network** open to see the calls.

Keep in mind: `/auth` allows 40 calls per 15 minutes per IP (then 429), so don't log in and out more than needed.

---

## Flow 0 · Setup (before you start)

**Result 2026-12-05:** owner, done.

- [ ] 0.1 Backend running on `:5000`, Admin, Web and Metro (both apps, started with `-c`) running.
- [ ] 0.2 **Admin → Technicians → New technician:** name, email (an inbox you can read), **fill in a password**, leave Employee number empty. → The technician appears in the list with an auto `PT-…` number. (A duplicate Employee number gives "Record already exists".) The form has no working days or shift: every technician gets the backend default **Mon–Fri, 08:00–17:00**, so every visit in these flows must be on a weekday inside those hours.
- [ ] 0.3 Keep two email inboxes ready for new customers (temp mail is fine), plus one existing approved customer account for Flow 1.

---

## Flow 1 · Sign-in, password and profile (every app)

**Admin**
- [ ] 1.1 `/login` wrong password → "Invalid email or password", stays on the page.
- [ ] 1.2 Empty fields → form error, no API call.
- [ ] 1.3 A **customer** account on the admin login → blocked with a clear message.
- [ ] 1.4 Correct admin → `POST /auth/login` 200 → `/admin/overview` loads with no error or endless spinner.
- [ ] 1.5 Reload (F5) → still logged in.
- [ ] 1.6 F12 → Application → Cookies: delete the access token cookie → click any page → `POST /auth/refresh` 200, the page loads, no jump to login.
- [ ] 1.7 Logout → login page (`POST /auth/logout` 200). Browser Back does not show the dashboard. Typing `/admin/customers` goes to login.
- [ ] 1.8 `/forgot-password`: admin email → "Check your inbox" → wrong code shows the backend message → right code → new password page → 11 characters refused, 12 accepted → the new password logs in, the old one does not.
- [ ] 1.9 **Profile:** name, email and role are real. Change name or phone → Save → toast, stays after reload. Empty name is refused.
- [ ] 1.10 **Change password:** wrong current password → error. 11 characters refused, 12 saved. Logout → the new password logs in, the old one does not.
- [ ] 1.11 **Profile photo:** upload → `POST /uploads` 201, the photo shows and stays after reload. A non-image file (for example `.exe`) is refused.

**TA (the technician from 0.2)**
- [ ] 1.12 Wrong password → error message. Correct → Home ("No visits scheduled for today" is right, nothing is assigned yet).
- [ ] 1.13 **Remember me ticked:** force-stop the app, open it → still logged in. **Unticked:** force-stop, open → login screen.
- [ ] 1.14 **Forgot password:** email → code → new password → logs in, the old password does not. Resend shows "Sending…" and sends only once.
- [ ] 1.15 **Profile:** name and email right. Edit profile → saved, stays after reopening. Notification settings toggle → saved.
- [ ] 1.16 **Change password:** typing in the three fields loses no characters and the field does not go blank. Wrong current → error. 11 characters refused, 12 saved. The new password logs in, the old one does not.
- [ ] 1.17 **Logout** → login screen. Back does not return to Home.

**Web (existing approved customer)**
- [ ] 1.18 Home page pricing: 4 plans, **annual** prices Essential €880, Pro €2,640, Elite €4,400, Ultra €10,000 (`GET /public/plans` 200), no monthly prices.
- [ ] 1.19 `/login` wrong password → message. Correct → `/my-pool`. Reload → still logged in.
- [ ] 1.20 Delete the cookie `purepool_website_access_token` → reload → still logged in (`/auth/refresh` 200).
- [ ] 1.21 Logout → home or login. Then opening `/my-pool`, `/contracts`, `/notifications`, `/messages` → redirect to `/login?next=…`. `/contact` stays open.
- [ ] 1.22 `/forgot-password`: email → code → new password (11 refused, 12 accepted) → the **new password logs in, the old one does not**.
- [ ] 1.23 **Profile menu:** name and email right. Change name or phone → stays after reload. Change language → stays after reload. Profile photo upload → stays.
- [ ] 1.24 **Change password:** wrong current → error. 11 refused, 12 saved. The new one logs in, the old one does not.

**CA (same or another approved customer)**
- [ ] 1.25 Wrong password → toast "Invalid email or password". Correct → Home (the first call after a cold start can take up to 30 s).
- [ ] 1.26 **Remember me ticked:** force-stop, open → still logged in. **Unticked:** → login screen.
- [ ] 1.27 **Forgot password:** email → code → new password (12) → sign-in screen → the new one logs in, the old one does not. Resend shows "Sending…" and sends only once.
- [ ] 1.28 **Profile:** name and email right. Edit name → stays after reopening. Language es → fr → es → stays after restart. Notification settings (email off, on) → saved.
- [ ] 1.29 **Change password:** typing loses no characters and the field does not go blank. Wrong current → error. 11 refused, 12 saved. The new one logs in, the old one does not.
- [ ] 1.30 **Photo upload** (profile photo or a photo in support chat) → uploads with no "Network error".
- [ ] 1.31 **Log out** → confirm dialog → Welcome screen.

Tracker rows: Task 01 #2, #3, #4, #5, #6, #9, #10; Task 02 #1, #2, #3.

**Result 2026-12-05:** owner, all 31 steps passed (Admin, TA, Web, CA).

---

## Flow 2 · New customer: lead → sign up → approval (Journey 1)

**Lead (first contact, no account)**
- [ ] 2.1 **Web** (logged out): home or `/contact` form → submit → success message.
- [ ] 2.2 **Admin → Leads → New:** the lead is there. Open it, set **Contacted**, assign a staff member, write a note, Save → it moves to the Contacted tab, reload keeps it, the tab counts change.

**Sign up on Web (new email A)**
- [ ] 2.3 `/register`: a password under 12 characters → form error (the strength meter shows the rule).
- [ ] 2.4 Correct data → `POST /auth/register` 2xx → the verify page. The code arrives by email (or in the backend console).
- [ ] 2.5 Wrong code → "Invalid or expired code".
- [ ] 2.6 "Resend in 45s" counts down, a reload does not restart it. After it ends, Resend → a new code (`POST /auth/resend-verification` 2xx).
- [ ] 2.7 Right code → `POST /auth/verify-email` 2xx → `/onboarding`.
- [ ] 2.8 Register again with the same email → "Email already registered".
- [ ] 2.9 Log in with an **unverified** account → sent to the verify page.

**Pool wizard on Web**
- [ ] 2.10 Next without an address → error.
- [ ] 2.11 Each step's Next saves a draft (`POST /onboarding/pool`). Reload, or log out and in → the wizard continues from that step. The profile menu shows "Complete pool setup" while it is unfinished.
- [ ] 2.12 Pool photo upload works.
- [ ] 2.13 A value the backend does not accept shows the backend message on the form.
- [ ] 2.14 Last step **Submit** → "Application submitted" / pending review.
- [ ] 2.15 **Verify email** button (an account that is not verified yet): sends a code (`POST /auth/request-verification`, about 5 s) → enter it → verified, the button goes away.

**Sign up on CA (new email B)**
- [ ] 2.16 Empty fields → field errors. Correct data → OTP screen, the code arrives.
- [ ] 2.17 Wrong OTP → backend message. After 45 s Resend works, shows "Sending…" and sends once.
- [ ] 2.18 Right OTP → the pool wizard (7 screens, like the website: free-text city, separate gate code, equipment checklist, review cards).
- [ ] 2.19 Next without an address → error. Close the app midway and open it → it continues. Home shows "Finish your pool setup" with **Continue setup**.
- [ ] 2.20 Submit → "Application submitted". Home shows "Your account is under review".

**While pending**
- [ ] 2.21 **Web** Quotes, Invoices, Contracts and **CA** My Plans, Invoices, Quotes show "Your account is being reviewed" (correct, not an error: backend 403 `ACCOUNT_PENDING_REVIEW`). **Web** My Pool and **CA** Pools still open, because a pending customer may read their pools.

**Office review**
- [ ] 2.22 **Admin:** the sidebar badge on **Sign-ups** went up.
- [ ] 2.23 **Admin → Sign-ups:** open customer A → pool data, photos, waiting days and missing fields are shown.
- [ ] 2.24 Edit one pool field from the sign-up (for example the volume) → Save → it stays after reload.
- [ ] 2.25 **Approve** → the customer leaves Waiting, the Sign-ups badge goes down. (A customer whose email is not verified cannot be approved: 409 message.)
- [ ] 2.26 **Admin → Quotes → To price:** a new **INSTALLATION** quote for this customer appears.
- [ ] 2.27 **Admin → Customers:** the customer is in the list, search by name works, the customer page opens.
- [ ] 2.28 **Approve customer B too** → **CA** Home: "Account approved" toast, the banner is gone. **Web** Quotes and Invoices for A now open (empty for now: the quote shows once the office sends it in Flow 3).

**Turn-down path (a third test account, optional)**
- [ ] 2.29 Register a third customer and submit the wizard → **Admin → Sign-ups → Reject** with a reason → that customer is signed out or sees the rejected state.
- [ ] 2.30 **Lead → customer link:** open the lead from 2.2, pick customer A in "Linked customer", Save → reload keeps the link.

Tracker rows: Task 01 #1, #7, #8; Task 02 #4, #11, #12; Task 04 #3, #4, #5, #6, #13, #14, #15; Task 06 #4 (admin edit).

**Result 2026-12-05:** owner reported Flow 2 works (all steps, lead to sign-up to approval on Web, CA and Admin).

---

## Flow 3 · Installation: quote → contract → payment → installation visit (Journey 2)

Use customer A (Web) or B (CA). Doing it once on each is best.

**Quote**
- [ ] 3.1 **Admin → Quotes → To price:** open the INSTALLATION quote → pick the **Maintenance plan** (it always starts empty), add line items, **Can start on = a future working day of your technician** (Mon–Fri) and a preferred time 08:00–13:00 (the job is 4 h), rewrite the message (it is prefilled with an internal text) → **Send to customer** → **Back to quotes** (the call fires only on this button). Do not press **Save for later**: it sets DRAFT, and no tab lists DRAFT quotes.
- [ ] 3.2 The quote moves to **Sent to customer** with Sent, Expires and "Viewed by customer". (The admin quote screen has no PDF button; the PDF is checked on the Web and CA.)
- [ ] 3.3 **Web → Quotes → Pending** (and **CA → Quotes**): the quote is there with the same total. The bell has "quote sent". The PDF opens.
- [ ] 3.4 **Decline** with a reason → **Admin** shows it as Declined.
- [ ] 3.5 **Web/CA:** reopen the declined quote → back in Pending.
- [ ] 3.6 **Admin:** **Remind** on the quote → success (the reminder count goes up).
- [ ] 3.7 **Web or CA: Accept** → a contract appears.

**Contract**
- [ ] 3.8 **Admin → Quotes → Accepted:** the quote is there. **Admin → Contracts → Awaiting signature:** the new contract is there; after 3.9 it moves to **Awaiting payment**, and after the payment to **Active** (3.13).
- [ ] 3.9 **Web → Contracts** (or **CA → Contracts**): open it → tick agree, type your name → **Sign** → "Signed on …", and you land on Invoices.
- [ ] 3.10 A new invoice (installation + first year) is **Issued** on Web/CA and in **Admin → Invoices → Waiting**. The totals match.

**Payment (do A or B, ideally both on two customers)**
- [ ] 3.11 **A. Card (Web or CA):** Pay → Stripe test card `4242 4242 4242 4242` → "Payment sent". Without `stripe listen` the invoice stays Issued: expected, not a bug.
- [ ] 3.12 **B. Admin → Invoices → open → Mark as paid** → the invoice becomes **Paid**, a payment event shows in its history.
- [ ] 3.13 After the payment: **Admin → Contracts** shows the contract **Active** with a 12-month term. **CA → My Plans** and **Web** show the plan.
- [ ] 3.14 **Admin → Schedule:** go to the start date from 3.1 → an **INSTALLATION** job for this pool is on the board. It is created only if "Can start on" was set and still in the future at payment time; "+ New job" has no Installation type, so if it is missing, report it.

**Installation visit**
- [ ] 3.15 **Admin → Schedule:** if the job is unassigned, open it → **Assign** to your technician (the suggestions list loads, no endless spinner).
- [ ] 3.16 **TA → Schedule:** the job is on that day (on Home too if it is today). Open it → customer, pool and address are right.
- [ ] 3.17 **TA: Start Service** → en route → **Web/CA** gets the "technician on the way" notification.
- [ ] 3.18 **TA:** "Confirm Arrival" → the 7-step flow with a timer. Readings, work done, chemicals, notes, **at least 1 before and 1 after photo** (photo upload works, no "Network error") → Submit → "Service Submitted for Review".
- [ ] 3.19 **TA:** back on the visit detail the **Complete Installation** button shows → press it → confirm → success.
- [ ] 3.20 **Admin → Visit reports → To check:** the report is there with readings, photos and flags, and the header shows the customer's name. **Approve.**
- [ ] 3.21 **Admin → Customers → this customer → Pools:** a maintenance **schedule** exists. **Admin → Schedule** and **TA → Schedule** show weekly or fortnightly visits for the next weeks.
- [ ] 3.22 **Web → Service history** and **CA → History:** the installation report shows (technician name, readings, photos). The PDF opens.

**Notifications (the customer and technician have real ones now)**
- [ ] 3.23 **Web:** the bell shows the unread count → the list opens (`/notifications`) → click one → it is read and the count goes down by 1 → **Mark all as read** → 0.
- [ ] 3.24 **CA:** bell count → list → tap a row (it opens the quote, invoice or visit) → read → **Mark all as read** → 0.
- [ ] 3.25 **TA:** bell count → list → tap → read → Mark all as read.

Tracker rows: Task 02 #5, #6, #7 (TA photo in 3.18), #9, #10; Task 05 #9 (TA Home); Task 07 #1, #3, #4, #6, #9, #10, #11, #14, #15, #17, #20; Task 08 #1, #2, #4, #5, #11; Task 09 #1, #3, #5, #6, #7 (TA Schedule day list), #8, #9, #10, #11, #17, #18, #19, #20, #22.

**Result 2026-12-05:** owner reported Flow 3 works (all steps, quote to installation report and notifications, on Web, CA, TA and Admin), after the fixes made during the flow (see the changelog of 2026-12-05).

---

## Flow 4 · Maintenance visit: report → send back → approve → extra charge (Journey 3)

Use customer A's first maintenance visit from 3.21 (the TA may start a visit on any day; no same-day rule yet). Expect extra flags such as low temperature (default good range 22–28 °C) or a short visit (under 30 min): they are information for the office, not failures.

- [ ] 4.1 **TA → Schedule:** open the maintenance visit → **Start Service** → **I'm on my way** → **Confirm Arrival**.
- [ ] 4.2 **Water Readings:** ranges come from Admin › Prices and services › Water ranges (defaults pH 7.2–7.6, chlorine 1–2, alkalinity 80–120). Set pH 7.9 → the value turns orange and reads "High (> 7.6)".
- [ ] 4.3 **Pool data check** (Confirm Pool step, link "Pool details not right? Verify pool data"): change Volume (m³) → **Approve With Corrections** → toast "Sent to the office". Surface Material must be filled or the button does nothing.
- [ ] 4.4 **Work Done:** tasks, chemicals, equipment types and brands are the Admin catalog lists. **Add equipment** (e.g. a pump), then **Replace** it with a new model. The sheet's save button is labelled "Continue to after photos"; it only saves the equipment.
- [ ] 4.5 **Chemicals over the allowance:** Chlorine 4 kg (allowance for a 50 m³ pool is 1.5 kg) → Continue → "A chemical is above its allowance…" → fill **Reason for the extra chemicals** (placeholder says Optional, but it is required) → Continue works.
- [ ] 4.6 Force-stop the app after a Continue, open the visit again → **Start Service** → the saved steps are still filled (the draft is on the server; photos not yet sent with Continue are lost).
- [ ] 4.7 **No photos:** the photo steps do not block Continue, but **Complete Service** is refused by the server ("beforePhotos: …"). **Edit** → add 2 before photos and only 1 after photo → **Complete Service** → "Service Submitted for Review", whose flagged list includes "Not enough photos" (fewer than 2 on a side).
- [ ] 4.8 **Admin → Visit reports → To check:** the row has orange flags (pH high, chemical use above allowance). Open it → the chemical shows "(excess, pending review)" → in **Send back**, tick "Not enough photos" **and write a message** (the TA shows only the message) → **Send back to {name}**.
- [ ] 4.9 **TA:** no Home banner; open the visit from Schedule → red box "Report sent back by the office" with the message → **Start Service** → **Confirm Arrival** → **Edit** the After Photos → add one → **Complete Service**.
- [ ] 4.10 **Admin:** the report is back in To check → **Approve** → "Report approved — the customer can now see it". **Download PDF** opens.
- [ ] 4.11 **Web → My Pool → Water Condition** shows pH 7.9 as High, recorded by the technician; **Web → Service history** shows the visit Completed with the eye icon. (CA History was checked in Flow 3.)
- [ ] 4.12 **Admin → Pool corrections → Needs review:** the volume change from 4.3 (old → new) → **Review → Approve** → the pool shows the new volume in Admin and on Web My Pool.
- [ ] 4.13 **Web → Pool settings:** change Access instructions → **Save changes** → "Pool settings saved." and applied at once. Change the volume → toast "… will be verified by our office" (shows the raw key `volumeM3`; there is no lasting "under review" label) → it is in **Admin → Pool corrections → Needs review** → **Reject** with a reason → the volume stays. (CA My Pool is read-only.)
- [ ] 4.14 **Admin → Pending charges → Needs review:** the CHEMICAL EXCESS charge (amount empty: chemicals have no catalog price) → **Review** → Charge amount 12.50 → **Approve & invoice** → it moves to **Invoiced**; the EXTRA invoice is in Admin → Invoices and in Web Invoices ("EXTRA WORK") and CA Payments.
- [ ] 4.15 **Admin → Customers → A → Pools → Equipment:** the new unit and the replaced one are listed (edit one: Condition → Save). **Web → My Pool → Equipment** shows them with warranty "Until {date}"; **Web → Equipment, Manuals & Warranties** (profile menu "Equipment & Warranties", the "Manuals & warranties →" link on the My Pool Equipment tab, or the footer) shows only the active one.

Tracker rows: Task 03 #7 (TA catalog); Task 06 #2, #3, #5, #6, #7, #8, #9, #10, #11, #12; Task 08 #12, #13, #14; Task 09 #23.

**Result 2026-12-05:** owner reported Flow 4 works (all 13 chapters: visit, send back, approve, pool corrections, excess-chemical invoice, equipment).

---

## Flow 5 · Service request and the free extra visit (Journey 4)

Use urgency **Normal** or **High** and any kind except Emergency: urgency Urgent (or kind Emergency) also opens an emergency, which is Flow 7. Before starting, check **Admin → Customers → A → Pools → Extra visits**: the free visit is counted per pool per contract year.

- [ ] 5.1 **Web → Service Request → Request new service** (customer A): empty description → Submit → refused by the server (raw "description: …" text; the website has no own check). Fill it (Special cleaning / pre-event, Normal, a description, 1 photo) → "Service request submitted successfully!" → the card in "Active Service Tickets" has the `SR-` number and **Submitted**.
- [ ] 5.2 **Admin → Requests → New:** the request is there → **Assign** → your technician, a weekday date and time in the shift (the modal defaults to today 09:00) → it moves to **Assigned**; the job shows in **Schedule** on that day.
- [ ] 5.3 **Web:** the card shows **Scheduled**, with date and technician; the bell has "Service appointment scheduled".
- [ ] 5.4 **Admin → the request → Cancel assignment** → back to **New** (the technician gets "Job removed from your schedule") → **Assign this job** again.
- [ ] 5.5 **TA:** the visit (title = the request kind, e.g. "Special cleaning / pre-event") → the 7 steps with 2 before and 2 after photos → submit → **Admin** approves the report → the request is **Done** in Admin ("See full visit report →") and **Completed** on the Web card.
- [ ] 5.6 **Admin → Customers → A → Pools → Extra visits:** Year 1, Allowed 1, Used 1, Remaining 0. **Admin → Pending charges:** no new charge (the first extra visit is free).
- [ ] 5.7 Second request for the same pool, 5.1–5.5 again → **Pending charges → Needs review** has an **EXTRA VISIT** charge with no amount → Review → Charge amount 45 → **Approve & invoice** → an EXTRA invoice "Extra visit (complimentary allowance used)" in Admin and Web Invoices.
- [ ] 5.8 **Cancelling:** (a) **CA** (customer B): Home → Quick Actions → **Request Service** → empty description gives "Description required" → submit → dialog with "Reference: SR-…" → office assigns it → **My Request** → the request → **Cancel request** → "The scheduled visit will be cancelled too…" → "Request cancelled"; the button is gone. (b) **Web** (A): a new request → open its card → **Cancel this request** → Confirm cancel → the card shows Cancelled (no toast). (c) **Admin:** a third new request → **Cancel this request** with a reason → Cancelled; the customer gets "Request cancelled".

Tracker rows: Task 08 #15; Task 10 #1–#7. (Task 08 #16, the manual "Apply free extra visit" button, moved to 6.8.)

**Result 2026-12-05:** owner reported Flow 5 works (requests on Web and CA, assign/unassign, free first extra visit, charged second one invoiced, three ways of cancelling).

---

## Flow 6 · Repair: technician quote → deposit → repair → balance (Journey 5)

- [ ] 6.1 **TA:** on a visit of customer A (after Confirm Arrival), Work Done → "Needs something replacing? Request a quote" → **Request a Quote**: issue type, Affected Equipment, Replacement Part (free text), Quantity, Est. Labour hour 1.5, Urgency "Do soon", photos → with 1 photo **Submit quote** gives "Check the quote / Add at least 2 photos…" → add a 2nd → "Quote Sent Successfully".
- [ ] 6.2 **Admin → Quotes → To price:** the repair quote shows PART NEEDED, LABOUR HOURS, HOW URGENT and the PHOTOS (lightbox). The line "Labour (1.5 hours)" is pre-filled at qty 1.5 × €40 (the part is not: add it with **+ Add line item**). Set **Can start on** to a future weekday (without it no repair job is created) → **Send to customer**.
- [ ] 6.3 **Web:** Accept quote → the sidebar asks "Sign to confirm the work" → empty name gives "Enter your full name to sign." → name → **Sign & get invoice** → "Signed — your invoice is ready." → Invoices. (CA has the same form with a consent checkbox.)
- [ ] 6.4 A **50% deposit invoice** "Repair deposit (50%) — …" is in Web Invoices and Admin → Invoices → Waiting; the quote banner says "You pay a deposit now…" → Admin **Mark as paid** → "Yes, mark as paid".
- [ ] 6.5 **Admin → Schedule** on the Can start on date: the repair job (title = part — equipment). It is created at 00:00 of that date (the preferred time is ignored for repairs): **Change time** to a shift hour, then assign if it is unassigned.
- [ ] 6.6 **TA:** do the repair visit and submit → **Admin** approves → the **balance invoice** "Repair balance — …" (the other 50%) is issued automatically; Web quote banner "The repair is completed…". The admin quote stays **Accepted** (there is no Completed status) and its "Issue balance invoice" button is gone.
- [ ] 6.7 **Admin:** two more repair quotes from the TA ("+" → Request a quote), both priced and sent. On one **Change and resend** → it is in **Saved drafts**; the customer sees "This quote is not available right now" → change the price → Send → the customer sees the new total. On the other **Cancel** → "Cancel Quote" → the customer finds it in **Past** with "Quote withdrawn by Pure Pool… Nothing is due".

- [ ] 6.8 **Admin → Schedule:** open one of customer A's completed extra visits from Flow 5 → **Apply free extra visit** → "This visit was already counted as the free extra visit" (or, for the second one, "The free extra visit for this year is used…"). No second charge or entitlement is created.

Tracker rows: Task 07 #2, #5 (Postman only), #7, #8, #12, #13; Task 08 #16 (6.8).

**Result 2026-12-06:** owner reported Flow 6 works (technician quote, pricing with fractional labour, repair sign, deposit, repair job, automatic balance, change and resend, cancel, apply free extra visit). Task 07 #5 stays open: it is Postman only.

---

## Flow 7 · Emergency (Journey 6)

**Timing:** technicians work Mon–Fri 08:00–17:00 **Madrid time** (13:00–22:00 in Bangladesh). In "Send technician", **When? → As soon as possible** books now + 5 minutes (only inside those hours; outside them every technician is "Not available"), **Pick a time** books a chosen date and time (in the browser's time, so from Bangladesh pick 13:00–21:00 on a weekday). The admin has no screen to change a technician's days or hours.

- [ ] 7.1 **Web** (customer A): Service Request → kind **Emergency leak or flood**, urgency Normal → **Admin:** the red banner ("Emergency at … — Emergency leak or flood"), the sidebar **Emergency** badge +1 (30 s poll), office notification "Emergency — Emergency leak or flood"; **Admin → Emergency → Emergencies** has it as **Caution** (HIGH) and **Open**; it is also in **Requests → New**.
- [ ] 7.2 **Admin → Requests → New → Assign** it (technician, a weekday shift time) → the incident becomes **Being handled**, "Send technician" is gone and "Assigned to …" shows.
- [ ] 7.3 **CA** (customer B): Request Service → **Emergency maintenance** → submit (dialog with SR number) → a second emergency appears in Admin → then cancel it in **My Request** → the incident moves to **Sorted** by itself (note "Cancelled by customer").
- [ ] 7.4 **TA:** "+" → **Report Incident** (or Service Details → Report Issue) → empty description gives "Check the report / Describe what happened." → customer A's pool, severity **Critical**, Emergency Type **Electrical failure**, description, a photo → **Submit** → toast "Emergency Request Submitted / Reference EM-…". **Admin → Emergency:** a red **Critical** row; office notification "Emergency at …". Open it → **Send technician** → When? (**As soon as possible** inside shift hours, otherwise **Pick a time**) → the list loads (Suggested / Everyone else) → pick → **Dispatch** → "Technician dispatched — they have been notified"; the technician gets "Emergency job assigned", the customer "A technician is on the way"; the job ("Electrical failure") is on today's **Schedule**.
- [ ] 7.5 **TA:** the job in Schedule/Home → the 7 steps → submit; **Admin** approves the report. The incident stays **Being handled** (completing the job does not sort it).
- [ ] 7.6 **Admin → the incident → Mark as sorted** → "Mark as sorted?" with a resolution note → **Yes, mark as sorted** → "Marked as sorted", it is in **Sorted** with the note. Do the same for customer A's incident (and any older open ones) → the banner disappears when no Caution/Critical incident is left open; the sidebar badge follows within 30 s.

Tracker rows: Task 10 #8–#12.

**Result 2026-12-06:** owner reported Flow 7 works (customer emergencies from Web and CA, technician Critical report, dispatch with the new "When?" choice, emergency job, Mark as sorted, banner cleared).

---

## Flow 8 · Invoices by hand and card payment (Journey 8)

- [ ] 8.1 **Admin → Invoices → New invoice** ("Create New Invoice"): "Next number: INV-…" shows → customer A, pool, What For **Extra work** (only Manual / Extra work / Repair are offered), **Initial Status: Draft (send later)** (the default is Issued), one line 2 × €35 → **Create Invoice** → the detail shows DRAFT, Subtotal 70, Tax 14.70 (21 %, set by the backend), Total 84.70; only "Send invoice", "Void invoice" and "Download PDF" are shown (no reminder on a draft). The customer does not see the draft.
- [ ] 8.2 **Send invoice** → "Send this invoice to the customer?" → "Invoice sent to the customer" → badge WAITING, history "Invoice sent". Customer A: bell "New invoice", Web Invoices → Outstanding.
- [ ] 8.3 **Send reminder** (no confirm) → "Payment reminder sent to customer", history "Reminder sent"; customer A's bell "Payment reminder".
- [ ] 8.4 A second invoice (Initial Status Issued) → **Void invoice** with a reason → VOID; only "Download PDF" is left; the customer sees it as VOID under All, without a notification.
- [ ] 8.5 **Admin → Invoices** summary cards (TOTAL OWED, OWED OVER 30 DAYS, COLLECTED THIS MONTH, PAYMENT RATE) change after the payments of Flows 3–6 and 8.7; the tab counts add up (All = Paid + Waiting + Overdue; drafts and voided invoices are listed under All but not counted).
- [ ] 8.6 **Web → Invoices** (the navbar "Billing" goes here too): All / Paid / Outstanding, the four sorts (Newest first, Oldest first, Amount: High to low, Amount: Low to high), search, **View** modal, **Download**/Download PDF.
- [ ] 8.7 **Card payment, full path:** the Stripe webhook must reach the local backend: start the public tunnel set up on 2026-12-01 (blocker B-01), or the Stripe CLI (`stripe listen --forward-to localhost:5000/api/v1/webhooks/stripe`, not installed; its printed secret must then be put in `STRIPE_WEBHOOK_SECRET` with the owner's approval). Pay the 8.1 invoice on **Web** and an issued invoice for customer B on **CA** with `4242 4242 4242 4242` → after a few seconds both are **Paid** in Admin (history "Payment received · Card payment"), and the customer gets "Payment confirmed". Without the webhook they stay WAITING: record that as Blocked (B-01), not Fail.

Tracker rows: Task 08 #3, #6, #7, #8, #9, #10.

**Result 2026-12-06:** owner reported Flow 8 fully works, including the card payments of 8.7 (blocker B-01 closed).

---

## Flow 9 · Chat: AI → human, office, technician (Journey 9)

- [ ] 9.1 **Web** (customer A): the round button with "Ask Pure Pool AI" → "Pure Pool AI" window with the greeting → ask a question → three dots, then the AI answers. Reload the page, open the bubble again → the AI still answers and "Talk to a human" is still in the footer.
- [ ] 9.2 **Talk to a human** → header "Pure Pool Support / Connected to our team"; the office gets "Customer needs assistance". **Admin → Messages → CUSTOMER CHATS:** the chat ("Handed over to the office") with the handoff note → reply → it appears in the chatbot live.
- [ ] 9.3 **CA** (customer B): the floating **Support chat** button → **Support → Support team** → send a text, then a photo **with a text** (a photo alone is not sent) → Admin shows the image under the text → Admin reply → the CA shows it.
- [ ] 9.4 **TA → Chat** → the office chat (or "Message the office" when there is none) → a text and a photo (a photo alone is sent as "Photo") → Admin **TECHNICIANS** has both → reply → TA gets it live.
- [ ] 9.5 **Admin → New message → Create a group** (name, add your technician) → it is under **GROUPS** → in the right panel (wide window): **Rename group** (pencil) → **Close group** → "Close this group?" → "Group closed": the composer says "This conversation is closed", TA shows "This conversation is closed." → **Reopen group** works.
- [ ] 9.6 Unread counts: Admin list rows, TA chat list and Web `/messages` show a count for new messages and drop to 0 once the chat is opened (the CA has no unread badge).
- [ ] 9.7 **Admin → Customers → A → Message** → Messages opens that chat → send → it is on Web **`/messages`** (A replies there). **Web `/messages` → Message the office** → the office chat reaches Admin under CUSTOMER CHATS.

Tracker rows: Task 11 #1–#8.

**Result 2026-12-06:** owner reported Flow 9 fully works (AI chat and reload, handoff, CA photo, TA chat, group create/rename/close/reopen, unread counts, office ↔ customer messages), after the three chat fixes of that day.

---

## Flow 10 · Contract renewal (Journey 7)

- [ ] 10.1 **Admin → Contracts:** open the active contract → change the notes or visits included → Save → it stays after reload.
- [ ] 10.2 **Create renewal** for it (price, dates) → a new **RENEWAL** contract, Awaiting signature.
- [ ] 10.3 **Web → Contract renewals** (or Contracts): the renewal is under "Awaiting your signature" → sign → a new invoice.
- [ ] 10.4 **Admin → Contracts → New contract** (manual) for a second pool → the customer can sign it.

Tracker rows: Task 07 #16, #18, #19.

---

## Flow 11 · Office tools and account deletion (anytime after Flow 3)

**Schedule board**
- [ ] 11.1 **+ New job** (3 steps: pool search, type and time, suggested technician) → on the board.
- [ ] 11.2 **Auto-assign** the unassigned jobs of a day → they get a technician.
- [ ] 11.3 Move a job onto a busy time → conflict warning → **Save anyway** → moved. The customer gets "visit rescheduled".
- [ ] 11.4 **Cancel** a job → **Undo** → it is back.
- [ ] 11.5 A job on a day outside the technician's working days is refused with a clear message.
- [ ] 11.6 **Customer → Set up schedule** (weekly, day, time, technician, replace) → **Generate** → the visits show in the calendar.

**Team**
- [ ] 11.7 **Technicians → open → edit** capacity or notes → saved. The detail shows today, this week and recent visits.
- [ ] 11.8 **Mark not available** (Training, one day with visits) → the impact shows the booked visits → choose Reassign or Leave unassigned → then **Mark available**.
- [ ] 11.9 **Staff → Invite** (Back office, a real inbox) → the email link → set a password → log in as that staff member → office pages work, admin-only actions are refused.
- [ ] 11.10 **Staff:** change a role, suspend → the suspended person cannot log in.
- [ ] 11.11 (Last) **Technicians → Remove** a test technician → their future jobs are reassigned or left unassigned as chosen.

**Customers**
- [ ] 11.12 **Customer → Notes:** add a note → newest first. An empty note is refused.
- [ ] 11.13 **Block** the customer → they cannot log in on Web/CA ("Account not available") → **Unblock** → they can.
- [ ] 11.14 **Header search:** find a customer, a pool and a technician.
- [ ] 11.15 **Delete account request:** **Web** profile menu, **CA** and **TA** → Delete account → confirm dialog → success message (`POST /auth/me/deletion-request` 200). Use test accounts.
- [ ] 11.16 **Admin → Customers:** the customer from 11.15 shows the "Deletion requested" tag and filter → customer page banner → **Delete**. With an active contract or an unpaid invoice it is refused (409). A test customer without them is deleted (anonymized, billing history kept).
- [ ] 11.17 **Documents:** add a document (manual or warranty) to a pool → **Web → Documents** (filter by kind, sort) and **Equipment manuals** show it.

**Prices and services (catalog)**
- [ ] 11.18 **Plans:** 4 plans listed. Create a test plan (empty or negative price refused), edit its price, set it inactive → Web home pricing and CA do not show the inactive one.
- [ ] 11.19 **Labour and parts, Equipment, Chemicals:** add (an unknown unit like `barrel` refused), edit, reorder (drag, stays after reload), delete an unused item. Deleting an item used in a report is refused.
- [ ] 11.20 **Water ranges:** min above max shows the order message with no API call; a valid change saves and the preview updates (put it back afterwards).
- [ ] 11.21 **Visit checklist:** add, edit, reorder, delete.

**Administration**
- [ ] 11.22 **Overview:** the cards match the lists (quotes to price, sign-ups, reports to check, unpaid). Each "needs attention" item opens the right record.
- [ ] 11.23 Sidebar badges match the list counts and change without a reload after an action.
- [ ] 11.24 **Administration:** change the labour rate → stays after reload (negative refused). The policies page opens.
- [ ] 11.25 **Audit log:** the actions from the flows above are listed, and the filters work.

Tracker rows: Task 02 #8; Task 03 #1–#6, #8–#10; Task 04 #1, #2, #7, #8, #9, #12; Task 05 #1–#8, #10–#14; Task 06 #13, #14; Task 09 #2, #4, #12–#16, #21; Task 12 #1–#6.

---

## Release test · 21 December 2026 (live: letterhead PDFs, quote terms, off-shift emergencies)

**Result: pass.** The owner reported "sob test ok" on 2026-12-21 for the list below, on the live server.

1. Letterhead PDFs from the admin: contract, paid invoice, visit report.
2. Company details: save, and the change shows on the next PDF.
3. Two test quotes: technician request, price, send.
4. Website: terms tick box, terms window, PDF with the terms page, accept.
5. A quote sent before the change has no tick box.
6. Emergency > Send technician at 23:00: "Off shift" badge and warning, dispatch works.
7. Requests > Assign at 23:00: allowed for an emergency, "Not available" for an ordinary request.
8. Customer app from the new release APK: tick box, terms window, PDF, accept.

---

## Not in any flow (by decision)

`POST /properties`, `GET /properties`, `POST /pools`, `POST /quotes/:id/send` have no screen (Postman only). The owner column for these is ticked only if the owner runs them in Postman.

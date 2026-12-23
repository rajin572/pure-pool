# Discovery notes

Sources: `backend_purepool/docs/{CLIENT_DECISIONS_AND_CHANGELOG.md,BUSINESS_RULES.md,VALIDATION_AND_GAPS.md,AUTOMATION_CHECK.md,AUDIT_REPORT.md,SYSTEM_OVERVIEW_BN.md}`, `backend_purepool/README.md`, `backend_purepool/src/services/shared/policy.js`. Snapshot 2026-11-23. Upstream docs are owned by the backend team — this is a summary; re-check the source if it changed.

This file records what the client decided or asked for, when, and whether it is confirmed. We did not hear any of this from the client ourselves: everything comes from the backend team's change logs. Enter new client input at the bottom and name its source.

Status values used below:
- **Confirmed**: the client decided it (19 Nov 2026 decisions) and the backend docs say so.
- **Awaiting confirmation**: a source says it is still open.
- **Superseded**: an earlier proposal that a later decision replaced. Kept for history.
- **System default**: a value in code that no source calls client-approved. Back Office can change it in settings.

Paths are relative to the workspace root. Upstream docs: [`../../backend_purepool/docs/`](../../backend_purepool/docs/).

---

## Business context (standing facts)

| # | What | Status | Source |
|---|---|---|---|
| C1 | Pure Pool is a swimming-pool installation and maintenance company in **Madrid**. Technicians visit customers' pools to clean them, test the water and check the equipment. | Context | `SYSTEM_OVERVIEW_BN.md` §1 |
| C2 | Customers are pool owners: houses, hotels, communities. | Context | `SYSTEM_OVERVIEW_BN.md` §1 table |
| C3 | One backend (`/api/v1`) serves the customer website, the customer mobile app, the technician app and the Back Office dashboard. | Context | `README.md` intro; `API_IMPLEMENTATION_GUIDE.md` lines 7–9 |
| C4 | Names, prices and dates in Figma and on the deployed sites are **sample data**. | Context | `BUSINESS_RULES.md` line 3; `SYSTEM_OVERVIEW_BN.md` §1 note |
| C5 | Rules take precedence in this order: the client's final decisions (19 Nov) > the UI/UX designer's clarifications > approved Figma > deployed frontends. | Context | `BUSINESS_RULES.md` line 3 |
| C6 | Every customer goes through installation. There is no maintenance-only path. | Confirmed (client decision #6) | `BUSINESS_RULES.md` line 16; `SYSTEM_OVERVIEW_BN.md` §2.1 |
| C7 | The first year of maintenance is included in the installation price. The customer makes **one payment** (installation + year 1). | Confirmed: the changelog calls it the "confirmed installation-first single year-1 invoice flow" | `CLIENT_DECISIONS_AND_CHANGELOG.md` line 67; `BUSINESS_RULES.md` line 27; `SYSTEM_OVERVIEW_BN.md` §2.2 |
| C8 | V1 has **no monthly subscription or auto-charge**. Back Office creates each yearly renewal by hand. | As implemented (V1) | `SYSTEM_OVERVIEW_BN.md` §2.3; `AUTOMATION_CHECK.md` line 24 ("renewal stays manual in V1") |
| C9 | Plans are **annual**: Essential €880 (every 2 weeks), Pro €2,640 (weekly), Elite €4,400 (weekly + priority support). The website's "per month" prices come from an older design. | **Awaiting confirmation**: "Align the website copy with the client". Setup seeds the plans "from the design", and design prices are sample data (C4). | `VALIDATION_AND_GAPS.md` line 18 (#8); `SYSTEM_OVERVIEW_BN.md` §2.3 table; `README.md` line 12 |
| C10 | Approving an account does **not** start maintenance. An approved customer can log in, see their pool and receive quotes. | As implemented | `BUSINESS_RULES.md` line 25; `SYSTEM_OVERVIEW_BN.md` §2.5 |
| C11 | Prices are in euros. VAT (IVA) is 21%. | **System default**: `invoiceDefaults.taxRate` / `quoteDefaults.taxRate` = 21 | `SYSTEM_OVERVIEW_BN.md` §4.6; `policy.js` `POLICY_DEFAULTS` |
| C12 | Other defaults: invoices due in 14 days, quotes valid 14 days, labour €40/h, renewal reminder 30 days before the end, "ending soon" 60 days before the end, technician quote requests need ≥2 photos. | **System default** (adjustable via `PUT /settings/:key`) | `policy.js` `POLICY_DEFAULTS` |

---

## Chronological log

### 12 November 2026: designer update, backend revision 1.1

Source: `CLIENT_DECISIONS_AND_CHANGELOG.md` lines 37–68.

| # | Item | Status | Notes |
|---|---|---|---|
| N1 | Designer proposal: the maintenance term starts at **physical installation completion**. | **Superseded** by 19 Nov decision #1 (term runs from the contract start date) | lines 43, 53 |
| N2 | Proposal: one free extra visit per pool per contract year. | **Superseded → Confirmed** (19 Nov #2) | line 54 |
| N3 | Proposal: a chemical-overuse allowance based on pool volume, with an abnormal-usage reason and office review. No formula was supplied. | Rule confirmed 19 Nov (#3). **Formula still awaiting confirmation** | lines 46, 55 |
| N4 | Commercial pool-correction approval per category, as described by the designer. | **Superseded → Confirmed** in broader form (19 Nov #4) | line 56 |
| N5 | Repair deposit/signature thresholds and percentage were "NOT specified". The doc said not to invent the €500 / 40% example values. | **Superseded → Confirmed** as 0 thresholds / 50% (19 Nov #5) | line 57 |
| N6 | The live customer frontend advertises monthly plans, which conflicts with the installation-first year-1 invoice. "Clarify actual pricing UI with client." | **Awaiting confirmation** (repeated on 18 Nov, see C9) | line 67 |
| N7 | Signatures are acceptance metadata, not a provider-grade legal e-signature. | Known limitation | line 61 |

### 16 November 2026: engineering audit

Sources: `AUDIT_REPORT.md` (Bengali), `VALIDATION_AND_GAPS.md` lines 25–55 ("Previous notes … for history").

| # | Business decision listed as still required | Status in later sources |
|---|---|---|
| A1 | Client sign-off for: maintenance beginning at physical completion, extra-visit allowance, chemical allowance, sensitive pool corrections, repair billing thresholds. | Resolved by the 19 Nov decisions, except the chemical allowance formula |
| A2 | Extra-visit **cancellation / no-show / reset rules** are unspecified. | Reset on renewal was confirmed 19 Nov (#2). **No later source covers cancellation or no-show. Treat as open.** |
| A3 | CUSTOM recurrence is rejected; only WEEKLY / FORTNIGHTLY are supported. Weekly recurrence does not guarantee exactly 52 visits; an **annual visit cap** needs an agreed allocation/cancellation policy. | **No later source covers it. Treat as open.** |
| A4 | **Multi-pool contracts**, automatic expiry/revocation, and full timezone/travel-window acceptance criteria are undefined or incomplete. | Contract expiry was automated on 18 Nov (`AUTOMATION_CHECK.md` line 23). **Multi-pool contracts and travel-window criteria: no later source. Treat as open.** |

### 18 November 2026: design alignment

Source: `CLIENT_DECISIONS_AND_CHANGELOG.md` lines 19–31; `AUTOMATION_CHECK.md`; `VALIDATION_AND_GAPS.md` lines 1–21.

| # | Item | Status |
|---|---|---|
| D1 | Designer rules switched **on by default** (free extra visit, chemical allowance with a review queue, commercial correction split, repair thresholds). Values awaiting the client were marked `clientApproved: false`. | Superseded by 19 Nov: the policies are now `clientApproved: true` |
| D2 | Registration follows the design: 6-digit email codes, a one-call pool wizard, pending customers limited to onboarding, and an automatic installation quote on approval. | Implemented |
| D3 | Yearly document numbers: `INV-`, `QT-`, `CT-`, `SR-`, `EM-`. Employee codes: `PT-`. | Implemented |
| D4 | Renewal stays a manual Back Office step in V1. The worker sends a reminder 30 days before the end. | Implemented as stated |
| D5 | Push notifications to mobile devices are **not wired**. A push provider has not been chosen. | Open (backend) |
| D6 | PDFs use a plain A4 layout with no template engine. "Replace with branded templates if required." | Open: does the client want branded PDFs? |
| D7 | The `/contact`, `/contracts-renewals` and `/equipment-manuals-warranties` website pages are not built. The APIs exist. | Open (frontend, our team) |
| D8 | Route optimisation is nearest-neighbour. Travel-time optimisation is "Phase 2". | Deferred |

### 19 November 2026: client decisions

Sources: `CLIENT_DECISIONS_AND_CHANGELOG.md` lines 7–15; `BUSINESS_RULES.md` lines 7–18; `README.md` line 32; `policy.js` header comment.

| # | What the client decided | Status | How it is implemented |
|---|---|---|---|
| 19-1 | The maintenance period runs from the **contract start date**, not from installation. | **Confirmed** | Payment fixes `startsAt` (the start date Back Office set, else the payment date) and `endsAt` (+12 months). Visits start after installation, until the contract end. `PATCH /contracts/:id` sets or moves the start before installation. |
| 19-2 | **One free extra visit per pool per contract year**, reset on renewal. | **Confirmed** | Applied automatically when an EXTRA visit report is approved. Later extra visits create a pending charge. A renewal is a new contract, so the allowance resets. |
| 19-3 | The **customer pays for chemicals** above the included allowance. | **Confirmed** (rule) | Excess needs a reason and creates a pending charge (catalog price × excess). Back Office approves, which issues the invoice immediately, or waives the charge. |
| 19-3a | **How the included chemical allowance is calculated.** | **Awaiting confirmation**: the designer's formula is in use, flagged `allowanceFormulaConfirmed: false` | catalog usual amount × max(1, pool m³ / 50) × 1.5 (`BUSINESS_RULES.md` line 18) |
| 19-4 | **Back Office verifies every correction of pool information.** Pricing may change. | **Confirmed** | Pool type, shape, size, volume, water type, surface and address wait for approval, whether the technician or the customer made the change. Operational notes apply directly. Approval can attach a `priceAdjustment` quote, invoiced on acceptance. The signed contract record is unchanged. |
| 19-5 | **Every repair**: signature mandatory, 50% upfront + 50% on completion. | **Confirmed** | Thresholds 0, deposit 50%. Sequence: acceptance → signature → deposit invoice → job booked after the deposit is paid → report approval issues the balance invoice automatically. |
| 19-6 | Every customer follows the installation process. | **Confirmed** (unchanged) | Sign-up approval creates the installation quote. |
| 19-7 | Accepting EXTRA / OTHER quotes now issues an invoice. | Implemented with decision #4 | `CLIENT_DECISIONS_AND_CHANGELOG.md` line 12 |

### 19 November 2026: Back Office Figma review (same day, later entry)

Source: `CLIENT_DECISIONS_AND_CHANGELOG.md` line 3. This is the backend team's design comparison, not a client decision. Features added:
- Visit "Change time", with a conflict warning and a force option.
- Cancel reasons that notify the customer and the technician, with Undo.
- Technician notification on assignment.
- Request "Cancel assignment", "assigned by" and a visit summary.
- Quote reminder, "change and resend", and cancel.
- Issues to fix when a report is sent back.
- Equipment condition.
- Technician invite email (the technician sets their own password), plus editable email and employee number.
- Technician "Not available" (impact preview, reassign or leave unassigned, mark as available) and "Remove from team".
- "This week" counts per day.
- A system message when AI chat hands over to a human.
- Water-range defaults.

Counts at this point: 159 endpoints, 80 tests.

### 23 November 2026: backend behaviour notes (shared with us, in Bengali)

Source: two images given to us by the owner on 23 Nov, stored in [raw/](raw/) (`2026-11-23-backend-notes-onboarding-subscription.jpeg`, `2026-11-23-backend-notes-visits-route-autoassign.jpeg`). They explain the backend's behaviour, so the frontend shows it correctly. This is the first discovery input we received directly. Translated summary:

**1. Onboarding status → what the customer sees.** `Pool.onboardingStatus` is an internal state; each value is not its own screen, but the customer screen uses it to show "which step you are on":

| Value | What happened | Customer screen shows |
|---|---|---|
| `PENDING_REVIEW` | Customer submitted the pool details | "Your application is being reviewed" |
| `APPROVED` | Back Office approved; an installation quote was created | "Waiting for your quote" |
| `QUOTED` | Office priced and sent the quote | The quote, with Accept / Decline |
| `CONTRACTED` | Customer accepted and signed the contract | Contract, invoice and payment |
| `ACTIVE` | Installation done, maintenance running | Ongoing service and visits |

The customer needs **three screens**: (1) **Quote**: which plan, price, start date, Accept/Decline buttons; (2) **Contract signing**: read the terms and sign (the backend creates the invoice on signing); (3) **Invoice/Payment**: Stripe or offline payment. The endpoints exist (`/quotes`, `/contracts`, `/invoices`, all in Postman with examples). Nothing is automatic: the office sets the plan and price on the quote and sends it, and only then can the customer see it. *Note in the source:* nobody has checked whether the Figma client part has separate quote-accept and contract-sign screens. If it doesn't, ask the designer. The backend needs no change; only these three screens are added in the frontend. → Q-13, Q-05.

**2. How the subscription works.** There is no monthly subscription; the customer signs an annual service contract. Status: **Confirmed** (consistent with client decision #1).
- Installation is mandatory and is included with the first year's maintenance.
- Three plans: **Essential €880** (a visit every 2 weeks), **Pro €2,640** (weekly visits), **Elite €4,400** (weekly visits + priority).
- The 12-month term starts on the contract's start date; if there is none, on the payment date.
- Money: no monthly or auto-charge. The quote produces a one-off invoice. At year end the office creates the renewal itself; a reminder goes out 30 days before expiry. A website "€60/month" label is an old design sample and does not exist in the backend. → answers Q-14.
- Visits: they are created **only after installation is finished**. An approved account does not mean maintenance has started; status becomes `ACTIVE` when maintenance starts.
- The customer screen shows: current plan, year start and end dates, upcoming visits, invoice history, free extra visits left this year. The Back Office screen shows: every contract's status, the ones close to expiry, and a "Create renewal" button.

**3. Technician visits and routes.**
- Visits are created automatically: the backend worker builds the next **35 days** of visits from the plan. The frontend does not create maintenance visits.
- Routes are not stored; they are computed on request. The route endpoint takes the day's (or week's) visits, starts from the first by time, then picks the nearest next stop (**nearest-neighbour**). Distance is straight-line (Haversine) between each property's `location` (lat/lng). Each stop in the response has a `sequence` (1, 2, 3 …).
- Limitation: no roads or traffic, only straight-line distance. To show a map, the frontend draws it from the properties' coordinates.
- Location and real-time: the technician app sends its location to the API and the office sees it. When a visit becomes `EN_ROUTE` the customer gets a notification. This is not continuous GPS tracking; the position updates only when the app sends it.

**4. How auto-assign picks a technician**, in this order:
1. Eligible: the technician is `active` and not `unavailable`.
2. Shift: the whole visit must fit inside that day's shift (`shiftStart`–`shiftEnd`).
3. Daily capacity: a technician whose `dailyCapacity` is full that day is skipped.
4. Workload: among the eligible ones, the one with the fewest visits that day goes first.
5. Distance (tie-break): with equal workload, the one whose other visits that day, or base location, are closest to the pool.

The top 3 are tried one by one; if two visits want the same slot, the next one gets it. If nobody fits, the visit goes to the **manual queue** with an `autoAssignReason` (e.g. "No available technician with capacity"). **The Back Office screen must show this reason**, and the office then assigns a technician by hand. Not considered: area or zone limits (there are none), and the pool's `primaryTechnicianId` (the field exists but is informational only for now).

---

## Still open (summary)

- Chemical allowance formula (19-3a). The only item the backend docs call unconfirmed.
- ~~Annual vs monthly pricing copy on the website (C9 / N6).~~ Answered 23 Nov: annual only; "€60/month" is an old design sample (see the 23 Nov entry).
- Extra-visit rules for cancelled or no-show visits (A2), the annual visit cap (A3), multi-pool contracts and travel-window criteria (A4). Raised on 16 Nov; no later source resolves them.
- Branded PDFs (D6) and the push-notification provider (D5).
- Whether a legally qualified e-signature is required (N7). Today it is consent metadata only (`VALIDATION_AND_GAPS.md` line 15).

## 21 December 2026: client messages (chat with the owner)

1. Downloaded documents must carry the client's logo and company letterhead. Examples: [quote](../03-design/client-documents/quote-example-PRE-2026-0002.pdf), [invoice](../03-design/client-documents/invoice-example-FAC-2026-0002.pdf). The old contract PDF the client complained about: [image](../03-design/client-documents/old-contract-pdf-2026-12-21.png).
2. A quote must be sent with a terms and conditions sheet (page 2 of the quote example).
3. In an emergency it must be possible to schedule someone; every technician showed "Not available" outside working hours.

Status and open questions: [changelog.md](../05-delivery/changelog.md) 2026-12-21, [qa.md](qa.md) Q-60 to Q-63.

Sent to the client by the owner after the release (21 December 2026): what changed, the new customer app link, and questions Q-60 to Q-63. No answer yet.

**21 December 2026, client reply:** the legal issuer is **Brico-color SL**, CIF B53604906, Calle els Riberers, 1, 03720 Benissa (Alicante), Apartado de correos 45 (Q-60). The 12 months start on the contract date (Q-63). Still open: visit calendar and prices per plan (Q-61), Spanish plan texts (Q-62).

## 22 December 2026: client requirements document

Source: [raw/client-PurePool_English-2026-12-22.docx](raw/client-PurePool_English-2026-12-22.docx) (English text with 10 screenshots). The per-plan terms pages are also saved as images in [03-design/client-documents/](../03-design/client-documents/) (`terms-*-2026-12-22.png`). Not yet planned or answered; the owner will decide the order.

1. **Recurring visits:** after a plan or first-year offer is accepted, assign the pool's technician automatically and book every weekly visit. The customer picks a weekday and time (e.g. Wednesday); that slot repeats each week. The office can move a visit to another technician (holiday, sick leave), and can mark any visit as "unable to go ahead" with a reason and send another technician.
2. **"Citas" tab → "Quotes":** the client sees the admin Quotes tab as "Citas" (browser translation of "Quotes"). They want to create quotes for every service there, as a PDF like PRE-2026-0002.
3. **Plan quotes:** PDF in that format; customer accepts → sent to Billing → customer pays → plan activates automatically. While inactive the customer cannot request services or use other features. Drafts. Send to the app or by **WhatsApp**, so the customer can see the quote before signing in.
4. **Terms per plan** (answers Q-61): every plan has the same 9 clauses, plus a visit calendar and per-visit tariffs on the terms page:

   | Plan | Jan–Jun | Jul–Aug | Sep–Dec | Year | Extra clause |
   |---|---|---|---|---|---|
   | Smart Check «Revisión inteligente» | 3 | 2 | 3 | 8 | — |
   | Oasis Service «Servicio para tu oasis» | 10 | 12 | 8 | 30 | — |
   | First In Line «El primero en la fila» | 21 | 16 | 17 | 54 | — |
   | Balance (first year) | 21 | 16 | 17 | 54 | — |
   | Infinity (first year) | 21 | 16 | 17 | 54 | pH dosing pump clause |

   Tariffs (all plans): ordinary visit €20.37; emergency in working hours €40; emergency outside hours, Sundays or holidays: price agreed beforehand with the technician; VAT not included. Text under the table: "Distribución orientativa. Calendario y frecuencia definitiva pendientes de acordar por escrito."
   Clause 8 in the English text is **new**: the PUREPOOL app and web platform belong to PUREPOOL; customers may use them for their services; reselling or sublicensing needs written permission; customer data rights are kept. The Spanish wording is not supplied.
5. **Leads:** add leads by hand; buttons to move a lead to Contacted, Converted or Rejected; export to Excel; import many leads from an existing database.
6. **Customers:** a place to record each account's username and password.
7. **Visit reports (bug):** attaching photos in Admin → Visit reports → Create report fails with "No files uploaded".
8. **Prices and services:** a cost-price tab showing margin and profit per product; an inventory of ozone generators and pH dosing pumps (incoming stock, purchase cost, profit). A Balance sale takes 1 ozone generator from stock; an Infinity sale takes 1 ozone generator and 1 pH pump. Compare revenue, cost and profit, see the margin, and the maximum discount that keeps the margin.

## 23 December 2026: client messages (chat with the owner)

The 18 screenshots are in `raw/client-messages-2026-12-23/` (1.png–18.png, in the order the owner sent them). The questions we sent back are Q-65–Q-70 in `qa.md`. The client is testing the **live** system, which does not yet have the 22 December work (not deployed).

| # | Client message | Where we stand |
|---|---|---|
| A | **Done 23 Dec (P1–P3, see changelog).** **Warranty tab**: if the machine fails, process the warranty from there, upload photos, write what happened | Not built. New module. |
| B | **Done 23 Dec.** **Pending charges** page: you cannot write in it, or link a charge to a visit already done. An extra service the customer asked for (e.g. SR-2026-0026 "Avería del equipo") never shows up for billing | Pending charges are created only automatically (chemicals above the allowance, extra visit after the free one). The office cannot add a charge by hand, or from a service request or visit. To build: "Add charge" (customer/pool, linked visit or request, description, amount or price-list item), and "Charge for this" on a request or visit. |
| C | **Done 23 Dec (P1–P3, see changelog).** **As soon as the plan is paid**, schedule everything at once: the machine installation and all visits, with the technician and the pool cleaner ("piscinero"), so the customer sees every visit date | Today: payment creates only the installation job. Maintenance visits are generated after the installation is completed. The weekly/fortnightly generator does not follow the plan calendar (e.g. 21 / 16 / 17 visits per period). There is no "piscinero" role (only TECHNICIAN). |
| D | **Customer APK crashes** on opening ("PurePool sigue sin funcionar") | Needs the crash log. Install the client's APK on the emulator and read logcat (no build needed). |
| E | **Done 23 Dec.** **Contact details** everywhere: infopurepool@gmail.com, +34 645 26 12 72 | Hard-coded in the website (`site-config.ts`, Footer, service request hotline, chatbot, help center, AuthLeftPanel, error page), the customer app (`profile/data.ts`) and the backend company policy (`info@purepool.es`, printed on PDFs). |
| F | **Plan prices** (single payment, "Tarifas y márgenes por plan", VAT 21 %) | First year: PurePool Balance (ozone generator) 54 visits, cost 2.270,48, price excl. VAT 3.793,39, incl. VAT 4.590,00; PurePool Infinity (ozone generator + pH pump) 54, 2.660,48 / 4.454,55 / 5.390,00. Second year: Smart Check 8, 450,00 / 727,27 / 880,00; Oasis Service 30, 1.820,00 / 2.636,36 / 3.190,00; First In Line 54, 2.860,00 / 4.371,90 / 5.290,00. |
| G | **Done 23 Dec (P1–P3, see changelog).** **Split payments** ("Pagos fraccionados y márgenes") | Only a thumbnail was received; the full image is needed. Not built (a plan is paid in one invoice today). |
| H | **Apple Pay** in the payment window (it shows Card, Google Pay, Bancontact, EPS) | Stripe shows Apple Pay only on Apple devices (Safari / iPhone), and only after the website domain is registered in the Stripe Dashboard (Settings → Payment methods → Apple Pay). Bancontact and EPS (Belgium / Austria) can be switched off there. This is Stripe account work, not code. |
| I | **Done 23 Dec.** **Quotes**: entering the price does not show the total, and Send does not work; wants it like the document (percentages, discounts) | Discounts and plan lines were built on 22 Dec, not yet live. Still a gap in the current code: the price box drops the comma ("4400,00" is read wrong) and Send stays disabled, with no reason given, while any line has no description. Fix both. |
| J | Screenshot of another project's admin ("Nichito", SMS Outbox) | Probably sent by mistake: confirm with the owner. |

### 23 December 2026 (later): the client's answers to Q-65–Q-69

Screenshots `raw/client-messages-2026-12-23/19.png`–`21.png`.

- **Visit calendar (Q-65):** spread evenly within each period, with more visits in July–August: the 21 / 16 / 17 calendar.
- **Accounts (Q-66):** the **installer** has a separate account from the **technician**. The installer installs the machine and takes the installation photos; the technician does the regular visits.
- **Second year (Q-67):** the customer picks any plan to continue.
- **Warranty (Q-68):** any role may open a claim. Record the machine **model and serial number**. Warranty length: **3 years** (confirmed later the same day, `22.png`).
- **Split payment (Q-69):** 6 months, with the first payment 50 % in advance and the rest in instalments. Confirmed later the same day (`22.png`): 50 % first, then 5 monthly payments of 10 % each (6 payments in total), despite the "Totales de 12 pagos" header.

**Split-payment prices** ("Pagos fraccionados y márgenes", totals per pool, VAT 21 %):

| Plan | Visits | Cost excl. VAT | Total excl. VAT | Total incl. VAT | Contribution | Margin |
|---|---|---|---|---|---|---|
| PurePool Balance (1st year, ozone generator) | 54 | 2.270,48 | 4.206,61 | 5.090,00 | 1.936,13 | 46,03 % |
| PurePool Infinity (1st year, ozone + pH pump) | 54 | 2.660,48 | 4.950,41 | 5.990,00 | 2.289,93 | 46,26 % |
| Smart Check (2nd year) | 8 | 450,00 | 793,39 | 960,00 | 343,39 | 43,28 % |
| Oasis Service (2nd year) | 30 | 1.820,00 | 2.876,03 | 3.480,00 | 1.056,03 | 36,72 % |
| First In Line (2nd year) | 54 | 2.860,00 | 4.770,25 | 5.772,00 | 1.910,25 | 40,05 % |

The single-payment prices are in item F above (Balance 4.590, Infinity 5.390, Smart Check 880, Oasis 3.190, First In Line 5.290 incl. VAT).

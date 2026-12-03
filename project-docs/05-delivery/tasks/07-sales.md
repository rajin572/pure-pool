# Phase 07 — Sales

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-23 | — | `05-delivery/reports/07-sales.md` (write when done) |

Postman folder **Sales**: 20 requests, **19 in scope**, 1 technician-app only (not wired in the web apps; wired in the technician app, see "Mobile apps" below).

## Depends on

Phases 03 (plans/catalog), 04 (approved customer → auto INSTALLATION quote), 06.

## Screens and files

**Admin dashboard**

- Quotes list + pricing page (`pure_pool_backoffice_admin_dashboard/src/Components/Quotes/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/quotes/quotesApi.ts`) → list (`meta.counts` TO_PRICE/SENT/ACCEPTED/DECLINED), details, price, send, remind, revise, cancel, repair-balance, PDF
- Contracts (`pure_pool_backoffice_admin_dashboard/src/pages/Contracts/`, `pure_pool_backoffice_admin_dashboard/src/Components/Contracts/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/contracts/contractsApi.ts`) → list (`tab=active|ending-soon|expired`), details, create, move start date, renewal, PDF

**Website**

- Quotes & proposals (`pure_pool_backoffice_website/src/service/QuotesService/`, `quotes` + `quotes/[id]` pages): list `tab=pending|accepted|past`, details, accept/decline (reason+note), reopen, repair signature, PDF
- Contract signing / My plans: `GET /contracts`, `/contracts/:id`, `POST /contracts/:id/sign {agree, signerName, signerTitle}` — confirm which website screen hosts it

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | BOTH | GET | `/quotes` | List Quotes | status (admin tabs), tab (website pending/accepted/past) |
| 2 | ☑ | ☐ | BOTH | GET | `/quotes/{{quoteId}}` | Get Quote Details |  |
| 3 | ☑ | ☐ | ADMIN | PATCH | `/quotes/{{quoteId}}/price` | Price Quote | items, validForDays, proposedStartAt, preferredStartTime, message, planId (INSTALLATION), send |
| 4 | ☐ | ☐ | ADMIN | POST | `/quotes/{{quoteId}}/send` | Send Quote to Customer | Not called directly — see Notes (the UI's "Send to customer" always prices and sends in one step via `PATCH .../price {send:true}`, which the backend chains to `sendQuote` server-side) |
| 5 | ☑ | ☐ | WEB | POST | `/quotes/{{quoteId}}/respond` | Accept or Decline Quote | accept, reason, note |
| 6 | ☑ | ☐ | WEB | POST | `/quotes/{{quoteId}}/repair-sign` | Sign Accepted Repair Quote | agree, signerName — inline on the quote page when required |
| 7 | ☑ | ☐ | ADMIN | POST | `/quotes/{{quoteId}}/repair-balance` | Issue Repair Balance Invoice | Wired 2026-11-29: "Issue balance invoice" button on an ACCEPTED repair quote whose `repairBillingStatus` is `DEPOSIT_INVOICED` (`Components/Quotes/IssueRepairBalanceModal.tsx`). The modal lists the pool's COMPLETED REPAIR visits (`GET /visits?poolId&type=REPAIR&status=COMPLETED`) filtered client-side to `quoteId` = this quote (the visits list cannot filter by quote) and sends the chosen `repairVisitId`. See [D-03](../need-to-discussion.md#d-03) |
| 8 | ☑ | ☐ | WEB | POST | `/quotes/{{quoteId}}/reopen` | Reopen Declined Quote |  |
| 9 | ☑ | ☐ | BOTH | GET | `/quotes/{{quoteId}}/pdf` | Download Quote PDF | Via the phase-00 `downloadPdf` helper on both apps |
| 10 | ☑ | ☐ | ADMIN | POST | `/quotes/{{quoteId}}/remind` | Send Quote Reminder |  |
| 11 | ☑ | ☐ | ADMIN | POST | `/quotes/{{quoteId}}/revise` | Change and Resend Quote |  |
| 12 | ☑ | ☐ | ADMIN | POST | `/quotes/{{quoteId}}/cancel` | Cancel Quote | reason |
| 13 | ☑ | ☐ | BOTH | GET | `/contracts` | List Contracts | tab (admin active/ending-soon/expired); new website `/contracts` list |
| 14 | ☑ | ☐ | BOTH | GET | `/contracts/{{contractId}}` | Get Contract Details |  |
| 15 | ☑ | ☐ | ADMIN | PATCH | `/contracts/{{contractId}}` | Update Contract Term | startsAt, notes, signerTitle, expectedSignerName, visitsIncluded |
| 16 | ☑ | ☐ | WEB | POST | `/contracts/{{contractId}}/sign` | Sign Contract | agree, signerName, signerTitle — new `/contracts/:id` page |
| 17 | ☑ | ☐ | ADMIN | POST | `/contracts/renewals` | Create Renewal Contract | previousContractId, total, visitsIncluded, terms — "Create renewal" button on the contract page |
| 18 | ☑ | ☐ | ADMIN | POST | `/contracts` | Create Contract | customerId, poolId, planId, startsAt, signerName, signerTitle, notes |
| 19 | ☑ | ☐ | BOTH | GET | `/contracts/{{contractId}}/pdf` | Download Contract PDF | Via the phase-00 `downloadPdf` helper |

**Not wired in the web apps (technician app, see "Mobile apps" below)** — use these Postman requests (or, once its TA track is done, the technician app) to create test data when a screen above needs it:

- POST `/quotes` — Request Quote

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] Shared PDF helper from phase 00 (fetch with Bearer → blob → open/download; `?inline=true` to view) — reused as-is on both apps.
- [x] `POST /quotes` is a TECH/office request — out of scope (no UI screen creates a quote directly; installation quotes come from phase 04's sign-up approval, repair quotes from the technician app).
- [x] Deleted `pure_pool_backoffice_admin_dashboard/src/Components/Quotes/data.ts` and `.../Contracts/data.ts`.
- [x] Website now has Quote accept/decline (existing screen, rewired) and a new Contract signing screen (`/contracts`, `/contracts/:id`) — the backend issues the invoice on signing. Invoice/Payment itself is phase 08's (Billing) folder; this phase only links to `/invoices` after accept/sign.
- [x] Website "My Contracts" (`/contracts`) lists the customer's agreements with status; admin Contracts page already had the near-expiry ("Ending soon") tab and now has a working "Create renewal" button. A fuller "My plan" dashboard (upcoming visits, free extra visits left) is a bigger product feature with no backing endpoint in this folder — not built, see Notes.
- [x] Types for every request/response, from the real backend models/services (admin: `I`-prefixed, exported from `src/types/index.ts`; website: exported from each `*ServiceApi.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces.
- [x] Admin `npm run build` and website `npm run lint` + `npm run build` pass.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F07-01 | Installation flow (guide §Main sequences 2): admin prices the auto INSTALLATION quote (plan + start date) and sends → website customer sees it in Pending → accepts → a contract appears → customer signs → an invoice is issued (check in phase 08). | Every step succeeds in the UI, data persists after reload |
| F07-02 | Website: decline a quote with a reason → admin sees DECLINED; customer reopens → back to pending. | Every step succeeds in the UI, data persists after reload |
| F07-03 | Admin: send a reminder; revise and resend; cancel a quote → the website list updates. | Every step succeeds in the UI, data persists after reload |
| F07-04 | Repair flow: repair quote from Postman → admin prices/sends → customer accepts → `repair-sign` → 50 % deposit invoice. | Every step succeeds in the UI, data persists after reload |
| F07-05 | Both: download/open the quote and contract PDFs. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E07-01 | List Quotes | Admin + Website | UI action sends `GET /quotes` with Bearer auth, gets 2xx, UI reflects the result |
| E07-02 | Get Quote Details | Admin + Website | UI action sends `GET /quotes/{{quoteId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E07-03 | Price Quote | Admin | UI action sends `PATCH /quotes/{{quoteId}}/price` with Bearer auth, gets 2xx, UI reflects the result |
| E07-04 | Send Quote to Customer | Admin | Deferred — not called directly, see Notes and [need-to-discussion.md D-07](../need-to-discussion.md#d-07) |
| E07-05 | Accept or Decline Quote | Website | UI action sends `POST /quotes/{{quoteId}}/respond` with Bearer auth, gets 2xx, UI reflects the result |
| E07-06 | Sign Accepted Repair Quote | Website | UI action sends `POST /quotes/{{quoteId}}/repair-sign` with Bearer auth, gets 2xx, UI reflects the result |
| E07-07 | Issue Repair Balance Invoice | Admin | Deferred — no screen calls it yet, see Notes and [need-to-discussion.md D-03](../need-to-discussion.md#d-03) |
| E07-08 | Reopen Declined Quote | Website | UI action sends `POST /quotes/{{quoteId}}/reopen` with Bearer auth, gets 2xx, UI reflects the result |
| E07-09 | Download Quote PDF | Admin + Website | UI action sends `GET /quotes/{{quoteId}}/pdf` with Bearer auth, gets 2xx, UI reflects the result |
| E07-10 | Send Quote Reminder | Admin | UI action sends `POST /quotes/{{quoteId}}/remind` with Bearer auth, gets 2xx, UI reflects the result |
| E07-11 | Change and Resend Quote | Admin | UI action sends `POST /quotes/{{quoteId}}/revise` with Bearer auth, gets 2xx, UI reflects the result |
| E07-12 | Cancel Quote | Admin | UI action sends `POST /quotes/{{quoteId}}/cancel` with Bearer auth, gets 2xx, UI reflects the result |
| E07-13 | List Contracts | Admin + Website | UI action sends `GET /contracts` with Bearer auth, gets 2xx, UI reflects the result |
| E07-14 | Get Contract Details | Admin + Website | UI action sends `GET /contracts/{{contractId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E07-15 | Update Contract Term | Admin | UI action sends `PATCH /contracts/{{contractId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E07-16 | Sign Contract | Website | UI action sends `POST /contracts/{{contractId}}/sign` with Bearer auth, gets 2xx, UI reflects the result |
| E07-17 | Create Renewal Contract | Admin | UI action sends `POST /contracts/renewals` with Bearer auth, gets 2xx, UI reflects the result |
| E07-18 | Create Contract | Admin | UI action sends `POST /contracts` with Bearer auth, gets 2xx, UI reflects the result |
| E07-19 | Download Contract PDF | Admin + Website | UI action sends `GET /contracts/{{contractId}}/pdf` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Admin `createQuote` → `POST /quotes` is office/technician, but no "new quote" screen exists in the design (quotes only originate from phase 04's sign-up approval or the technician app) — not built, matches the existing design.
- [x] Admin `updateQuote` → split into the real endpoints: `PATCH /quotes/:id/price` (pricing, with `send` to price-and-send in one step), `POST /quotes/:id/revise` (reopen a sent/declined/expired quote for new prices), `POST /quotes/:id/cancel` (withdraw). The old single mock mutation became four real ones.
- [x] Admin `deleteContract` → no endpoint; removed the old "Terminate" action. `updateContract` can only change the start date, notes, expected signer and visits included (`PATCH /contracts/:id`) — the edit modal now only exposes those fields, with a note when the term can't move (installation already completed).
- [x] `POST /quotes/:id/send` is never called directly — the UI's "Send to customer" action always goes through `PATCH /quotes/:id/price {..., send: true}`, and the backend's `priceQuote` calls `sendQuote` server-side when `send` is set. No screen needs the bare re-send of an already-priced DRAFT quote (sending a draft that's already priced isn't a flow this design has), so the standalone endpoint stays unwired.
- [x] `POST /quotes/:id/repair-balance` needs a `repairVisitId` for a *completed* REPAIR visit — that only exists once Field Operations (phase 09) marks a repair visit done. The RTK mutation (`useIssueRepairBalanceMutation`) is ready; the screen that calls it belongs with phase 09's visit-completion flow, not this one.
- [x] Quote pricing for `INSTALLATION` quotes needs a plan: added a plan selector (from phase 03's `GET /plans`) to the admin pricing form, only shown for that kind — matches the "guide §Main sequences 2" flow (price + plan + start date).
- [x] Website quote accept, on an `INSTALLATION` quote, redirects to the new `/contracts/:id` sign page (using the `contractId` the backend returns); on a `REPAIR` quote needing a signature, it shows an inline sign form on the same page (matching `POST /quotes/:id/repair-sign`, which is quote-scoped, not a separate screen); otherwise it links to `/invoices` (phase 08).
- [x] Removed the quotes list page's duplicate "preview in a modal" (`QuoteDetailsModal`) — the dedicated `/quotes/:id` page already covers the same ground with real data; keeping both would have doubled the wiring for no reason.

- 

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

### CA — customer app (`purepool_main_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) (PDF waits for Q-38) | 2026-11-30 | — |

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/contracts` | Contracts list, My plans current plan, Profile plan line, Pool detail plan row |
| 2 | ☑ | ☐ | GET | `/contracts/{{contractId}}` | Contract details (new screen `(main)/contract-details?contractId=`) |
| 3 | ☑ | ☐ | POST | `/contracts/{{contractId}}/sign` | Sign form on Contract details |
| 4 | ☑ | ☐ | GET | `/contracts/{{contractId}}/pdf` | Wired 2026-12-01 (Q-38): Download PDF on the contract details (`expo-file-system` + `expo-sharing`). |
| 5 | ☑ | ☐ | GET | `/quotes` | Quotes list (new screen `(main)/quotes`, Home quick action "Quotes"), tabs Pending / Accepted / Past |
| 6 | ☑ | ☐ | GET | `/quotes/{{quoteId}}` | Quote details (new screen `(main)/quote-details?quoteId=`) |
| 7 | ☑ | ☐ | POST | `/quotes/{{quoteId}}/respond` | Accept / Decline (reason + note dialog) |
| 8 | ☑ | ☐ | POST | `/quotes/{{quoteId}}/repair-sign` | Sign form for an accepted repair quote |
| 9 | ☑ | ☐ | POST | `/quotes/{{quoteId}}/reopen` | Reopen a declined quote |
| 10 | ☑ | ☐ | GET | `/quotes/{{quoteId}}/pdf` | Wired 2026-12-01 (Q-38): Download PDF on the quote details (`expo-file-system` + `expo-sharing`). |

**Tasks**

- [x] Wire row 1. A pending customer gets 403 `ACCOUNT_PENDING_REVIEW`: hide the plan line.
- [x] **New screens (decided 2026-11-30, [D-09](../need-to-discussion.md#d-09)):** Quotes list (Pending / Accepted / Past) + detail with accept, decline (reason), repair sign, reopen and PDF, opened from Home "Quotes"; Contracts list + detail with sign and PDF (the empty Contracts screen); My plans (task 03). Built in the app's existing design, with the website's quote and contract pages (task 07 web) as the model for data and actions. This completes the installation journey in the app.
- [ ] PDFs need `expo-file-system` + `expo-sharing` (new packages, [Q-38](../../01-discovery/qa.md)).

**Device test case:** CA 07-01: approved customer with an active contract → Profile and Pool detail show the plan name; a pending customer sees no plan line and no error.

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

**Screen:** `(main)/request-quote` (4-step wizard, `src/features/quick-action/RequestQuoteScreen.tsx`, `data.ts`), opened from the "+" sheet and from Work Done → "Request a quote".

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | POST | `/quotes` | Request quote → Submit |

| App field | Backend (`quoteRequest`, strict) |
|---|---|
| Issue type ids | `category`: upper-case the ids → `EQUIPMENT_FAILURE, WORN_PART, LEAK, STRUCTURAL_DAMAGE, UPGRADE_RECOMMENDED, OTHER` (exact match) |
| Customer name (free text) | `poolId` (required) via the pool picker of task 06 |
| Affected equipment | `affectedEquipment` (text) or `affectedEquipmentId` |
| Replacement part | `replacementPart` (text) or `replacementPartId` (a `PART` catalog item) |
| Quantity / labour hours | `partQuantity` (> 0) / `labourHours` (≤ 200) |
| Can wait / Do soon / Doing now | `CAN_WAIT / DO_SOON / DOING_NOW` |
| Photos | upload first, `photos: [url]` (max 10, **at least 2** by policy `minTechnicianPhotos`) |
| Customer note / office note | `customerNote` / `officeNote` |
| (from Work Done) | `visitId` (own visit on that pool); `kind` defaults to `REPAIR` |

**Tasks**

- [x] Map as above; show the 422 messages (fewer than 2 photos, missing pool).
- [x] Work Done "Request a quote" (no-op in `serviceVisitStore.ts`) opens this screen with `poolId` and `visitId` filled.
- [x] Delete the quick-action mock data the screen no longer needs.

**Device test cases:** TA 07-01: submit a quote request with 2 photos → Back Office › Quotes › To price shows it with photos and notes; TA 07-02: submit with 1 photo → backend message shown, nothing created.

### Built 2026-11-30 (CA and TA, `tsc` and `expo lint` pass with 0 errors)

**CA, contracts** (`api/contractApi.ts`, `contractTypes.ts`, `features/contracts/*`)
- Contracts screen (was an empty header): list cards with number, status badge, plan, pool, term dates, days left, yearly price. Contract details: summary, term, visits, price, inclusions if the backend sends them, signed-by info; for `AWAITING_SIGNATURE` the sign form (name prefilled from `/auth/me`, optional title, "I agree" checkbox from the auth screens) → `POST /sign`, toast "Contract signed" (plus "Your invoice is ready." when the response has an invoice). Invalidates `Contract` and `Pool`.
- My plans: "Your Current Plan" card (taps open the contract) above "Available Plans". Profile line "<plan name> plan · Since <year>" from the first ACTIVE contract, hidden when none or on any error (pending 403 included). Pool detail "Maintenance Contact" row restored from the Flutter design with the contract of that pool (subtitle "Renews <date>" / "Awaiting your signature" / "Signed"), tap opens the contract.
- "Current" contract = ACTIVE, else SIGNED, else AWAITING_SIGNATURE; expired, cancelled and draft are never current. A `SIGNED` contract means signed with the invoice issued and not yet paid.

**CA, quotes** (`api/quoteApi.ts`, `quoteTypes.ts`, `features/quotes/*`)
- Quotes list with Pending / Accepted / Past tabs, cards with number, status chip, title or kind, pool, date, days left, total; pull-to-refresh and "Load more". Quote details: total card, status note, line items, subtotal / VAT / total, photos, office message, technician note, technician. Actions by status: Accept and Decline (dialog with the website's five reasons plus an optional note), repair signature form ("Sign & get invoice"), Reopen, "View contract" when the quote has a `contractId`. Accept / Decline / Reopen are hidden when the quote is past its deadline (`daysLeft < 0`, the backend would answer 409). Accept asks for no confirmation, as on the website.
- Notifications: a `Quote` notification opens Quote details and a `Contract` notification opens Contract details (the backend's exact `resourceType` strings); other types are only marked read until their tasks.
- After an accepted non-installation quote or a repair signature the app says an invoice was issued but cannot link to it (Invoices screen = task 08).

**TA, Request a quote** (`api/quotesApi.ts`, `RequestQuoteScreen.tsx`)
- Submit validates (pool picked, quantity integer ≥ 1, labour 0–200, texts ≤ 200 and notes ≤ 4000 characters, **2 to 10 photos**), uploads the photos, then `POST /quotes` with `poolId`, `category` (upper-cased issue id, omitted when none chosen), `partQuantity`, `labourHours`, urgency, texts, `photos`, and `visitId` only when the request came from Work Done and the pool was not changed (the backend would answer 422 otherwise). The submit button is disabled while sending; backend errors are shown; success keeps the existing "Quote Sent Successfully" dialog. Work Done "Request a quote" opens the screen with `poolId`, `poolName`, `visitId` prefilled.
- The issue type is not required (the backend treats `category` as optional, default `OTHER`); one line in `validate()` makes it mandatory if the owner wants it.

**Not built / open:** PDF download for quotes and contracts (Q-38: `expo-file-system` + `expo-sharing` not approved). Route typing: `.expo/types/router.d.ts` is regenerated at the next Expo start; the new routes are pushed with an `as Href` cast until then.

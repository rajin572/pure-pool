# Phase 08 — Billing

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-24 | — | `05-delivery/reports/08-billing.md` (write when done) |

Postman folder **Billing**: 16 requests, **16 in scope**.

## Depends on

Phase 07 (signed contract → issued invoice).

## Screens and files

**Admin dashboard**

- Invoices (`pure_pool_backoffice_admin_dashboard/src/pages/Invoices/`, `pure_pool_backoffice_admin_dashboard/src/Components/Invoices/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/invoices/invoicesApi.ts`) → list `tab=paid|waiting|overdue`, summary, details (events = payment history), next-number, create manual, issue draft, mark as paid (`manual-payment`), remind, void, PDF
- Pending charges (extra visits, excess chemicals) → new screen `pure_pool_backoffice_admin_dashboard/src/pages/PendingCharges/PendingChargesPage.tsx` (MONEY nav section) → list by status tab, review (approve = invoice issued automatically, waive = no charge), issue invoice for an already-approved charge that wasn't auto-invoiced
- Extra-visit allowance (`GET /pools/:id/extra-visit-entitlements`) → wired as a new "Extra visits" sub-tab on the Customer detail page's Pools tab (`Components/Customers/CustomerPoolsTab.tsx`), since it's naturally pool-scoped billing info and that screen already exists. `POST /visits/:id/complimentary-entitlement` stays unwired — it needs a Visit detail screen, which is phase 09's (Field Operations) territory.

**Website**

- Billing + Invoices pages (`pure_pool_backoffice_website/src/service/BillingService/`): list `tab=paid|outstanding&sort=newest|oldest|amount-desc|amount-asc`, details, PDF. Both `/billing` and `/invoices` render the same `InvoicesClient` (that was already true before this phase, not a new duplication).
- Pay → `POST /invoices/:id/payment-intent` → Stripe card form (`@stripe/stripe-js`, `@stripe/react-stripe-js`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`). Payment confirmation arrives through the backend Stripe webhook. **Wired 2026-12-01** (`components/invoices/InvoicePayment.tsx`).

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | BOTH | GET | `/invoices` | List Invoices |  |
| 2 | ☑ | ☐ | BOTH | GET | `/invoices/{{invoiceId}}` | Get Invoice Details |  |
| 3 | ☑ | ☐ | ADMIN | POST | `/invoices` | Create Manual Invoice | customerId, poolId, kind, status, items, notes |
| 4 | ☑ | ☐ | ADMIN | POST | `/invoices/{{invoiceId}}/manual-payment` | Record Received Offline Payment |  |
| 5 | ☑ | ☐ | WEB | POST | `/invoices/{{invoiceId}}/payment-intent` | Create Stripe Payment Intent | Wired 2026-12-01; Pay shows only with a publishable key (blockers B-01) |
| 6 | ☑ | ☐ | ADMIN | GET | `/invoices/summary` | Get Invoice Summary |  |
| 7 | ☑ | ☐ | ADMIN | GET | `/invoices/next-number` | Preview Next Invoice Number |  |
| 8 | ☑ | ☐ | ADMIN | POST | `/invoices/{{invoiceId}}/issue` | Send Draft Invoice |  |
| 9 | ☑ | ☐ | ADMIN | POST | `/invoices/{{invoiceId}}/remind` | Send Payment Reminder |  |
| 10 | ☑ | ☐ | ADMIN | POST | `/invoices/{{invoiceId}}/void` | Void Invoice | reason |
| 11 | ☑ | ☐ | BOTH | GET | `/invoices/{{invoiceId}}/pdf` | Download Invoice PDF |  |
| 12 | ☑ | ☐ | ADMIN | GET | `/pending-charges` | List Pending Charges |  |
| 13 | ☑ | ☐ | ADMIN | POST | `/pending-charges/{{pendingChargeId}}/review` | Review Pending Charge | approve, amount, notes |
| 14 | ☑ | ☐ | ADMIN | POST | `/pending-charges/{{pendingChargeId}}/invoice` | Invoice Approved Charge | amount |
| 15 | ☑ | ☐ | ADMIN | GET | `/pools/{{poolId}}/extra-visit-entitlements` | Get Pool Extra Visit Allowance |  |
| 16 | ☑ | ☐ | ADMIN | POST | `/visits/{{visitId}}/complimentary-entitlement` | Record Completed Extra Visit Allowance | Wired 2026-11-29: "Apply free extra visit" button in the Schedule visit drawer (`Components/Schedule/ScheduleDetailPanel.tsx`), shown for COMPLETED `EXTRA`/`EMERGENCY` visits. The toast says whether the free visit was used, was already recorded, or the allowance is spent and a pending charge was queued; backend refusals (e.g. `Completed extra visit required`) show as the error toast. See [D-04](../need-to-discussion.md#d-04) |

## Tasks

- [x] Old admin `mark-as-paid` / `send-reminder` paths → `manual-payment` / `remind`.
- [x] Stripe card payment wired on the website (2026-12-01). Needs the publishable key in `.env.local` and the backend webhook reachable from Stripe.
- [ ] Paying the installation invoice activates the contract and books the installation job → check it on the schedule in phase 09.
- [x] Types for every request/response, from the Postman example responses and the backend's `invoiceView()`/models (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces (admin `Components/Invoices/data.ts`; website `MOCK_INVOICE_RECORDS` and the orphaned, never-rendered `components/billing/` folder).
- [x] Admin `npm run build` and website `npm run lint` + `npm run build` pass.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F08-01 | Admin: the invoice from phase 07 shows in Waiting; mark as paid → moves to Paid, the event appears in history, the contract becomes active. | Every step succeeds in the UI, data persists after reload |
| F08-02 | Admin: create a manual invoice using the previewed next number → issue → send a reminder → void another one. | Every step succeeds in the UI, data persists after reload |
| F08-03 | Website: the customer sees outstanding/paid invoices with sorting; opens the PDF; (Stripe test card if available). | Every step succeeds in the UI, data persists after reload |
| F08-04 | Admin: approve a pending charge → an invoice is issued. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E08-01 | List Invoices | Admin + Website | UI action sends `GET /invoices` with Bearer auth, gets 2xx, UI reflects the result |
| E08-02 | Get Invoice Details | Admin + Website | UI action sends `GET /invoices/{{invoiceId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E08-03 | Create Manual Invoice | Admin | UI action sends `POST /invoices` with Bearer auth, gets 2xx, UI reflects the result |
| E08-04 | Record Received Offline Payment | Admin | UI action sends `POST /invoices/{{invoiceId}}/manual-payment` with Bearer auth, gets 2xx, UI reflects the result |
| E08-05 | Create Stripe Payment Intent | Website | Open an outstanding invoice → Pay → `POST /invoices/{{invoiceId}}/payment-intent` 2xx → card `4242 4242 4242 4242` → "Payment sent" → the invoice turns Paid without a reload. Also: `4000 0000 0000 0002` shows a decline message, `4000 0027 6000 3184` completes the 3-D Secure window inside the dialog |
| E08-06 | Get Invoice Summary | Admin | UI action sends `GET /invoices/summary` with Bearer auth, gets 2xx, UI reflects the result |
| E08-07 | Preview Next Invoice Number | Admin | UI action sends `GET /invoices/next-number` with Bearer auth, gets 2xx, UI reflects the result |
| E08-08 | Send Draft Invoice | Admin | UI action sends `POST /invoices/{{invoiceId}}/issue` with Bearer auth, gets 2xx, UI reflects the result |
| E08-09 | Send Payment Reminder | Admin | UI action sends `POST /invoices/{{invoiceId}}/remind` with Bearer auth, gets 2xx, UI reflects the result |
| E08-10 | Void Invoice | Admin | UI action sends `POST /invoices/{{invoiceId}}/void` with Bearer auth, gets 2xx, UI reflects the result |
| E08-11 | Download Invoice PDF | Admin + Website | UI action sends `GET /invoices/{{invoiceId}}/pdf` with Bearer auth, gets 2xx, UI reflects the result |
| E08-12 | List Pending Charges | Admin | UI action sends `GET /pending-charges` with Bearer auth, gets 2xx, UI reflects the result |
| E08-13 | Review Pending Charge | Admin | UI action sends `POST /pending-charges/{{pendingChargeId}}/review` with Bearer auth, gets 2xx, UI reflects the result |
| E08-14 | Invoice Approved Charge | Admin | UI action sends `POST /pending-charges/{{pendingChargeId}}/invoice` with Bearer auth, gets 2xx, UI reflects the result |
| E08-15 | Get Pool Extra Visit Allowance | Admin | UI action sends `GET /pools/{{poolId}}/extra-visit-entitlements` with Bearer auth, gets 2xx, UI reflects the result |
| E08-16 | Record Completed Extra Visit Allowance | Admin | Deferred — see Notes (needs a Visit detail screen, phase 09) and [need-to-discussion.md D-04](../need-to-discussion.md#d-04) |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23, resolved 2026-11-24):

- [x] Admin `updateInvoice`, `deleteInvoice` → no endpoints. Removed; `issue` covers sending a draft and `void` (with an optional reason) covers withdrawing an unpaid invoice — there is no edit-after-create or hard-delete on the backend.
- [x] Admin `markInvoiceAsPaid` → `POST /invoices/:id/manual-payment`; `sendInvoiceReminder` → `POST /invoices/:id/remind`. Both wired as-is.

**Decisions made while building (2026-11-24):**

- **Pending charges** needed a new screen (none existed): `pages/PendingCharges/PendingChargesPage.tsx`, added to the admin nav under MONEY next to Invoices/Contracts. Tabs by status (Needs review / Approved / Invoiced / Waived); the review modal approves (auto-issues the invoice in the same call, per `reviewPendingCharge`'s `chargeNow` logic) or waives (no charge). A separate "Issue invoice" row action covers the edge case where a charge is `APPROVED_FOR_QUOTE` but wasn't auto-invoiced (e.g. the `chargeExcessToCustomer` policy was off when it was approved) — that's `POST /pending-charges/:id/invoice`.
- **Extra visit allowance** is split in two, per the backend's own design (`applyExtraVisitAllowance` runs automatically on visit completion; the manual endpoint is a fallback). `GET /pools/:id/extra-visit-entitlements` is wired as a new "Extra visits" sub-tab on the Customer detail page's Pools tab (`CustomerPoolsTab.tsx`) — it's pool-scoped billing info and that screen already existed. `POST /visits/:id/complimentary-entitlement` stays unwired: it needs a Visit detail screen to host the action, and no such screen exists yet in admin (it's phase 09 — Field Operations — territory). Logged here rather than guessed at.
- **Card payment built 2026-12-01 (supersedes the next sentences and the `STRIPE_WEBHOOK_SECRET` note below; the secret is set).** Website: Stripe Payment Element inside the invoice dialog; the dialog cannot be closed while the card is confirming; before showing the form the intent status is read, so a payment already sent is never asked for twice. Paid status comes from the backend: the `Invoice` socket notification reloads the list and the open invoice. App: Stripe payment sheet from Invoice details; "Pay" on Home and Payments opens the invoice due first (the backend takes one payment per invoice, no combined payment); the app web build keeps Pay hidden. Both hide Pay while the publishable key is empty. Residual risk: if the webhook never arrives, Stripe's idempotency key expires after 24 h and a new payment intent could be paid a second time.
- *Old decision (2026-11-24):* **Stripe card payment is deferred**, not partially wired. The backend has a test `STRIPE_SECRET_KEY` but no `STRIPE_WEBHOOK_SECRET` and the website has no `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `@stripe/stripe-js`. Even if a payment intent were created and a card charged client-side, the backend would never be told the payment succeeded (no webhook), so the invoice would stay `ISSUED` forever — a broken-looking flow. Per ADR-0006 (no fake actions), the website's invoice view instead shows "Online card payment isn't available yet — please contact the office" on outstanding invoices, with Download PDF as the only action. The office-side path (admin "Mark as paid" → `manual-payment`) is fully wired and is how payments should be tested until the owner provides a publishable key and configures the webhook.
- **No free-text search on either Invoices list.** The backend's `GET /invoices` has no text-search query key (only `customerId`, `status`, `tab`, `kind`, `sort`), so the admin list dropped the search box it had in its mock version rather than ship an input that silently does nothing. The website keeps a client-side substring filter over the loaded tab (same precedent as the website's Quotes list from phase 07), since matching the already-fetched data isn't a fake backend call, just a narrower one.
- **Admin Invoices list KPI cards and tab counts are real**, from `GET /invoices/summary` and `GET /invoices`' `meta.counts` — no longer the mock `IInvoiceStats`.
- **Website `components/billing/` was dead code** (`BillingClient`, `BillingHero`, `BillingTable`, `PayInvoiceModal`) — both the `/billing` and `/invoices` routes already rendered `components/invoices/InvoicesClient` before this phase, so nothing imported that folder. Deleted rather than wired, since wiring code nothing renders would be wasted work.
- `STRIPE_WEBHOOK_SECRET` is empty in the backend env, so a card payment made against the local backend won't be confirmed automatically even once the webhook is configured in principle — see the Stripe bullet above for the full reasoning and what to test instead.

Both apps' static gates pass (admin `npm run build`; website `npm run lint` + `npm run build`). Awaiting the owner's manual browser run before this is marked Done.

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

### CA — customer app (`purepool_main_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, card payment 2026-12-01, awaiting the owner's device run) (PDF deferred) | 2026-11-30 | — |

Needs an approved customer with at least one issued invoice (pending customers get 403). **Screens:** `(tabs)/payments`, `(main)/invoice-details`, `(main)/invoices`, Home balance card.

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/invoices` | Payments tabs: Outstanding `?tab=outstanding`, Paid `?tab=paid`, All (no tab); `meta.counts`; Home balance; Invoices (paid list) |
| 2 | ☑ | ☐ | GET | `/invoices/{{invoiceId}}` | Invoice details: `lineItems`, `subtotal`, `taxAmount`, `total`, `dueAt`, `status`, `payments`, `events` |
| 3 | ☑ | ☐ | POST | `/invoices/{{invoiceId}}/payment-intent` | Invoice details "Pay" → Stripe payment sheet (`features/payments/usePayInvoice.ts`) |
| 4 | ☑ | ☐ | GET | `/invoices/{{invoiceId}}/pdf` | Wired 2026-12-01 (Q-38): Download PDF on the invoice details. |

**Tasks**

- [x] Rows: `number, total, balanceDue, displayStatus, dueAt, whatFor, kind`. The design's subtitle ("May 2026 Maintenance Package") → `whatFor` or the first line item. "All" also returns `VOID` invoices: show them with the existing status chip.
- [x] Home balance and "next due" = sum of `balanceDue` and earliest `dueAt` of the outstanding list (the backend has no aggregate for customers).
- [x] VAT: the invoice stores `taxAmount` but no rate (Q-32); show the amount only.
- [x] **Pay** ([Q-37](../../01-discovery/qa.md), 2026-12-01): `@stripe/stripe-react-native` 0.64.0 (runs in Expo Go; Apple Pay and Google Pay would need a development build). Shown only for `status === "ISSUED"` and only with `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` ([B-01](../blockers.md)). No polling: the screen refetches once, then the `Invoice` socket notification refreshes it when the webhook marks it `PAID`.
- [x] Route params carry the invoice `_id`, not the number.
- [x] Delete `payments/data.ts`.

**Device test cases:** CA 08-01: an invoice issued in admin shows under Outstanding with the right total and due date, and the Home balance matches; CA 08-02: admin "Mark as paid" → it moves to Paid after pull-to-refresh; CA 08-03: Invoice details lines and totals match the admin invoice; CA 08-04: Pay with test card `4242 4242 4242 4242` → "Payment sent" → the invoice turns Paid by itself; closing the sheet changes nothing; `4000 0000 0000 0002` shows the decline.

### Built 2026-11-30 (CA; `tsc` and `expo lint` pass with 0 errors)

**CA** (`api/invoiceApi.ts`, `invoiceTypes.ts`, `features/payments/*`)
- Payments tabs Outstanding / Paid / All call `GET /invoices` (`tab=outstanding|paid`, none for All; 20 per page, "Load more" up to 100, pull-to-refresh). The balance card and the Home balance use the outstanding list (`limit=100`): sum of `balanceDue`, earliest `dueAt`; with none it shows "€0.00" and "No payments due". Tapping the Home balance opens Payments.
- Rows: title `Invoice <number>`, subtitle = first line item, else a label for `whatFor` (an enum `YEARLY_PLAN`, `REPAIR`, `EXTRA_WORK`, not free text), total plus "€x left" when partly paid, "Due <date>" or "Paid <date>". `displayStatus` → chip: `WAITING` Awaiting payment (orange), `OVERDUE` red, `PAID` green, `VOID` grey (VOID shows only in All; DRAFT is never returned to customers).
- Invoice details (`GET /invoices/:id`, route param = `_id`): total card coloured by status, due / paid / overdue-days / voided line, line items, subtotal, VAT amount only (no rate, Q-32), total, a Payments list from `payments[]` (Card or "Received by the office"), pool and notes. The `events` timeline is not shown (it holds internal entries such as VIEWED and REMINDER_SENT).
- `(main)/invoices` is a new Paid-invoices list (the route had only a mock); a row opens Invoice details.
- Empty state: "No invoices yet. Your invoices will appear here once the office issues them." when `meta.counts.all` is 0. Tab count badges are not shown (`counts.all` excludes VOID, so it would not match the All list).
- Deleted: `payments/data.ts`, the mock `InvoicesScreen` in `SimpleScreens.tsx`, the `INVOICES` mock, `homeData.ts` (balance dummies).

**Hidden on purpose** (Pay buttons were added on 2026-12-01, see Tasks): PDF download (Q-38: `expo-file-system` + `expo-sharing` not approved).

### TA — technician app

Nothing in this folder.

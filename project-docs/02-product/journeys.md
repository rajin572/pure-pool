# User journeys

Sources: `backend_purepool/docs/{API_IMPLEMENTATION_GUIDE.md,BUSINESS_RULES.md,AUTOMATION_CHECK.md,CLIENT_DECISIONS_AND_CHANGELOG.md,SYSTEM_OVERVIEW_BN.md}`, `backend_purepool/README.md`, `backend_purepool/src/services/{auth,customers,support}.service.js`. Snapshot 2026-11-23. Upstream docs are owned by the backend team — this is a summary; re-check the source if it changed.

Each journey is a list of steps, with the actor and the endpoint for each step. "Auto" means the backend does the step itself (an event handler or the background worker). Paths are relative to `/api/v1`. Status names come from the backend; for the full value lists see [data-model](../04-architecture/data-model.md). Terms are defined in the [glossary](../01-discovery/glossary.md), and permissions in [roles.md](roles.md).

Actors:
- **Customer**: the website or the customer app.
- **BO**: Back Office staff (any office role).
- **Tech**: the technician app. Not in this repo.
- **Auto**: the backend.
- **Stripe**: the payment provider.

The backend's own summary of these flows is in `API_IMPLEMENTATION_GUIDE.md` "Main sequences" (lines 89–95) and `BUSINESS_RULES.md` "Lifecycle".

---

## 1. Customer onboarding

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | Customer | Fills in the optional free-quote / contact form (no account needed). | `POST /public/leads` |
| 2 | Customer | Registers. The response contains tokens, and a 6-digit code is emailed. | `POST /auth/register` |
| 3 | Customer | Enters the code. Can ask for a new one. | `POST /auth/verify-email`, `POST /auth/resend-verification` |
| 4 | Customer | Uploads pool photos (up to 4). | `POST /uploads` |
| 5 | Customer | Completes the pool wizard and submits. Progress can be read back. | `POST /onboarding/pool {…, submit:true}`, `GET /onboarding` |
| 6 | Auto | Alerts the office that a sign-up was submitted. | Socket `office:alert` |
| 7 | BO | Opens the sign-up (waiting days, missing fields) and corrects the pool data if needed. | `GET /signups`, `GET /signups/:id`, `PATCH /pools/:id` |
| 8 | BO | Approves the sign-up, or turns it down with a reason. Approval needs a verified email (409 otherwise). | `POST /signups/:id/review {approve, reason}` |
| 9 | Auto | **On approval:** the account becomes approved and an INSTALLATION quote appears in "Quotes to price". **On turn-down:** the account is rejected and its tokens stop working (401). | `customers.service.js` `reviewSignup`; `AUTOMATION_CHECK.md` |

Between steps 2 and 9 the customer is **pending**. Only the routes listed in [roles.md](roles.md#pending-customer-restriction) work. Everything else returns `403 ACCOUNT_PENDING_REVIEW`, and the UI should show "your account is being reviewed" (`SYSTEM_OVERVIEW_BN.md` §3).

## 2. Installation (from approved sign-up to active maintenance)

```mermaid
sequenceDiagram
  actor C as Customer
  actor BO as Back Office
  participant API as Backend (Auto)
  actor T as Technician app
  participant S as Stripe
  API->>BO: INSTALLATION quote in "Quotes to price"
  BO->>API: PATCH /quotes/:id/price (plan, proposedStartAt, send)
  API->>C: notification "quote sent"
  C->>API: POST /quotes/:id/respond {accept:true}
  API->>API: create contract (locked price)
  C->>API: POST /contracts/:id/sign
  API->>C: invoice issued (installation + year 1)
  alt card
    C->>API: POST /invoices/:id/payment-intent
    C->>S: pay with clientSecret
    S->>API: POST /webhooks/stripe
  else offline
    BO->>API: POST /invoices/:id/manual-payment
  end
  API->>API: contract ACTIVE, term fixed, installation job booked on start date
  API->>T: auto-assign (or BO assigns)
  T->>API: POST /visits/:id/report, POST /visits/:id/complete-installation
  API->>API: schedule + weekly/fortnightly visits until contract end, same technician
```

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | BO | (Optional) Sets or moves the contract start date before installation. | `PATCH /contracts/:id {startsAt}` |
| 2 | BO | Prices the quote (plan, start date, preferred time, validity, message) and sends it. | `PATCH /quotes/:id/price {…, send}` or `POST /quotes/:id/send` |
| 3 | Customer | Reviews the quote. Accepts, or declines with a reason. Can reopen a declined quote while it is still valid. | `GET /quotes/:id`, `POST /quotes/:id/respond`, `POST /quotes/:id/reopen` |
| 4 | Auto | Creates the contract on acceptance (locked price, plan snapshot, visits per year). | — |
| 5 | Customer | Signs the contract (name, title, agree). | `POST /contracts/:id/sign` |
| 6 | Auto | Issues the invoice for installation + the first year. | — |
| 7 | Customer / BO | Pays by card, or BO marks the invoice as paid (see journey 8). | `POST /invoices/:id/payment-intent` / `POST /invoices/:id/manual-payment` |
| 8 | Auto | Activates the contract. **The 12-month term is fixed now**: the start date BO set, otherwise the payment date (client decision #1). Books the INSTALLATION job on the quote's start date. | — |
| 9 | Auto / BO | Assigns a technician: the worker does it, or BO uses the schedule board. | `POST /visits/:id/assign`, `GET /schedule/board` |
| 10 | Tech | Does the visit flow and submits the report, then completes the installation. | `POST /visits/:id/report`, `POST /visits/:id/complete-installation` |
| 11 | Auto | Activates the pool and creates the schedule (preferred day, otherwise the installation weekday; same technician). Generates visits until the contract end. | `AUTOMATION_CHECK.md` |

BO can also create a maintenance schedule by hand: `POST /schedules {poolId, frequency, weekDay, startTime, technicianId, replace}`.

## 3. Maintenance visit

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | Auto | Every hour, generates weekly or fortnightly visits 35 days ahead. | worker |
| 2 | Auto / BO | Assigns a technician (auto every minute, or "Auto-assign all", or manually). Moves or cancels visits as needed. | `POST /visits/auto-assign`, `POST /visits/:id/assign`, `PATCH /visits/:id/reschedule` (409 `VISIT_CONFLICT` → `force`), `PATCH /visits/:id/status {CANCELLED, reasonCode}`, `POST /visits/:id/restore` |
| 3 | Tech | Opens today's work and the visit details. | `GET /technician/home`, `GET /visits/:id` |
| 4 | Tech | Sets the visit to EN_ROUTE. **The customer is notified.** Then sets it to IN_PROGRESS. | `PATCH /visits/:id/status` |
| 5 | Tech | Confirms the pool data (price-relevant changes go to BO review), saves each step as a draft, records chemicals, parts and equipment. | `POST /pools/:poolId/corrections`, `PUT /visits/:id/report/draft`, `/equipment*` |
| 6 | Tech | Submits the report. | `POST /visits/:id/report` |
| 7 | Auto | Adds the automatic flags. Excess chemicals create a pending charge. Alerts the office. | — |
| 8 | BO | Reviews the report: readings table and flags. | `GET /visit-reports?status=TO_CHECK`, `GET /visit-reports/:id` |
| 9a | BO | **Approves.** The visit is completed, the report is published to the customer, and the customer is notified. | `POST /visit-reports/:id/review {approve:true}` |
| 9b | BO | **Sends back** with the issues to fix. The visit returns to in progress and the technician fixes and resubmits. | `POST /visit-reports/:id/review {approve:false, reason, issues[]}` |
| 10 | Customer | Sees the approved report and the water condition. | `GET /visit-reports`, `GET /pools/:id/water` |
| 11 | BO | Approves or waives any pending charge for chemicals. Approval issues the invoice. | `GET /pending-charges`, `POST /pending-charges/:id/review` |

## 4. Customer service request

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | Customer | Creates a request (pool, kind, urgency, description, attachments). It gets an `SR-` number. | `POST /uploads`, `POST /service-requests` |
| 2 | Auto | If the kind is EMERGENCY or the urgency is URGENT or EMERGENCY, also opens an incident (`EM-`). Alerts the office. | `requests.service.js` `createRequest` |
| 3 | Customer | Tracks the request (Submitted / Scheduled / In progress / Completed), or cancels it. | `GET /service-requests?tab=`, `POST /service-requests/:id/cancel` |
| 4 | BO | Assigns the request with a time. Without a technician it is auto-assigned. This creates an EXTRA job (EMERGENCY for leaks). | `POST /service-requests/:id/assign {scheduledAt, technicianId?}` |
| 5 | Auto | Notifies the customer that the request was assigned. | — |
| 6 | BO | (Optional) Cancels the assignment. | `POST /service-requests/:id/unassign` |
| 7 | Tech | Does the visit and submits the report (as in journey 3). | — |
| 8 | BO | Approves the report. | `POST /visit-reports/:id/review` |
| 9 | Auto | Closes the request (DONE) with a visit summary. Uses the **free extra visit** for the contract year, or, if it is used up, creates a **pending charge**. | `AUTOMATION_CHECK.md` |
| 10 | BO | Verifies the pending charge. Approval issues an invoice. | `POST /pending-charges/:id/review`, `/invoice` |

## 5. Repair

```mermaid
sequenceDiagram
  actor T as Technician app
  actor BO as Back Office
  actor C as Customer
  participant API as Backend (Auto)
  T->>API: POST /quotes (REPAIR, ≥2 photos, part, labour hours)
  API->>BO: office alert "quote to price"
  BO->>API: PATCH /quotes/:id/price {send:true}
  C->>API: POST /quotes/:id/respond {accept:true}
  C->>API: POST /quotes/:id/repair-sign
  API->>C: 50 % deposit invoice
  C->>API: pay (Stripe) / BO marks as paid
  API->>API: REPAIR job on quote start date (offered first to the technician who raised it)
  T->>API: POST /visits/:id/report
  BO->>API: POST /visit-reports/:id/review {approve:true}
  API->>C: 50 % balance invoice (automatic)
```

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | Tech | Requests a quote: type, customer, equipment, part, quantity, labour hours, urgency, **at least 2 photos**, notes. The lines are pre-filled from the parts list and the labour rate. | `GET /pools?search=`, `POST /uploads`, `POST /quotes` |
| 2 | BO | Prices and sends the quote. | `PATCH /quotes/:id/price`, `POST /quotes/:id/send` |
| 3 | Customer | Accepts and **signs** (mandatory for every repair, client decision #5). | `POST /quotes/:id/respond`, `POST /quotes/:id/repair-sign {agree, signerName}` |
| 4 | Auto | Issues a 50% deposit invoice. | — |
| 5 | Customer / BO | Pays the deposit (journey 8). | — |
| 6 | Auto | Books a REPAIR job on the quote's start date. | — |
| 7 | Tech → BO | Does the visit, then BO approves the report. | `POST /visits/:id/report`, `POST /visit-reports/:id/review` |
| 8 | Auto | Issues the 50% balance invoice. An office endpoint also exists to issue it by hand. | `POST /quotes/:id/repair-balance` (office) |

## 6. Emergency / incident

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1a | Tech | Reports an incident: pool, severity CAUTION or CRITICAL, type, description, attachments. Caution is stored as HIGH, Critical as CRITICAL. | `POST /incidents` |
| 1b | Customer | Sends an urgent service request, which opens an incident automatically (journey 4). Customers cannot call `POST /incidents`. | `POST /service-requests` |
| 2 | Auto | Sends an office alert. The red emergency banner and the sidebar badge update. | `office:alert`, `GET /dashboard/navigation-counts` |
| 3 | BO | Opens the incident list and detail. | `GET /incidents?tab=emergencies`, `GET /incidents/:id` |
| 4 | BO | **Send technician**: creates and assigns an EMERGENCY job. The incident shows as being handled. | `POST /incidents/:id/dispatch` |
| 5 | Tech | Does the visit and submits the report. | — |
| 6 | BO | **Mark as sorted**, with a note. | `PATCH /incidents/:id {status:"RESOLVED", note}` |

## 7. Contract renewal and expiry

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | Auto | 30 days before the end: tells the office to "prepare the renewal" and sends the customer a notice. | housekeeping |
| 2 | BO | Sees the contract under "Ending soon" (60 days by default). | `GET /contracts?tab=ending-soon` |
| 3 | BO | **Creates the renewal contract by hand** (manual in V1). | `POST /contracts/renewals` |
| 4 | Customer | Signs the renewal. A new invoice is issued, and the customer pays it (journey 8). | `POST /contracts/:id/sign` |
| 5 | Auto | The new contract year resets the free extra visit. | `BUSINESS_RULES.md` decision #2 |
| 6 | Auto | Contracts past their end date expire. Maintenance and schedules stop unless another contract covers the pool. | housekeeping |

## 8. Invoice and payment

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | Auto / BO | An invoice is created automatically (contract signed, repair, pending charge, EXTRA/OTHER quote accepted) or by hand in BO. | `GET /invoices/next-number`, `POST /invoices`, `POST /invoices/:id/issue` |
| 2 | Auto | Notifies the customer in the app and by email. | — |
| 3 | Customer | Sees the invoice under Billing (paid or outstanding) and can download the PDF. | `GET /invoices?tab=`, `GET /invoices/:id`, `GET /invoices/:id/pdf` |
| 4a | Customer | **Card**: gets a `clientSecret` and pays with the Stripe SDK. | `POST /invoices/:id/payment-intent` |
| 4b | Stripe → Auto | The webhook confirms the payment and the invoice becomes paid. **The frontend must fetch the invoice again; the success redirect does not confirm payment** (`SYSTEM_OVERVIEW_BN.md` §4.6). Blocked until `STRIPE_WEBHOOK_SECRET` is set. | `POST /webhooks/stripe` |
| 4c | BO | **Offline**: Mark as paid (bank transfer, cash). | `POST /invoices/:id/manual-payment` |
| 5 | Auto | A paid installation invoice activates the contract (journey 2). A paid deposit books the repair (journey 5). | — |
| 6 | BO | Sends a reminder, or voids the invoice. | `POST /invoices/:id/remind`, `POST /invoices/:id/void` |
| 7 | Auto | Overdue: notifies and emails the customer once, adds an OVERDUE event to the invoice, sends the office a summary. | housekeeping |

## 9. Support chat (AI to human handoff)

```mermaid
flowchart LR
  A[Customer opens chatbot] --> B["POST /conversations {kind: AI_SUPPORT}"]
  B --> C["POST /conversations/:id/ai-reply {text}"]
  C -->|answer| C
  C -->|needs a person| D["POST /conversations/:id/handoff"]
  D --> E[An approved office user is added; SYSTEM message; AI_HANDOFF notification]
  E --> F["Office replies: POST /conversations/:id/messages"]
```

| # | Actor | Step | Endpoint |
|---|---|---|---|
| 1 | Customer | Starts an AI chat. Only customers can do this. | `POST /conversations {kind:"AI_SUPPORT"}` |
| 2 | Customer | Asks a question and gets the AI answer. If OpenAI is not configured the API returns 503. | `POST /conversations/:id/ai-reply {text}` |
| 3 | Customer | Asks for a person. | `POST /conversations/:id/handoff` |
| 4 | Auto | Hands the chat to an approved office user. Adds a SYSTEM message ("started with the app's support assistant…", plus the last question) and notifies that user. Returns 503 if no office user is available. | `support.service.js` `handoff` |
| 5 | BO | Sees the chat under Messages › Customer chats with a handoff banner, then replies and marks it read. | `GET /conversations`, `GET/POST /conversations/:id/messages`, `POST /conversations/:id/read` |
| 6 | Both | Get live updates. | Socket `conversation:join` → `message:new`, `conversation:updated`, `conversation:read` |

Other ways to chat:
- **Direct human support.** `POST /conversations {kind:"CUSTOMER_SUPPORT"}` reuses the customer's open support thread if there is one.
- **Message your technician.** `POST /conversations {participants:[technicianId]}`. A customer can message only the office or a technician who has visits at their pool (`support.service.js` lines 111–125).

## 10. Staff and technician invitation

| # | Actor | Step | Endpoint |
|---|---|---|---|
| S1 | ADMIN / MANAGER | Invites an office user. ADMIN can invite BACK_OFFICE or MANAGER; MANAGER can invite BACK_OFFICE only. **SMTP is required** (503 otherwise). | `POST /staff/invite {email, name, role}` |
| S2 | Auto | Emails a **48-hour** invitation token. | `auth.service.js` `inviteStaff` |
| S3 | New staff | Accepts the invitation and sets a password (**at least 12 characters**). | `POST /staff/accept-invite {token, password}` (public) |
| S4 | New staff | Logs in to Back Office. | `POST /auth/login` |
| S5 | ADMIN | Later edits the name, phone or role, or suspends the account. ADMIN accounts cannot be changed this way. | `PATCH /staff/:id` |
| T1 | BO (office) | Creates a technician: name, email, shift, working days, capacity, area, base location. An employee code `PT-…` is generated if none is given. | `POST /technicians` |
| T2 | Auto | Emails a setup code, **valid for 7 days**. If the email fails, the response returns `setupToken` once so that the office can pass it on. | `auth.service.js` `createTechnician` |
| T3 | Tech | Sets a password in the technician app with the code (at least 10 characters). | `POST /auth/reset-password {resetToken, newPassword}` |
| T4 | Tech | Logs in. Their phone number is managed by the office. | `POST /auth/login` |

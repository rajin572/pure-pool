# Product requirements summary

Sources: `backend_purepool/README.md`, `backend_purepool/docs/{API_IMPLEMENTATION_GUIDE.md,BUSINESS_RULES.md,CLIENT_DECISIONS_AND_CHANGELOG.md,AUTOMATION_CHECK.md,VALIDATION_AND_GAPS.md,ARCHITECTURE.md,SYSTEM_OVERVIEW_BN.md}`, `backend_purepool/src/services/shared/policy.js`, workspace `CLAUDE.md`. Snapshot 2026-11-23. Upstream docs are owned by the backend team — this is a summary; re-check the source if it changed.

Related: [glossary](../01-discovery/glossary.md) · [discovery notes](../01-discovery/notes.md) · [journeys](journeys.md) · [roles](roles.md) · [data model](../04-architecture/data-model.md) · [system architecture](../04-architecture/system-architecture.md)

## 1. Problem and goal

Pure Pool installs and maintains swimming pools in Madrid (`SYSTEM_OVERVIEW_BN.md` §1). The platform runs the whole business in one system:
- customer sign-up
- installation quote, contract, payment
- recurring maintenance visits
- repairs, extra visits, emergencies
- visit reports with water readings
- invoicing
- chat

Goals visible in the sources:
- **One installation-first lifecycle for every customer.** Register, get approved, price the installation quote, accept, sign, pay, install, then 12 months of weekly or fortnightly maintenance, then a manual renewal (`BUSINESS_RULES.md` "Lifecycle").
- **The office checks money and data.** Technicians never create invoices (`BUSINESS_RULES.md` "Field work"). Extra charges, pool-data changes and reports wait for Back Office verification.
- **Routine work runs itself.** Visit generation, technician assignment, expiry and reminders run automatically. Decisions stay manual (`AUTOMATION_CHECK.md`).
- **Commercial rules are configurable** without a code change (`README.md` "Business policies").

## 2. The apps and who uses them

| App | Users (role) | Where it lives | Our scope |
|---|---|---|---|
| **Back Office dashboard** (web) | Office staff: `BACK_OFFICE`, `MANAGER`, `ADMIN` | `pure_pool_backoffice_admin_dashboard/` (Vite + React). Deployed on Netlify (`API_IMPLEMENTATION_GUIDE.md` line 7) | **In scope**: we integrate it with the API |
| **Customer website** (web) | Pool owners: `CUSTOMER`. Also the public (home, pricing, leads) | `pure_pool_backoffice_website/` (Next.js). Deployed on Vercel | **In scope**: we integrate it with the API |
| **Customer mobile app** | `CUSTOMER` | **Not in this repo.** It shares the "Client website and client app" endpoints in the guide | Out of scope for our team (owner not stated in the sources) |
| **Technician app** (mobile) | Field technicians: `TECHNICIAN` | **Not in this repo** | **Out of scope for our team** (see [ADR-0004](../04-architecture/adr/0004-technician-app-out-of-scope.md)) |
| **Backend API** | All of the above | `backend_purepool/` (Node/Express/MongoDB, Socket.IO, background worker). 159 endpoints (`README.md`) | Read-only for us. Owned by the backend team |

## 3. Features per app

The full screen-to-endpoint map is in `API_IMPLEMENTATION_GUIDE.md`. This section lists the features only.

### 3.1 Back Office dashboard (`API_IMPLEMENTATION_GUIDE.md` lines 9–37; `SYSTEM_OVERVIEW_BN.md` §6.3)

- **Shell.** Sidebar badges, a red emergency banner, global search (customers, pools, technicians), notifications, My profile.
- **Overview.** KPI cards, the "Needs your attention" feed (actions View / Price / Review / Assign / Check), "Today's team".
- **Emergency.** Incident tabs (Emergencies / Open / Being handled / Sorted), detail, Send technician, Mark as sorted.
- **Schedule.** A day board with unassigned jobs and requests to schedule, Auto-assign all, and a full calendar. "+ New job" in 3 steps with a suggested technician. A visit drawer: Reassign, Change time (conflict warning + force), Cancel visit with a reason, Undo.
- **Requests.** Customer service requests: tabs, detail with "assigned by" and a visit summary, Assign (auto if no technician is chosen), Cancel assignment.
- **Quotes.** Tabs To price / Sent / Accepted / Declined. A pricing page: lines, VAT, validity of 7/14/30/60 days, start date, preferred time, message, send or save. On sent quotes: reminder, Change and resend, Cancel.
- **Sign-ups.** List with waiting days and progress, missing fields, edit the pool, Approve or Turn down with a reason.
- **Customers.** List with filters (including blocked customers) and a customer page with tabs: overview, pools, visits, money, contracts. Also notes, block, "Set up schedule", Message. A pool drawer (overview, equipment, readings, visit history).
- **Visit reports.** To check / Approved / Sent back, flags, a readings table (should-be, last visit, change, last six), Approve or Send back with issues, Create report (office).
- **Pool details to check.** Pool-correction review, with an optional price adjustment.
- **Technicians.** List (working today, area), detail (This week, recent visits, quotes raised), New technician (sends an invite email), edit (including email and employee number), Not available (impact preview), Mark as available, Remove from team.
- **Invoices.** KPIs, tabs (paid / waiting / overdue), detail with payment history, New invoice, Mark as paid, Send reminder, Void, PDF.
- **Pending charges.** Extra visits and excess chemicals: review (approve = invoice issued) or invoice.
- **Contracts.** Active / Ending soon / Expired, New contract, set or move the start date, renewal, PDF.
- **Messages.** Sections Technicians / Groups / Customer chats, unread counts, read receipts, groups, an AI-handoff banner.
- **Settings.** Staff (invite, edit). Prices and services: plans, labour rate, parts, equipment types and brands, chemicals, water ranges, visit checklist with ordering. Business policies.
- **Audit logs.** `GET /audit-logs` exists for ADMIN and MANAGER. The guide names no BO screen for it.

### 3.2 Customer website and customer app (`API_IMPLEMENTATION_GUIDE.md` lines 39–59; `SYSTEM_OVERVIEW_BN.md` §6.1)

- **Public.** Home with plans (`GET /public/plans`), "Get a free quote" / Contact form (`POST /public/leads`).
- **Auth.** Sign up with a 6-digit email code, log in, forgot password (email → code → new password).
- **Registration wizard.** Address, pool type, size and water, shape, up to 4 photos, equipment notes, Review, Submit. Until approval the customer has limited access ([roles.md](roles.md#pending-customer-restriction)).
- **My Pool.** A pool switcher and tabs: Overview (specs, next visit and technician), Water condition (readings vs ranges, history), Equipment (warranty), Service visits.
- **Service history.** Past reports with readings.
- **Billing.** Invoice list (paid / outstanding, sort), detail, Pay by card (Stripe), PDF.
- **Quotes & proposals.** Pending / Accepted / Past. Detail with items, photos and technician. Accept, Decline (with a reason), Reopen, PDF. Signature for repairs.
- **Contract signing / My plans.**
- **Service requests.** Create (pool, kind, urgency, description, attachments), list by status, cancel.
- **Documents.** Warranties, manuals, certificates.
- **Pool settings.** Address and specs. Some changes apply immediately, others go to office review.
- **Profile.** Name, language (en/es/de/fr/nl), change password, logout.
- **Support chat.** An AI assistant with handoff to a human, human support, and direct messages to the customer's own technician.
- **Notifications.** List, unread count, read-all.
- **Not built yet on the website.** `/contact`, `/contracts-renewals` and `/equipment-manuals-warranties` pages. The APIs exist (`VALIDATION_AND_GAPS.md` #9). Static pages (FAQ, Terms, Privacy, Water safety) have no content API, so the text is hard-coded (`SYSTEM_OVERVIEW_BN.md` §9).

### 3.3 Technician app (`purepool_technician_app/`, integration planned since 2026-11-30, ADR-0007)

From `API_IMPLEMENTATION_GUIDE.md` lines 61–76 (the screen-by-screen mapping is in the "Mobile apps" sections of the task files):
- home and schedule
- service details with Navigate and Call
- the visit flow: confirm pool / pool data verification, before photos, water readings, work done (checklist, chemicals, parts, equipment add/replace), after photos, notes, review & complete
- complete installation
- request a quote (≥2 photos)
- report an incident (Caution / Critical)
- chat, profile, language, notifications, account deletion request
- a location heartbeat

## 4. Business policies

Policies live in settings. Read them with `GET /settings/policies`; change them with `PUT /settings/:key`. The four commercial policies can be changed only by ADMIN; the other keys by any office role (see [roles.md](roles.md)).

| Policy | Rule | Status | Source |
|---|---|---|---|
| Installation-first | Every customer goes through installation. There is no maintenance-only path. | **Confirmed** (client decision #6) | `BUSINESS_RULES.md` line 16 |
| Contract term | 12 months from the contract start date (set by BO, otherwise the payment date). Visits run from installation completion to the contract end. | **Confirmed** (#1, 19 Nov) | `BUSINESS_RULES.md` line 11 |
| Year-1 billing | One invoice covers installation + the first year. The price is locked in the contract. No invoice is issued without a signature. | As implemented | `BUSINESS_RULES.md` line 27; `SYSTEM_OVERVIEW_BN.md` §4.1 |
| Free extra visit | 1 EXTRA visit per pool per contract year, reset on renewal. Later extra visits create a pending charge. | **Confirmed** (#2). Rules for cancelled or no-show visits: **not specified** | `BUSINESS_RULES.md` line 12; `VALIDATION_AND_GAPS.md` line 49 |
| Chemicals | Usage above the allowance needs a reason and creates a pending charge. BO approval issues the invoice, or BO waives it. | Rule **confirmed** (#3). **Allowance formula unconfirmed** (`allowanceFormulaConfirmed: false`) | `BUSINESS_RULES.md` lines 13, 18 |
| Pool corrections | Corrections to type, shape, size, volume, water type, surface or address wait for BO. Notes apply directly. Optional price adjustment quote. | **Confirmed** (#4) | `BUSINESS_RULES.md` line 14 |
| Repairs | Signature always required, 50% deposit, job booked after the deposit, 50% balance invoiced automatically on report approval. | **Confirmed** (#5) | `BUSINESS_RULES.md` line 15 |
| Renewal | Created by BO (manual in V1). The customer signs and a new invoice is issued. Reminder 30 days before the end. Contracts expire automatically. | As implemented | `AUTOMATION_CHECK.md` lines 23–24 |
| Plans and pricing | Annual plans: Essential €880 / Pro €2,640 / Elite €4,400. The website shows monthly prices. | **Unconfirmed**: "Align the website copy with the client". Design prices are sample data | `VALIDATION_AND_GAPS.md` line 18 |
| Report flags | At least 2 photos before and after, a visit of at least 30 minutes, identical readings flagged. | System default | `policy.js` `reportFlagPolicy` |
| Defaults | VAT 21%, invoices due in 14 days, quotes valid 14 days, labour €40/h, "ending soon" 60 days. | System default (not marked client-approved) | `policy.js` `POLICY_DEFAULTS` |
| Scheduling | Hard checks: active technician, working day, inside shift, no leave, no overlap, daily capacity. Ranking: workload, then distance. **No zone restriction.** Jobs that cannot be placed go to the manual queue. | As implemented | `BUSINESS_RULES.md` "Scheduling and assignment" |
| Visit recurrence | WEEKLY and FORTNIGHTLY only. CUSTOM is rejected. No annual visit cap is agreed. | Open (16 Nov) | `VALIDATION_AND_GAPS.md` line 51 |

## 5. Automation

| Automatic (backend worker or event) | Manual (a person decides) |
|---|---|
| Installation quote when a sign-up is approved | Sign-up approval |
| Contract when the installation quote is accepted | Quote pricing and sending |
| Invoice when a contract is signed, a repair quote is accepted, or a repair report is approved | Contract and repair signature (customer) |
| Installation job when the installation invoice is paid | Offline payment confirmation ("Mark as paid") |
| Maintenance schedule and visits after installation completion (rolling 35-day horizon, hourly) | Report approval |
| Technician auto-assignment (every minute, also on demand) | Pool-correction approval |
| Repair job after full payment or the deposit | Pending-charge approval or invoicing |
| Report flags on submit; chemical excess becomes a pending charge | Incident sorting |
| Free extra visit used up when the report is approved | Renewal creation |
| Request closed when its report is approved | |
| Quote expiry, contract expiry, renewal reminders, overdue invoice notices (hourly) | |
| Customer notifications and office alerts | |

Source: `AUTOMATION_CHECK.md` table and line 27; `README.md` "Background worker".

## 6. Integrations

| Integration | Use | Status | Source |
|---|---|---|---|
| **Stripe** | Card payment intents. Payment is confirmed only by the webhook `POST /api/v1/webhooks/stripe`, not by the frontend redirect. | `STRIPE_WEBHOOK_SECRET` is still empty, so card payments are not confirmed yet. "Mark as paid" works. | `README.md` "Integrations"; `VALIDATION_AND_GAPS.md` #2; `SYSTEM_OVERVIEW_BN.md` §4.6 |
| **SMTP email** | Verification and reset codes, invitations, invoice and quote notices, overdue notices. In development without SMTP, codes are printed to the console. | Read-only provider checks passed. Staff invites return 503 without SMTP. | `README.md`; `VALIDATION_AND_GAPS.md` line 41; `src/services/auth.service.js` `inviteStaff` |
| **Cloudinary** | File uploads (`STORAGE_DRIVER=cloudinary`). Local disk is used only in development. | Upload flow verified (18 Nov) | `README.md`; `VALIDATION_AND_GAPS.md` line 63 |
| **OpenAI** | The AI support chat (`/conversations/:id/ai-reply`), with handoff to a human. | Model-metadata check passed. The API returns 503 if it is not configured. | `README.md`; `ARCHITECTURE.md` "Setup and checks" |
| **Socket.IO** | Real-time notifications, messages and office alerts. | Implemented. Mobile push is **not** wired. | `API_IMPLEMENTATION_GUIDE.md` "Real-time"; `VALIDATION_AND_GAPS.md` #4 |

## 7. Non-goals and out of scope (as stated by the sources)

- **Recurring subscriptions or auto-charge.** None in V1. Renewals are manual (`SYSTEM_OVERVIEW_BN.md` §2.3; `AUTOMATION_CHECK.md` line 24).
- **A maintenance-only customer path.** None (`BUSINESS_RULES.md` decision #6).
- **Technicians creating invoices.** Never (`BUSINESS_RULES.md` "Field work").
- **Zone-restricted assignment.** None (`BUSINESS_RULES.md` "Scheduling").
- **Travel-time route optimisation.** Phase 2. Nearest-neighbour is used for now (`VALIDATION_AND_GAPS.md` #7).
- **Qualified e-signature provider.** Not integrated. Signatures are consent metadata (`VALIDATION_AND_GAPS.md` #5).
- **Mobile push notifications.** Not wired (`VALIDATION_AND_GAPS.md` #4).
- **Branded PDF templates.** Not done. PDFs use a plain A4 layout (`VALIDATION_AND_GAPS.md` #6).
- **Chat online status and typing indicator.** In Figma but not in the backend (`SYSTEM_OVERVIEW_BN.md` §9).
- **Refunds, disputes, partial payments, offline stock/media sync, future recurring billing.** Listed on 16 Nov as "separate work" (`VALIDATION_AND_GAPS.md` line 44).
- **For our team.** The technician app, the customer mobile app and any backend change. The backend is read-only for us ([ADR-0001](../04-architecture/adr/0001-backend-is-read-only.md), [ADR-0004](../04-architecture/adr/0004-technician-app-out-of-scope.md)).

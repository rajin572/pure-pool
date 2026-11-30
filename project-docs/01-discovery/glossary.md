# Glossary

Sources: `backend_purepool/docs/{API_IMPLEMENTATION_GUIDE.md,BUSINESS_RULES.md,AUTOMATION_CHECK.md,CLIENT_DECISIONS_AND_CHANGELOG.md,SYSTEM_OVERVIEW_BN.md}`, `backend_purepool/src/config/roles.js`, `backend_purepool/src/routes/*.js`, `backend_purepool/src/models/*.model.js`, `backend_purepool/src/services/shared/policy.js`, workspace `CLAUDE.md`. Snapshot 2026-11-23. Upstream docs are owned by the backend team — this is a summary; re-check the source if it changed.

Each term has a one-line definition and where it appears: **API** (endpoint or field), **UI** (screen label in Figma or the apps), **Code** (backend model or service). This page does not list status and enum values. They are in [`../04-architecture/data-model.md`](../04-architecture/data-model.md).

Abbreviations: BO = Back Office dashboard; Web = customer website; TechApp = technician mobile app (not in this repo).

## People and accounts

| Term | Meaning | Where |
|---|---|---|
| **Back Office (BO)** | The staff web dashboard, and the office team that uses it. | UI: whole admin app. Repo: `pure_pool_backoffice_admin_dashboard/` |
| **Office roles / office user** | `ADMIN`, `MANAGER` and `BACK_OFFICE`. They share the `office` permission group. | Code: `src/config/roles.js` line 3. Socket room `office` |
| **Field roles** | The office roles plus `TECHNICIAN`. This group may call field endpoints such as report submit and equipment changes. | Code: `roles.js` line 4. See [roles.md](../02-product/roles.md) |
| **Customer** | A pool owner (a house, hotel or community) who uses the website or the customer app. Role `CUSTOMER`. | All customer screens |
| **Technician** | A field worker who uses the technician app. Role `TECHNICIAN`. Has a `TechnicianProfile` with shift, working days, daily capacity, base location and area. | API: `/technicians`, `/technician/*` |
| **Staff** | Office users managed in Settings › Staff. You can invite `BACK_OFFICE` or `MANAGER` only, never `ADMIN`. | API: `/staff`, `/staff/invite`. UI: Settings › Staff |
| **Employee code** | The technician number, in the format `PT-…`. It can be edited. | API: `PATCH /technicians/:id`. Code: `services/shared/sequence.js` |
| **Account status** | The lifecycle of a user account (pending review, approved, rejected, suspended). Values: [data-model](../04-architecture/data-model.md). | Code: `accounts.model.js` line 13 |
| **Pending customer** | A customer whose sign-up Back Office has not yet approved. They can only use onboarding-related routes. Every other call returns `403 ACCOUNT_PENDING_REVIEW`. | Code: `middleware/account-status.js`. See [roles.md](../02-product/roles.md#pending-customer-restriction) |
| **Blocked customer** | A customer that Back Office blocked through the status endpoint. The list has a filter for it. | API: `PATCH /customers/:id/status`, `GET /customers?blocked=true` |
| **Not available / unavailability** | A period when a technician cannot work. Before saving, BO sees which visits are affected and chooses whether to reassign them or leave them unassigned. | API: `/technicians/:id/availability-impact`, `/technicians/:id/unavailability` |
| **Remove from team** | Takes a technician out of the team. | API: `POST /technicians/:id/remove` |

## Sign-up and onboarding

| Term | Meaning | Where |
|---|---|---|
| **Sign-up / application** | A new customer's registration that waits for BO review. BO approves it ("Approve account") or turns it down ("Turn down", with a reason). The model is `SignupApplication`. | API: `/signups`, `POST /signups/:id/review`. UI: BO "Sign-ups" |
| **Missing fields** | The fields the customer left empty in their application. Shown on the sign-up review so BO can fix them. | API: `GET /signups` (`missingFieldCount`) |
| **Registration / pool wizard** | Register, then a 6-digit email code, then the steps (address, pool type and size, shape, up to 4 photos, equipment notes), then Review and Submit. | API: `/auth/register`, `/auth/verify-email`, `POST /onboarding/pool`. UI: Web registration steps 1–5 |
| **Onboarding status** | The pool's progress from sign-up to an active maintenance customer. Use it to show "where you are now". Values: [data-model](../04-architecture/data-model.md). | Code: `Pool.onboardingStatus`. `BUSINESS_RULES.md` "Lifecycle" |
| **Lead** | A contact or quote request from the public website, made without an account. | API: `POST /public/leads` (public), `GET/PATCH /leads` (office) |
| **Verification code / reset code** | A 6-digit code sent by email to verify the address or reset the password. | API: `/auth/verify-email`, `/auth/verify-reset-code` |
| **Invite / setup code** | Staff invitation token (valid 48 h, accepted through `/staff/accept-invite`). Technician setup code (valid 7 days, used through `/auth/reset-password`). | Code: `services/auth.service.js` `inviteStaff`, `createTechnician` |

## Pools and properties

| Term | Meaning | Where |
|---|---|---|
| **Property** | A customer's site: name, address, city, postcode, lat/lng location, and contacts with VIEW or MANAGE permission. One property can hold several pools. | API: `/properties`. UI: Web Pool settings (address) |
| **Pool** | One pool at a property: type, size, volume, shape, water type, surface, equipment, photos. Most work (visits, quotes, contracts, readings) attaches to a pool. A customer can have several pools ("pool switcher"). | API: `/pools`, `/pools/:id`. UI: Web "My Pool", BO pool drawer |
| **Equipment** | A device installed at a pool, with brand, condition and warranty status. A technician can add, update or replace it. | API: `/pools/:poolId/equipment`, `/equipment*` |
| **Document** | A file attached to a customer or pool: a warranty, manual or certificate. It can be customer-visible or internal. | API: `/documents`. UI: Web "Documents" |
| **Pool correction** | A change to recorded pool data, made by a technician ("Confirm pool / Pool data verification") or a customer ("Pool settings"). Fields that affect price wait for BO review. Operational notes apply directly. | API: `POST /pools/:poolId/corrections`, `PATCH /pools/:id` (`applied[]` vs `reviewRequired[]`), `/pool-corrections`. UI: BO "Pool details to check" |
| **Review fields** | The pool fields whose corrections need BO approval: pool type, shape, volume, length, width, depth, max depth, water type, surface, address. | Code: `policy.js` `commercialPoolCorrectionPolicy.reviewFields` |
| **Price adjustment** | When approving a pool correction, BO can send the customer a quote for a new price. It is invoiced if the customer accepts. | API: `POST /pool-corrections/:id/review {priceAdjustment}` |
| **Readings** | Water test values recorded on a visit: pH, chlorine, alkalinity, temperature. | API: `GET /pools/:id/water`, visit reports |
| **Water ranges** | The configured ideal and warning limits for each reading. Readings are rated **GOOD / WARNING / BAD** against them. | API: `GET /water-ranges`, catalog `kind` water range. UI: Web "Water condition", BO Settings › Water ranges. Code: `services/shared/water.js` |

## Commercial: plans, quotes, contracts

| Term | Meaning | Where |
|---|---|---|
| **Plan** | A maintenance package with a visit frequency (seeded as Essential, Pro and Elite). Prices are **annual** in the backend; see [notes C9](notes.md) for the open pricing question. | API: `/plans`, `GET /public/plans`. UI: Web home pricing, BO Settings › Plans |
| **Catalog** | Configurable lists: services, parts, chemicals (with unit and usual amount), equipment types and brands, water ranges, visit checklist. | API: `/catalog?kind=`, `GET /catalog/field` (technician bundle). UI: BO Settings › Prices and services |
| **Labour rate** | The hourly rate in EUR used to pre-fill labour lines on technician quote requests. The system default is €40/h. | API: `PUT /settings/labourRate`. Code: `policy.js` |
| **Quote** | A priced offer to the customer. BO prices and sends it; the customer accepts or declines. Numbered `QT-`. | API: `/quotes`. UI: BO "Quotes", Web "Quotes & proposals" |
| **Quote type (kind)** | What the quote is for. Four kinds: **INSTALLATION** (created automatically when a sign-up is approved; leads to a contract), **REPAIR** (requested by a technician; needs a signature and 50/50 billing), **EXTRA** and **OTHER** (accepting either issues an invoice). | Code: `sales.model.js` line 12 |
| **Quotes to price** | Quotes waiting for BO to add prices before sending. | UI: BO "Quotes › To price". API: `meta.counts.TO_PRICE` |
| **Change and resend / reminder / reopen** | BO revises a sent quote or reminds the customer about it. The customer can reopen a declined quote while it is still valid. | API: `/quotes/:id/revise`, `/remind`, `/reopen` |
| **Contract** | The agreement created automatically when an installation quote is accepted. The price is locked and a plan snapshot is kept. The customer signs it. Numbered `CT-`. | API: `/contracts`, `POST /contracts/:id/sign`. UI: BO "Contracts", Web contract signing |
| **Contract term** | The 12 months from `startsAt` (the start date BO set, otherwise the payment date) to `endsAt`. It is fixed on payment; installation does not move it. | `BUSINESS_RULES.md` decision #1. API: `PATCH /contracts/:id {startsAt}` |
| **Ending soon** | An active contract close to its end date (60 days by default). | API: `GET /contracts?tab=ending-soon`. Code: `policy.js` `contractDefaults.endingSoonDays` |
| **Renewal** | A new contract for the next year. BO creates it by hand after a reminder 30 days before the end. It resets the free extra visit. | API: `POST /contracts/renewals` |
| **Signature** | The customer's agreement on a contract or a repair quote. It is stored as consent metadata (name, title, time, IP), not a qualified e-signature. | API: `/contracts/:id/sign`, `/quotes/:id/repair-sign`. `VALIDATION_AND_GAPS.md` #5 |

## Billing

| Term | Meaning | Where |
|---|---|---|
| **Invoice** | A bill to the customer, numbered `INV-YYYY-NNNN`. It can be a full invoice, a deposit or a balance. The API returns a display status (waiting, overdue, paid) and `daysLate`. Values: [data-model](../04-architecture/data-model.md). | API: `/invoices`. UI: BO "Invoices", Web "Billing" |
| **Deposit / balance** | The two 50% repair invoices: the deposit after the customer signs, the balance after the repair report is approved. | Code: `Invoice.installment`. `BUSINESS_RULES.md` decision #5 |
| **Mark as paid (manual payment)** | BO records an offline payment, such as a bank transfer. | API: `POST /invoices/:id/manual-payment` |
| **Payment intent** | A Stripe card payment started by the customer. It is confirmed only by the Stripe webhook. | API: `POST /invoices/:id/payment-intent`, `POST /api/v1/webhooks/stripe` |
| **Pending charge** | A possible extra charge waiting for BO to verify it: excess chemicals, an extra visit beyond the free one, or other. Approving it issues an invoice; BO can also waive it. | API: `/pending-charges`. UI: BO "Pending charges" |
| **Extra-visit entitlement / allowance (complimentary visit)** | One free EXTRA visit per pool per contract year. It is used up automatically when the visit report is approved. Later extra visits create a pending charge. | API: `GET /pools/:poolId/extra-visit-entitlements`, `POST /visits/:id/complimentary-entitlement`. Code: `policy.js` `complimentaryExtraVisitPolicy` |
| **Chemical allowance** | The amount of each chemical included per visit. Usage above it needs a reason and creates a pending charge. **The formula is unconfirmed** (designer proposal: usual amount × max(1, m³/50) × 1.5). | Code: `policy.js` `chemicalAllowancePolicy`. `BUSINESS_RULES.md` line 18 |
| **Business policies** | Commercial settings stored in the database: repair billing, free extra visit, chemical allowance, pool corrections, report flags, labour rate, quote/invoice/contract defaults. They change without a code change. The `clientApproved` flag marks values the client confirmed. | API: `GET /settings/policies`, `PUT /settings/:key` |

## Field work

| Term | Meaning | Where |
|---|---|---|
| **Visit / job** | One technician appointment at a pool. "Job" is the BO word ("+ New job", "Unassigned jobs"). | API: `/visits`. UI: BO Schedule, TechApp |
| **Visit type** | Drives the business rules. **INSTALLATION**: the first job, booked when the installation invoice is paid; finished with complete-installation. **MAINTENANCE**: a recurring weekly or fortnightly visit. **EXTRA**: an additional visit from a customer request (uses the free allowance). **REPAIR**: needs an accepted repair quote; booked after full payment or the deposit. **EMERGENCY**: from a leak request or "Send technician" on an incident. **INSPECTION**: exists in the code but no doc describes it. | Code: `visits.model.js` lines 42–45. `BUSINESS_RULES.md`, `AUTOMATION_CHECK.md` |
| **Visit category** | The "New job" category used for display and grouping. `type`, not category, drives the rules. | Code: `visits.model.js` comment on `category` |
| **Visit status** | The visit's progress from scheduled to completed, plus cancelled and missed. Values: [data-model](../04-architecture/data-model.md). | `BUSINESS_RULES.md` "Field work" |
| **En route** | The technician has started travelling. The customer gets a notification. | API: `PATCH /visits/:id/status {status:"EN_ROUTE"}` |
| **Complete installation** | The technician's explicit call that finishes an installation job and starts generating maintenance visits. | API: `POST /visits/:id/complete-installation` |
| **Schedule (recurring)** | The maintenance plan for a pool: frequency (weekly or fortnightly), weekday, start time and technician. The worker generates visits from it. | API: `/schedules`. UI: BO customer page "Set up schedule" |
| **Schedule board / calendar** | The BO day view (unassigned jobs, requests to schedule, each technician's ordered visits) and the month calendar. | API: `GET /schedule/board`, `GET /schedule/calendar` |
| **Route** | A technician's ordered stops for a day or week (nearest-neighbour order). | API: `GET /routes/:technicianId` |
| **Auto-assign** | Assigns a technician automatically, checking availability, then capacity, then workload, then distance. Runs every minute in the worker, on "Auto-assign all", on a new job with `autoAssign`, or on a request assigned without a technician. Jobs it cannot place stay in the manual queue with a reason. | API: `POST /visits/auto-assign`. `AUTOMATION_CHECK.md` |
| **Technician suggestions** | A ranked list of technicians for a job (distance and capacity). Shown as "Suggested technician". | API: `GET /visits/technician-suggestions` |
| **Primary technician** | The technician who installed the pool. Recurring visits go to them when they are available ("same technician"). | `AUTOMATION_CHECK.md` |
| **Visit conflict** | A reschedule that overlaps another visit. The API returns 409 `VISIT_CONFLICT`, and the client can resend with `force`. | API: `PATCH /visits/:id/reschedule` |
| **Visit report** | The technician's record of a visit: photos, readings, checklist, chemicals, parts, notes. BO reviews it, and approval publishes it to the customer. | API: `/visits/:id/report`, `/visit-reports`. UI: BO "Visit reports", Web "Service history" |
| **Report draft** | A report saved step by step before submission. | API: `PUT /visits/:id/report/draft` |
| **Report flags** | Warnings added automatically on submit: out-of-range readings, fewer than 2 before or after photos, a visit under 30 minutes, readings identical to the previous visit, chemical excess. | Code: `policy.js` `reportFlagPolicy`. `BUSINESS_RULES.md` "Field work" |
| **To check / send back** | A submitted report waiting for BO ("To check"). BO approves it or sends it back with the issues to fix; the visit then returns to in progress. | API: `POST /visit-reports/:id/review {approve, reason, issues[]}` |

## Requests, incidents and support

| Term | Meaning | Where |
|---|---|---|
| **Service request** | A customer's request for help: broken equipment, a water problem, special cleaning, a leak, a general question. Numbered `SR-`. It becomes an EXTRA job (EMERGENCY for leaks). The customer sees a simpler status. | API: `/service-requests`. UI: Web "Service requests", BO "Requests" |
| **Incident / emergency** | A problem reported by a technician (Caution or Critical), or opened automatically by an urgent customer request. Numbered `EM-`. | API: `/incidents`. UI: BO "Emergency", red header banner |
| **Incident vs service request** | Customers raise **service requests**. Technicians, and urgent requests, raise **incidents**. A customer cannot create an incident directly (`requests.service.js` line 460). | `BUSINESS_RULES.md` "Requests and emergencies" |
| **Send technician (dispatch)** | Creates and assigns an EMERGENCY job for an incident. | API: `POST /incidents/:id/dispatch` |
| **Mark as sorted** | BO closes an incident with a note. | API: `PATCH /incidents/:id {status:"RESOLVED"}` |
| **Conversation** | A chat thread. Kinds: direct, group (office only), customer support, and AI support (customers only). BO groups threads as Technicians, Groups and Customer chats. | API: `/conversations`. UI: BO "Messages", Web chatbot |
| **AI handoff** | The customer's AI support chat is passed to an office user. A system message explains the handover and the office user is notified. | API: `POST /conversations/:id/handoff` |
| **Notification / office alert** | A stored in-app notification, pushed live through Socket.IO `notification:new`. Office users also get `office:alert` (emergencies, new requests, quotes to price, …). | API: `/notifications`. `API_IMPLEMENTATION_GUIDE.md` "Real-time" |

## Back Office dashboard

| Term | Meaning | Where |
|---|---|---|
| **Needs your attention** | The Overview feed of items to act on. Each has an action: VIEW, PRICE, REVIEW, ASSIGN or CHECK. | API: `GET /dashboard/overview` → `needsAttention[]` |
| **Today's team** | Each technician's progress today (done/total, "At …", "En route to …"). | API: `GET /dashboard/overview` → `todaysTeam[]` |
| **Navigation counts** | The numbers on the sidebar badges. | API: `GET /dashboard/navigation-counts` |
| **Worker / housekeeping** | The background job inside the API process. It generates visits, auto-assigns technicians, and once an hour expires quotes and contracts, sends renewal reminders and handles overdue invoices. | `AUTOMATION_CHECK.md`. `README.md` "Background worker" |
| **Audit log** | A record of sensitive actions (setting changes, manual payments, staff invites, …). ADMIN and MANAGER can read it. | API: `GET /audit-logs` |

## Other

| Term | Meaning | Where |
|---|---|---|
| **Upload** | A file sent before the request that uses it. Multipart field `files`, up to 4 files, jpg/png/webp/pdf. It returns URLs, which you then send in the other request. | API: `POST /uploads`. `SYSTEM_OVERVIEW_BN.md` §8.6 |
| **Locale** | The user's language: en, es, de, fr or nl. The default is `es`. | API: `PATCH /auth/me {preferredLocale}`. Code: `accounts.model.js` line 15 |
| **Document numbers** | Atomic yearly sequences: `INV-`, `QT-`, `CT-`, `SR-`, `EM-`. | `CLIENT_DECISIONS_AND_CHANGELOG.md` 18 Nov "Numbers" |

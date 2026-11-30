# Roles and permissions

Sources: `backend_purepool/src/config/roles.js`, `backend_purepool/src/routes/{shared,index,admin.routes,auth.routes,catalog.routes,billing.routes,customers.routes,pools.routes,requests.routes,sales.routes,support.routes,visits.routes}.js`, `backend_purepool/src/middleware/{auth,account-status,workflow-validation}.js`, `backend_purepool/src/services/{admin,auth,customers,sales,requests,billing,support,pools}.service.js`, `backend_purepool/src/services/shared/{policy,access}.js`, `backend_purepool/src/server.js`, `backend_purepool/docs/{API_IMPLEMENTATION_GUIDE.md,BUSINESS_RULES.md,SYSTEM_OVERVIEW_BN.md}`, workspace `CLAUDE.md`. Snapshot 2026-11-23. Upstream docs are owned by the backend team — this is a summary; re-check the source if it changed.

All paths below are relative to `backend_purepool/src/`. Line numbers are from the 2026-11-23 snapshot.

## 1. Roles

| Role | Who | App | Group membership (`config/roles.js`) |
|---|---|---|---|
| `ADMIN` | Owner / administrator | Back Office dashboard | `office`, `field` |
| `MANAGER` | Office manager | Back Office dashboard | `office`, `field` |
| `BACK_OFFICE` | Office staff | Back Office dashboard | `office`, `field` |
| `TECHNICIAN` | Field technician | Technician app (**not in this repo**) | `field` |
| `CUSTOMER` | Pool owner | Customer website (`pure_pool_backoffice_website/`) and the customer mobile app (not in this repo) | — |

The role enum is in `models/accounts.model.js` line 12. A user registered through `/auth/register` gets the default `CUSTOMER`. Office users are created by invitation or by setup. Technicians are created by the office (`POST /technicians`).

The admin dashboard's intended guard (currently commented out, per `CLAUDE.md`) checks `role === "admin"`. Backend roles are **upper-case**, and three roles use the dashboard, so that check would need to accept `ADMIN`, `MANAGER` and `BACK_OFFICE`.

## 2. Permission groups

Defined in `config/roles.js` lines 1–5 and turned into middleware in `routes/shared.js` lines 5–7:

| Group | Roles | Middleware |
|---|---|---|
| `office` | ADMIN, MANAGER, BACK_OFFICE | `office = authorize(...roles.office)` |
| `field` | ADMIN, MANAGER, BACK_OFFICE, TECHNICIAN | `field = authorize(...roles.field)` |
| `customerOrOffice` | CUSTOMER, ADMIN, MANAGER, BACK_OFFICE | `customerOrOffice = authorize('CUSTOMER', ...roles.office)` |
| `admin` | ADMIN | `roles.admin` is defined but **no route uses it**. ADMIN-only routes call `authorize('ADMIN')` inline instead. |

`authorize()` returns `403 FORBIDDEN` when the role is not allowed (`middleware/auth.js` lines 31–34).

**Routes with no `authorize()`** are open to any authenticated user. The service layer then limits the data: office users see everything, customers see their own records, and technicians see their own work. Examples: `requests.service.js` lines 97–99, `sales.service.js` lines 62–64, `billing.service.js` line 50. The frontend does not need to filter by role (`SYSTEM_OVERVIEW_BN.md` §8.7).

## 3. Account statuses

Values are listed in [data-model](../04-architecture/data-model.md) (`models/accounts.model.js` line 13). How each status behaves:

| Status | Effect | Source |
|---|---|---|
| `PENDING_REVIEW` | The default for new customers. They can log in, but only the onboarding routes work (§4). | `accounts.model.js` line 13; `middleware/account-status.js` |
| `APPROVED` | Full access for the role. Set when BO approves the sign-up. Technicians are created as `APPROVED`. | `customers.service.js` `reviewSignup`; `auth.service.js` `createTechnician` |
| `REJECTED` | Set when BO turns down a sign-up. **Every authenticated call returns 401 "User unavailable"**, so the customer cannot use the app at all. | `middleware/auth.js` lines 21–27 |
| `SUSPENDED` | Set on staff by ADMIN (`PATCH /staff/:id`). Also used when office blocks a customer (`PATCH /customers/:id/status {accountStatus: "SUSPENDED"}`; `APPROVED` unblocks). Returns 401, the same as REJECTED. | `middleware/auth.js` line 24; `routes/auth.routes.js` line 102; `middleware/workflow-validation.js` lines 512–515 |

Every request is checked with an `Authorization: Bearer <accessToken>` header (`middleware/auth.js` line 7). The token version is also checked, so a logout or a password change invalidates old tokens. See [ADR-0003](../04-architecture/adr/0003-bearer-auth-without-cookies.md).

<a id="pending-customer-restriction"></a>
## 4. Pending-customer restriction

`middleware/account-status.js` lines 8–17. It is mounted in `routes/index.js` line 18, **after** the public routers (lines 15–16) and `authenticate` (line 17). It applies only when `role === 'CUSTOMER'` and `accountStatus !== 'APPROVED'` (line 21). The paths below are relative to `/api/v1`:

```
/^\/auth\//
/^\/onboarding(\/|$)/
/^\/uploads$/
/^\/notifications(\/|$)/
/^\/properties(\/|$)/
/^\/pools(\/|$)/
/^\/plans$/
/^\/conversations(\/|$)/
```

Any other path returns **`403 ACCOUNT_PENDING_REVIEW`**: "Your account is being reviewed. This section opens once it is approved." (lines 23–28).

Details:
- `/uploads` and `/plans` match **only the exact path**. `GET /plans` works; `/plans/:id` would not.
- `/pools(/|$)` covers everything under `/pools`, including `/pools/:id/water`, `/pools/:poolId/equipment` and `/pools/:poolId/extra-visit-entitlements`.
- `/catalog`, `/water-ranges`, `/documents`, `/visits` and `/invoices` are **not** on the list, so a pending customer gets 403 on them.
- Public routes are mounted before the middleware and are never restricted: `/auth/register|login|refresh|forgot-password|verify-reset-code|reset-password|verify-email|resend-verification`, `/staff/accept-invite`, `/public/leads`, `/public/plans`.

`API_IMPLEMENTATION_GUIDE.md` line 59 gives the same list in plain text.

## 5. ADMIN-only and restricted actions

| Action | Who | Where enforced |
|---|---|---|
| Change **commercial policies** (`repairBillingPolicy`, `complimentaryExtraVisitPolicy`, `chemicalAllowancePolicy`, `commercialPoolCorrectionPolicy`) | **ADMIN only** (403 "Only admin may change commercial policy") | `services/admin.service.js` line 41; key list in `services/shared/policy.js` line 161 |
| Change other settings (`labourRate`, `quoteDefaults`, `invoiceDefaults`, `contractDefaults`, `reportFlagPolicy`, …) | Any office role | `routes/admin.routes.js` lines 19–25 (`office`) |
| Edit staff (name, phone, role, suspend) | **ADMIN only**. No one can make a user ADMIN or change an ADMIN through this endpoint. | `routes/auth.routes.js` line 96; `services/auth.service.js` line 415 |
| Read audit logs | ADMIN, MANAGER | `routes/admin.routes.js` line 14 |
| List or invite staff | ADMIN, MANAGER. A MANAGER can invite `BACK_OFFICE` only. SMTP is required. | `routes/auth.routes.js` lines 82–93; `services/auth.service.js` lines 371–374 |
| Request account deletion | Everyone except ADMIN ("removed by governance") | `services/auth.service.js` line 201 |

Note: `BUSINESS_RULES.md` line 5 and `README.md` "Business policies" describe policy changes as "ADMIN only". In the code that is true only for the four commercial keys. Any office role can change the rest.

## 6. Role × capability matrix

Legend:
- **Y**: allowed by the route guard.
- **Own**: allowed, but limited to the user's own records (checked in the service). For a technician, "own" means records linked to their visits or that they raised. Not every technician scope was traced; check the service before relying on one.
- **Empty**: the call succeeds, but the service filters by the caller's customer ID, so a technician gets nothing.
- **N**: 403.
- **Pub**: public, no token needed.

"Any" in the Guard column means the route has no `authorize()` (any authenticated user, data scoped in the service). ADM = ADMIN, MGR = MANAGER, BO = BACK_OFFICE, TEC = TECHNICIAN, CUS = CUSTOMER. Office roles that are in the `field` group can also call technician endpoints.

### Auth, profile, team

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard (file:line) |
|---|---|---|---|---|---|---|---|
| Register, log in, refresh, reset password, verify email | `/auth/register` etc. | Pub | Pub | Pub | Pub | Pub | `auth.routes.js` 14–45 |
| Accept staff invitation | `POST /staff/accept-invite` | Pub | Pub | Pub | Pub | Pub | `auth.routes.js` 46–50 |
| Own profile, change password, logout | `/auth/me`, `/auth/change-password`, `/auth/logout` | Y | Y | Y | Y | Y | Any, `auth.routes.js` 53–81 |
| Request account deletion | `POST /auth/me/deletion-request` | N (409) | Y | Y | Y | Y | Any + `auth.service.js` 201 |
| List or invite staff | `GET /staff`, `POST /staff/invite` | Y | Y (BO only) | N | N | N | `auth.routes.js` 82–93 |
| Edit or suspend staff | `PATCH /staff/:id` | Y | N | N | N | N | `auth.routes.js` 96 |
| Manage technicians (list, create, edit, unavailability, remove) | `/technicians*` | Y | Y | Y | N | N | `office`, `auth.routes.js` 106–132 |
| Technician home, location heartbeat | `/technician/home`, `/technician/location` | N | N | N | Y | N | `authorize('TECHNICIAN')`, `auth.routes.js` 108–114 |

### Administration

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| Audit logs | `GET /audit-logs` | Y | Y | N | N | N | `admin.routes.js` 14 |
| Dashboard overview, navigation counts | `/dashboard/*` | Y | Y | Y | N | N | `office`, `admin.routes.js` 15–16 |
| Read settings and policies | `GET /settings`, `/settings/policies` | Y | Y | Y | N | N | `office`, `admin.routes.js` 17–18 |
| Change non-commercial settings | `PUT /settings/:key` | Y | Y | Y | N | N | `office`, `admin.routes.js` 19–25 |
| Change commercial policies | `PUT /settings/:key` | Y | N | N | N | N | `admin.service.js` 41 |
| Global search | `GET /search` | Y | Y | Y | N | N | `office`, `customers.routes.js` 26 |

### Customers, sign-ups, properties, pools

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| Public leads and plans | `POST /public/leads`, `GET /public/plans` | Pub | Pub | Pub | Pub | Pub | `customers.routes.js` 9–23 |
| Customer list, block, notes | `/customers`, `/customers/:id/status`, `/customers/:id/notes` | Y | Y | Y | N | N | `office`, `customers.routes.js` 27–37 |
| Customer detail | `GET /customers/:id` | Y | Y | Y | N | Own | Any, `customers.routes.js` 28. `owned()` (`services/shared/access.js` lines 5–10) returns 403 unless the caller is office or is that customer |
| Sign-ups list and review | `/signups*` | Y | Y | Y | N | N | `office`, `customers.routes.js` 38–46 |
| Onboarding wizard | `/onboarding`, `/onboarding/pool` | N | N | N | N | Y | `authorize('CUSTOMER')`, `customers.routes.js` 47–53 |
| Leads (office) | `/leads*` | Y | Y | Y | N | N | `office`, `customers.routes.js` 54–55 |
| Properties (create, list, update) | `/properties*` | Y | Y | Y | N | Own | `customerOrOffice`, `customers.routes.js` 56–89 |
| Create pool | `POST /pools` | Y | Y | Y | N | Own | `customerOrOffice`, `pools.routes.js` 23 |
| View pools, water, equipment | `GET /pools*`, `/pools/:poolId/equipment` | Y | Y | Y | Own | Own | Any, `pools.routes.js` 13, 24–26 |
| Edit pool directly / pool settings | `PATCH /pools/:id` | Y | Y | Y | N | Own (approved pool: correction rules) | Any + `pools.service.js` 346–352 |
| Submit pool correction (field) | `POST /pools/:poolId/corrections` | Y | Y | Y | Y | N | `field`, `pools.routes.js` 28 |
| Review pool corrections | `/pool-corrections*` | Y | Y | Y | N | N | `office`, `pools.routes.js` 29–36 |
| Add, update, replace equipment | `/equipment*` | Y | Y | Y | Y | N | `field`, `pools.routes.js` 14–22 |
| Documents: list / create | `GET /documents` / `POST /documents` | Y / Y | Y / Y | Y / Y | Own / N | Own / N | Any / `office`, `pools.routes.js` 11–12 |


### Catalog and plans

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| Read catalog, plans, water ranges | `GET /catalog`, `/plans`, `/water-ranges` | Y | Y | Y | Y | Y (approved only, except `/plans`) | Any, `catalog.routes.js` 7, 9, 14 |
| Field catalog bundle | `GET /catalog/field` | Y | Y | Y | Y | N | `field`, `catalog.routes.js` 8 |
| Edit catalog and plans | `POST/PATCH/DELETE /catalog*`, `PUT /catalog/order`, `POST/PATCH /plans` | Y | Y | Y | N | N | `office`, `catalog.routes.js` 10–16 |

### Quotes and contracts

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| View quotes, quote PDF | `GET /quotes*` | Y | Y | Y | Own (raised) | Own (not TO_PRICE/DRAFT) | Any, `sales.routes.js` 15–18; `sales.service.js` 62–64, 1110 |
| Request a quote | `POST /quotes` | Y | Y | Y | Y (≥2 photos) | N | `field`, `sales.routes.js` 16; INSTALLATION kind office only `sales.service.js` 130; photos 146 |
| Price, send, remind, revise, cancel quote; issue repair balance | `/quotes/:id/price|send|remind|revise|cancel|repair-balance` | Y | Y | Y | N | N | `office`, `sales.routes.js` 19–25, 32–38 |
| Accept or decline quote | `POST /quotes/:id/respond` | N | N | N | N | Own | Any + `sales.service.js` 549 |
| Reopen declined quote | `POST /quotes/:id/reopen` | Y | Y | Y | N | Own | Any + `sales.service.js` 834 |
| Sign repair quote | `POST /quotes/:id/repair-sign` | N | N | N | N | Own | Any + `sales.service.js` 294 |
| View contracts, contract PDF | `GET /contracts*` | Y | Y | Y | Empty (filtered by `customerId`) | Own | Any, `sales.routes.js` 8, 11, 13; `sales.service.js` 862 |
| Create contract, renewal, set start date | `POST /contracts`, `/contracts/renewals`, `PATCH /contracts/:id` | Y | Y | Y | N | N | `office`, `sales.routes.js` 9–12 |
| Sign contract | `POST /contracts/:id/sign` | N | N | N | N | Own | Any + `sales.service.js` 970 |

### Billing

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| View invoices, invoice PDF | `GET /invoices`, `/invoices/:id`, `/invoices/:id/pdf` | Y | Y | Y | Empty (list is filtered by `customerId`) | Own (not DRAFT) | Any, `billing.routes.js` 35, 39–40; `billing.service.js` 50–52, 156–157, 395 |
| Invoice summary, next number, create, issue, remind, void, mark as paid | `/invoices/summary|next-number`, `POST /invoices`, `/invoices/:id/issue|remind|void|manual-payment` | Y | Y | Y | N | N | `office`, `billing.routes.js` 36–44 |
| Pay by card | `POST /invoices/:id/payment-intent` | Y | Y | Y | N | Own | Any + `billing.service.js` 311 |
| Pending charges (list, review, invoice) | `/pending-charges*` | Y | Y | Y | N | N | `office`, `billing.routes.js` 20–34 |
| Record complimentary entitlement | `POST /visits/:id/complimentary-entitlement` | Y | Y | Y | N | N | `office`, `billing.routes.js` 9–14 |
| View extra-visit entitlements | `GET /pools/:poolId/extra-visit-entitlements` | Y | Y | Y | Own | Own | Any, `billing.routes.js` 15–19 |

### Scheduling, visits, reports

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| Schedule board | `GET /schedule/board` | Y | Y | Y | N | N | `office`, `visits.routes.js` 20 |
| Calendar, schedules list, visits list or detail | `GET /schedule/calendar`, `/schedules`, `/visits`, `/visits/:id` | Y | Y | Y | Own | Own | Any, `visits.routes.js` 17, 21–22, 26 |
| Create schedule, generate visits | `POST /schedules`, `/schedules/:id/generate` | Y | Y | Y | N | N | `office`, `visits.routes.js` 18–19 |
| New job, auto-assign, suggestions, assign, reschedule, restore | `POST /visits`, `/visits/auto-assign`, `/visits/technician-suggestions`, `/visits/:id/assign|reschedule|restore` | Y | Y | Y | N | N | `office`, `visits.routes.js` 23–25, 28–36 |
| Technician route | `GET /routes/:technicianId` | Y | Y | Y | Y | N | `field`, `visits.routes.js` 27 |
| Change visit status (EN_ROUTE, IN_PROGRESS, CANCELLED) | `PATCH /visits/:id/status` | Y | Y | Y | Y | N | `field`, `visits.routes.js` 37 |
| Save draft, submit report, complete installation | `PUT /visits/:id/report/draft`, `POST /visits/:id/report`, `/visits/:id/complete-installation` | Y | Y | Y | Y | N | `field`, `visits.routes.js` 11–12, 38–43 |
| View visit reports | `GET /visit-reports*` | Y | Y | Y | Own | Own (approved) | Any, `visits.routes.js` 13, 15 |
| Create report (office), approve or send back | `POST /visit-reports`, `/visit-reports/:id/review` | Y | Y | Y | N | N | `office`, `visits.routes.js` 14, 16 |

### Requests and incidents

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| View service requests | `GET /service-requests*` | Y | Y | Y | Own | Own | Any, `requests.routes.js` 19, 21 |
| Create service request | `POST /service-requests` | Y | Y | Y | Own (needs a visit at the pool) | Own | Any + `requests.service.js` 52–56 |
| Assign, unassign, change request status | `/service-requests/:id/assign|unassign|status` | Y | Y | Y | N | N | `office`, `requests.routes.js` 22–42 |
| Cancel own request | `POST /service-requests/:id/cancel` | N | N | N | N | Own | `authorize('CUSTOMER')`, `requests.routes.js` 43–49 |
| View incidents | `GET /incidents*` | Y | Y | Y | Own | Own | Any, `requests.routes.js` 8, 10 |
| Report incident | `POST /incidents` | Y | Y | Y | Y | N | `field`, `requests.routes.js` 9; customers also blocked in `requests.service.js` 460 |
| Update incident (mark as sorted), dispatch | `PATCH /incidents/:id`, `/incidents/:id/dispatch` | Y | Y | Y | N | N | `office`, `requests.routes.js` 11–18 |

### Messages, notifications, uploads

| Capability | Endpoint(s) | ADM | MGR | BO | TEC | CUS | Guard |
|---|---|---|---|---|---|---|---|
| List and read conversations, send messages, mark read | `/conversations*` | Y | Y | Y | Own | Own | Any, `support.routes.js` 10–20 |
| Create group conversation | `POST /conversations {kind:"GROUP"}` | Y | Y | Y | N | N | `support.service.js` 82 |
| Start AI support chat, AI reply | `{kind:"AI_SUPPORT"}`, `/conversations/:id/ai-reply` | N | N | N | N | Y | `support.service.js` 86; `support.routes.js` 22–27 |
| Hand AI chat over to a human | `POST /conversations/:id/handoff` | Own | Own | Own | Own | Own | Any + `canAccess`, `support.service.js` 228–232 |
| Direct message | `{kind:"DIRECT"}` | Y | Y | Y | Office or own customers | Office or own technician | `support.service.js` 111–125 |
| Notifications | `/notifications*` | Y | Y | Y | Y | Y | Any, `support.routes.js` 28–31 |
| Upload files | `POST /uploads` | Y | Y | Y | Y | Y | Any, `support.routes.js` 32 |

Socket.IO: every user joins `user:<id>`. Office roles also join the `office` room and receive `office:alert` (`src/server.js` line 56; `API_IMPLEMENTATION_GUIDE.md` "Real-time").

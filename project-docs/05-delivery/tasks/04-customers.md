# Phase 04 — Customers

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-23 | — | `05-delivery/reports/04-customers.md` (write when done) |

Postman folder **Customers**: 15 requests, **15 in scope**.

## Depends on

Phases 01–02 (a pending customer with a submitted onboarding exists).

## Screens and files

**Admin dashboard**

- Sign-ups list + review (`pure_pool_backoffice_admin_dashboard/src/pages/NewCustomers/`?, `pure_pool_backoffice_admin_dashboard/src/Components/Signups/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/signups/signupsApi.ts`) → `/signups`, `/signups/:id`, `/signups/:id/review`
- Customers list + customer page tabs (`pure_pool_backoffice_admin_dashboard/src/pages/Customers/`, `pure_pool_backoffice_admin_dashboard/src/Components/Customers/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/customers/customersApi.ts`) → `/customers`, `/customers/:id`, notes, block/unblock
- Header search → `GET /search?q=`
- Leads (`GET/PATCH /leads`) → new page `pages/NewCustomers/Leads/LeadsPage.tsx` (sidebar: New customers › Leads), `Components/Leads/LeadDetailModal.tsx`, `redux/features/leads/leadsApi.ts`, `types/leads.type.ts`

**Website**

- Home "Get a free quote / Contact" form → `POST /public/leads` (no auth)
- Pool settings address → `PATCH /properties/:id` (`pure_pool_backoffice_website/src/service/PoolSettingsService/`); `POST/GET /properties` — confirm whether onboarding needs them

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | ADMIN | GET | `/customers` | List Customers | search, blocked, page, limit |
| 2 | ☑ | ☐ | ADMIN | GET | `/customers/{{customerId}}` | Get Customer Details |  |
| 3 | ☑ | ☐ | ADMIN | GET | `/signups` | List Signup Applications | status |
| 4 | ☑ | ☐ | ADMIN | POST | `/signups/{{signupId}}/review` | Review Signup Application | approve, reason |
| 5 | ☑ | ☐ | ADMIN | GET | `/search` | Search Back Office | query: q (Topbar search box) |
| 6 | ☑ | ☐ | ADMIN | GET | `/signups/{{signupId}}` | Get Signup Application |  |
| 7 | ☑ | ☐ | ADMIN | PATCH | `/customers/{{customerId}}/status` | Block or Unblock Customer | accountStatus, reason (Block/Unblock button on the customer page) |
| 8 | ☑ | ☐ | ADMIN | GET | `/customers/{{customerId}}/notes` | List Customer Notes |  |
| 9 | ☑ | ☐ | ADMIN | POST | `/customers/{{customerId}}/notes` | Add Customer Note | text |
| 10 | ☐ | ☐ | WEB? | POST | `/properties` | Create Property | Not wired: no screen needs it. To discuss with backend and UI, see [need-to-discussion.md D-01](../need-to-discussion.md) |
| 11 | ☐ | ☐ | WEB? | GET | `/properties` | List Properties | Not wired: same as #10, [D-01](../need-to-discussion.md) |
| 12 | ☑ | ☐ | WEB | PATCH | `/properties/{{propertyId}}` | Update Property Address | Wired in phase 06 — see Notes |
| 13 | ☑ | ☐ | WEB | POST | `/public/leads` (no auth) | Submit Public Inquiry | name, email, phone, kind, selectedPlanCode, poolLocation, poolSize, message |
| 14 | ☑ | ☐ | ADMIN | GET | `/leads` | List Leads | status, page, limit — new admin "Leads" page (2026-11-24) |
| 15 | ☑ | ☐ | ADMIN | PATCH | `/leads/{{leadId}}` | Update Lead | status, notes, assignedTo — lead detail modal (2026-11-24) |

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] The old admin signup actions (`approve`, `turn-down`, `pool-details`, `account`) collapse into `POST /signups/:id/review {approve, reason}`. Pool edit (`PATCH /pools/:id`) stays phase 06's — the sign-up review's pool card is read-only this phase.
- [x] Customer page tabs read from the single `GET /customers/:id` payload (summary, pools, visits, invoices, quotes, contracts, schedules, notes). Dummy data removed. Pools tab had only Overview + Visit history sub-tabs at the time (Equipment/Readings needed `/pools/:id/equipment` and `/pools/:id/water`, out of this folder) — **both sub-tabs were added in phase 06**.
- [x] Customer list filters: `search`, `blocked=true`, plus pagination via `meta.page/limit/total`.
- [x] Types for every request/response, from the real backend models and controllers (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces (`Components/Customers/data.ts`, `Components/Signups/data.ts`, the fake `SetupScheduleModal` save flow).
- [x] Admin `npm run build` passes. Website `npm run lint` + `npm run build` pass (only `QuoteRequestModal` touched this phase).

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F04-01 | Admin: open the pending sign-up from phase 02 → approve → the customer appears in Customers, and an INSTALLATION quote appears in Quotes to price (verify in phase 07). | Every step succeeds in the UI, data persists after reload |
| F04-02 | Admin: turn down a second test sign-up with a reason → the website user sees the rejected state. | Every step succeeds in the UI, data persists after reload |
| F04-03 | Admin: add a note on a customer → shows in the notes list; block → customer can't log in on the website; unblock. | Every step succeeds in the UI, data persists after reload |
| F04-04 | Admin: header search finds the customer by name/email. | Every step succeeds in the UI, data persists after reload |
| F04-05 | Website: submit the home contact form logged out → 2xx and a success message. | Every step succeeds in the UI, data persists after reload |
| F04-06 | Admin: the lead from F04-05 shows in Leads › New → open it, set Contacted, assign a staff member, write a note, Save → it moves to the Contacted tab and the assignee and note persist after reload. The tab badges show the right counts before and after. | Every step succeeds in the UI, data persists after reload |
| F04-07 | Admin: open a lead, search an existing customer in "Linked customer", pick one, Save → reload: the lead links to that customer (`PATCH /leads/:id` carries `customerId`). | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E04-01 | List Customers | Admin | UI action sends `GET /customers` with Bearer auth, gets 2xx, UI reflects the result |
| E04-02 | Get Customer Details | Admin | UI action sends `GET /customers/{{customerId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E04-03 | List Signup Applications | Admin | UI action sends `GET /signups` with Bearer auth, gets 2xx, UI reflects the result |
| E04-04 | Review Signup Application | Admin | UI action sends `POST /signups/{{signupId}}/review` with Bearer auth, gets 2xx, UI reflects the result |
| E04-05 | Search Back Office | Admin | UI action sends `GET /search` with Bearer auth, gets 2xx, UI reflects the result |
| E04-06 | Get Signup Application | Admin | UI action sends `GET /signups/{{signupId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E04-07 | Block or Unblock Customer | Admin | UI action sends `PATCH /customers/{{customerId}}/status` with Bearer auth, gets 2xx, UI reflects the result |
| E04-08 | List Customer Notes | Admin | UI action sends `GET /customers/{{customerId}}/notes` with Bearer auth, gets 2xx, UI reflects the result |
| E04-09 | Add Customer Note | Admin | UI action sends `POST /customers/{{customerId}}/notes` with Bearer auth, gets 2xx, UI reflects the result |
| E04-10 | Create Property | Website | Not run: no screen, see [need-to-discussion.md D-01](../need-to-discussion.md) |
| E04-11 | List Properties | Website | Not run: no screen, see [D-01](../need-to-discussion.md) |
| E04-12 | Update Property Address | Website | Deferred to phase 06 — see Notes |
| E04-13 | Submit Public Inquiry | Website | UI action sends `POST /public/leads` without auth, gets 2xx, UI reflects the result |
| E04-14 | List Leads | Admin | UI action sends `GET /leads?status=…` with Bearer auth, gets 2xx, UI reflects the result |
| E04-15 | Update Lead | Admin | UI action sends `PATCH /leads/{{leadId}}` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Admin `createCustomer`, `updateCustomer`, `deleteCustomer` → no endpoints. Customers come from sign-ups; block/unblock (`PATCH /customers/:id/status`) replaces delete. These actions were already absent from the customer page's UI — nothing to remove.
- [x] Admin `updateSignupAccount`, `deleteSignup` → no endpoints (review only, now `POST /signups/:id/review`). `updateSignupPoolDetails` → `PATCH /pools/:id` (phase 06): the sign-up review's pool details card is now **read-only**, showing the real pool and its backend-computed `missingFields`, with a note that correcting them is wired in phase 06. No fake "Done/Edit" save was kept.
- [x] Admin "Set up schedule" on the Customer Overview page → `POST /schedules` is phase 09's (Field Operations), not this folder's. The Visit Schedule card now shows the real `schedules` array from `GET /customers/:id` (read-only); the fake local-state `SetupScheduleModal` was deleted rather than left as a dead/fake action.
- [x] Website homepage `QuoteRequestModal` (logged-out "get a free quote") → `POST /public/leads`, wired. Preferred-date/time fields have no backend field on `Lead`, so they're folded into the free-text `message` rather than silently dropped. `POST /quotes` is office/technician only, so customers still get 403 if that path is ever tried directly.
- [x] Leads (`GET/PATCH /leads`) → built a new admin **Leads** page on 2026-11-24 at the owner's request. Tabs by status (New / Contacted / Converted / Closed; the backend sends no per-tab counts, so none are shown), a table, and a detail modal that edits `status`, `notes` and `assignedTo` (staff picker from `GET /staff`, hidden if that call fails because it is ADMIN/MANAGER only). Known limits from the backend contract: the API cannot clear an assignee (rejects `null`). **2026-11-29 follow-up** ([D-08](../need-to-discussion.md#d-08)): the tabs now show counts (the backend sends none, so each tab makes a `limit=1` call for its status and reads `meta.total`, four small calls refreshed with the `Leads` tag), and the lead window has a customer picker (the `GET /search` customers list) that sets `customerId`; the API cannot unlink a customer, so once linked it can only be changed to another customer, and "Undo" exists only for a choice made in the open window.
- [x] Website properties (`POST/GET /properties`, `PATCH /properties/:id`) → the only consumer is the Pool Settings page (`pool-settings/`), which is one combined form/save action mixing Property fields (address, city, postal code — this phase) with Pool fields (type, dimensions, water type, surface, equipment, photos — phase 06). Wiring only the address half would leave the rest of that same save action on mock data, which ADR-0006 forbids. Decision: defer all three endpoints to phase 06, where the whole Pool Settings page is wired in one pass. `LocationAccessCard.tsx` (the address card) stays as is until then. **Resolved in phase 06** — `PATCH /properties/:id` is now called alongside `PATCH /pools/:id` in one submit (`POST /properties` and plain `GET /properties` still have no consumer screen).

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

- **CA — customer app:** **waits for the backend answer in [D-01](../need-to-discussion.md#d-01)** (the owner wants the screens, 2026-11-30, but an extra pool of an approved customer cannot be approved by the backend today). `POST /properties` and `PATCH /properties/:id` (`CA?`) would serve "+ Add Pool" on Home and an editable My pool detail, but the Flutter design has no screen for either (My pool detail is read-only). Decision in [D-09](../need-to-discussion.md#d-09). Leads (`POST /public/leads`) have no app screen.
- **TA — technician app:** nothing in this folder.

**2026-11-30:** checked, nothing to build in either app (CA waits for D-01, TA has nothing here).

# Phase 12 — Administration

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-24 | — | `05-delivery/reports/12-administration.md` (write when done) |

Postman folder **Administration**: 6 requests, **6 in scope**.

## Depends on

All earlier phases (the overview numbers come from their data).

## Screens and files

**Admin dashboard**

- Overview (`pure_pool_backoffice_admin_dashboard/src/pages/Overview/`, `pure_pool_backoffice_admin_dashboard/src/Components/Overview/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/overview/overviewApi.ts` old `/admin/overview`) → `GET /dashboard/overview` (KPI cards, `needsAttention[]` with action VIEW/PRICE/REVIEW/ASSIGN/CHECK, `todaysTeam[]`)
- Sidebar badges (`badge` in `pure_pool_backoffice_admin_dashboard/src/Routes/admin.route.tsx`) → `GET /dashboard/navigation-counts`
- Settings: labour rate `PUT /settings/labourRate {value:{hourlyRateEUR}}`, business policies `GET /settings/policies` + `PUT /settings/:key`, `GET /settings`
- Audit logs (`GET /audit-logs`) — no screen exists; decide whether to add one

**Website**

- —

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | ADMIN | GET | `/dashboard/overview` | Get Dashboard Overview |  |
| 2 | ☑ | ☐ | ADMIN | GET | `/settings` | List Settings |  |
| 3 | ☑ | ☐ | ADMIN | PUT | `/settings/{{settingKey}}` | Update Setting | value |
| 4 | ☑ | ☐ | ADMIN? | GET | `/audit-logs` | List Audit Logs |  |
| 5 | ☑ | ☐ | ADMIN | GET | `/dashboard/navigation-counts` | Get Navigation Counts |  |
| 6 | ☑ | ☐ | ADMIN | GET | `/settings/policies` | Get Effective Policies |  |

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] Each "needs your attention" action deep-links to the right screen (price quote, review sign-up, assign job, check report).
- [x] Sidebar badge counts refresh (polling, not tag invalidation — see Notes).
- [x] Types for every request/response, from the Postman example responses (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces.
- [x] Admin `npm run build` passes (no website work in this task).

Built 2026-11-24:

- **Overview** (`/admin/overview`) now reads `GET /dashboard/overview` (60s poll): 6 KPI cards (fixed the "Open problems" card's dead link to `/admin/problems`, pointing it at the real `/admin/emergency`), "Needs your attention" deep-links each item straight to its resource using the backend's real `action`/`resourceType`/`resourceId` (`VIEW`→Incident, `PRICE`→Quote, `REVIEW`→Signup, `ASSIGN`→ServiceRequest, `CHECK`→PoolCorrection list), and "Today's team" from the real technician roster. Removed `Components/Overview/AssignModal.tsx` — it called `POST /visits/:id/assign` against a placeholder visit id; the backend's real `ASSIGN` items are unassigned `ServiceRequest`s, which have no visit yet, so "Assign" now opens the request's own detail page (`/admin/requests/:id`, built in task 10) where the real assign flow — technician suggestions, date/time, auto-assign — already lives, rather than building a second, narrower assign modal against the wrong resource.
- **Sidebar badges**: added a live `GET /dashboard/navigation-counts` (30s poll, same pattern as task 10's emergency banner) feeding Emergency/Requests/Quotes/Sign-ups/Visit reports/Invoices/Contracts; removed their hardcoded numbers from `admin.route.tsx`. Dropped the Messages badge entirely rather than leaving it hardcoded — the endpoint has no `messages` count field, and a number that can never update is exactly the dummy data ADR-0006 rules out.
- **New "Administration" page** (Settings section, `/admin/administration`) with two tabs:
  - *Business policies* — one card per policy key from `GET /settings` (its `meta.effectivePolicies` already merges stored overrides over the backend's defaults, so this single call also exercises checklist item 2): repair billing, complimentary extra visit, chemical allowance (a dedicated card — its `allowances` field is a chemical-name-keyed map, not a flat field, with a chemical picker sourced from the real catalog and the fixed `CHEMICAL_UNITS` list), pool-correction review fields, visit-report flags, quote/invoice/contract defaults. The 4 commercial policies (`repairBillingPolicy`, `complimentaryExtraVisitPolicy`, `chemicalAllowancePolicy`, `commercialPoolCorrectionPolicy`) render read-only for non-ADMIN roles, matching the backend's own 403 rule — checked live via `GET /auth/me`, not guessed. Labour rate stays on Prices & Services (already wired in task 03); this page just links to it rather than duplicating the field. Saving any policy sends the full merged value object (not just the edited fields) so fields the UI doesn't render (e.g. `repairBillingPolicy.version`) are never silently dropped by the backend's replace-not-merge `PUT`.
  - *Audit log* — `GET /audit-logs` with entity/entityId filters and pagination, gated to ADMIN/MANAGER (matching the backend's `authorize('ADMIN','MANAGER')`, narrower than the usual `office` guard) with a message for BACK_OFFICE instead of a 403. Actor and entity show raw ids with a note explaining why — the endpoint doesn't populate or resolve them to names (confirmed from `admin.service.js`, not guessed), and qa.md Q-28 already flags `AuditLog.action` as having no canonical value list to map against.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F12-01 | Admin: Overview numbers match the lists (quotes to price, sign-ups, reports to check, unassigned jobs). | Every step succeeds in the UI, data persists after reload |
| F12-02 | Admin: click each needs-attention item → lands on the right record. | Every step succeeds in the UI, data persists after reload |
| F12-03 | Admin: approve a sign-up → the sidebar badge decreases without a reload. | Every step succeeds in the UI, data persists after reload |
| F12-04 | Admin: change a business policy (e.g. the extra-visit allowance) → `GET /settings/policies` returns the new value. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E12-01 | Get Dashboard Overview | Admin | UI action sends `GET /dashboard/overview` with Bearer auth, gets 2xx, UI reflects the result |
| E12-02 | List Settings | Admin | UI action sends `GET /settings` with Bearer auth, gets 2xx, UI reflects the result |
| E12-03 | Update Setting | Admin | UI action sends `PUT /settings/{{settingKey}}` with Bearer auth, gets 2xx, UI reflects the result |
| E12-04 | List Audit Logs | Admin | UI action sends `GET /audit-logs` with Bearer auth, gets 2xx, UI reflects the result |
| E12-05 | Get Navigation Counts | Admin | UI action sends `GET /dashboard/navigation-counts` with Bearer auth, gets 2xx, UI reflects the result |
| E12-06 | Get Effective Policies | Admin | UI action sends `GET /settings/policies` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Admin overview `getAvailableTechnicians` → already corrected before this task: `Components/Overview/AssignModal.tsx` (now removed) used `useGetTechnicianSuggestionsQuery` from `visitsApi`, the real `/visits/technician-suggestions`, not the stale `/admin/technicians/available` the task doc named. No action needed here.
- [x] Audit logs (`GET /audit-logs`, ADMIN/MANAGER) have no screen → decided: build one. Added as a tab on the new Administration page.

**Other decisions:**

- Sidebar badges refresh by polling (`navigation-counts` every 30s), not by invalidating a shared RTK tag from every mutation that changes a count. Tag-based invalidation would mean touching invalidatesTags in requests/incidents/quotes/signups/visitReports/invoices/contracts — six feature files spanning five earlier tasks — for a cosmetic sidebar number; polling is also the pattern task 10 already established for the emergency banner, so this stays consistent rather than introducing a second refresh strategy.
- `GET /settings` (not `/settings/policies`) is the Business Policies tab's data source, since its `meta.effectivePolicies` is the identical merged shape and the task explicitly lists both endpoints — one call now satisfies checklist items 2 and (indirectly) 6, while the pre-existing Labour Rate tab keeps using `/settings/policies` unchanged.
- No design existed for "Business policies" (qa.md Q-13 lists it as an open admin gap). Built it as 7 policy cards (labour rate's own card stays on Prices & Services from task 03) rather than guessing a layout — every field, type and validation range comes straight from `services/shared/policy.js`'s Zod validators, not invented.


## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

Nothing in this folder for either app (office-only endpoints). The static FAQ, Terms and Privacy screens of both apps have no content API ([Q-43](../../01-discovery/qa.md)); they keep their text until the owner supplies it.

Checked 2026-11-30: no endpoint of this folder is used by either app, nothing to build.

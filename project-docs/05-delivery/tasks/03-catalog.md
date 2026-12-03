# Phase 03 — Catalog

| Status | Started | Finished | Report |
|---|---|---|---|
| Done | 2026-11-23 | 2026-11-23 | [report](../reports/03-catalog.md) |

Postman folder **Catalog**: 10 requests, **9 in scope**, 1 technician-app only (not wired in the web apps; wired in the technician app, see "Mobile apps" below).

## Depends on

Phase 01. Before Sales (quote pricing uses plans + catalog items) and Field Operations.

## Screens and files

**Admin dashboard**

- Settings › Prices and services (`pure_pool_backoffice_admin_dashboard/src/pages/PricesServices/`, `pure_pool_backoffice_admin_dashboard/src/Components/PricesServices/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/pricesServices/pricesServicesApi.ts`): plans, parts, equipment types/brands, chemicals, water ranges, visit checklist
- Labour rate and business policies are settings (`PUT /settings/:key`) → phase 12 owns the endpoint, but the labour-rate field on this page is wired here.

**Website**

- Website uses `GET /plans` (authenticated) only where a logged-in screen lists plans; public pricing is phase 01.

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☑ | BOTH | GET | `/plans` | List Plans | Admin only in this task (no authenticated website screen lists plans yet — see Notes) |
| 2 | ☑ | ☑ | ADMIN | POST | `/plans` | Create Plan | name, code, annualPrice, visitsPerYear |
| 3 | ☑ | ☑ | ADMIN | PATCH | `/plans/{{planId}}` | Update Plan | active |
| 4 | ☑ | ☑ | ADMIN | GET | `/catalog` | List Catalog Items | kind=PART/CHEMICAL/EQUIPMENT_TYPE/EQUIPMENT_BRAND/CHECKLIST_TASK |
| 5 | ☑ | ☑ | ADMIN | POST | `/catalog` | Create Catalog Item | kind, name |
| 6 | ☑ | ☑ | ADMIN | PATCH | `/catalog/{{catalogItemId}}` | Update Catalog Item | active |
| 7 | ☑ | ☑ | ADMIN | GET | `/water-ranges` | List Water Ranges | Display plus an Edit button per row through `PATCH /catalog/:id` (2026-12-03, qa.md Q-36; see Notes) |
| 8 | ☑ | ☑ | ADMIN | PUT | `/catalog/order` | Reorder Catalog Items | ids (visit checklist up/down arrows) |
| 9 | ☑ | ☑ | ADMIN | DELETE | `/catalog/{{catalogItemId}}` | Delete Unused Catalog Item | Added a delete action (trash icon) to parts, chemicals, equipment types/brands and checklist tasks |

Also wired in this task (Administration folder, needed for the labour-rate field on this page): `GET /settings/policies` (read current rate) and `PUT /settings/labourRate` (save it).

**Not wired in the web apps (technician app, see "Mobile apps" below)** — use these Postman requests (or, once its TA track is done, the technician app) to create test data when a screen above needs it:

- GET `/catalog/field` — Get Technician App Catalog

## Tasks

- [x] Replace the `/admin/settings/{plans,parts,equipment,chemicals,checklist}` calls with `/plans` and `/catalog?kind=…`; `kind` values confirmed from the backend model (`SERVICE`, `PART`, `CHEMICAL`, `EQUIPMENT_TYPE`, `EQUIPMENT_BRAND`, `CHECKLIST_TASK`, `WATER_RANGE`).
- [x] Checklist up/down arrows → `PUT /catalog/order {ids}` (sends the full re-ordered id list for that kind).
- [x] Delete only works for unused items → the backend's 409 message ("Item already used; turn it off instead of deleting") surfaces through `tryCatchWrapper`'s toast. Added a delete (trash icon) action to parts, chemicals, equipment types/brands and checklist tasks so this is reachable in the UI.
- [x] Delete `pure_pool_backoffice_admin_dashboard/src/Components/PricesServices/data.ts` dummies once wired.
- [x] Types for every request/response, from the Postman example responses and the backend models (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces.
- [x] Admin `npm run build` passes. Website: no screen in this task touches the website (see Notes), so `npm run lint`/`build` weren't re-run.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F03-01 | Admin: create a plan → appears in the list; edit its price → persists after reload. | Every step succeeds in the UI, data persists after reload |
| F03-02 | Admin: add a chemical with a unit, edit it, delete an unused one; deleting a used one shows the backend refusal. | Every step succeeds in the UI, data persists after reload |
| F03-03 | Admin: reorder the checklist → the order persists after reload. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E03-01 | List Plans | Admin + Website | UI action sends `GET /plans` with Bearer auth, gets 2xx, UI reflects the result |
| E03-02 | Create Plan | Admin | UI action sends `POST /plans` with Bearer auth, gets 2xx, UI reflects the result |
| E03-03 | Update Plan | Admin | UI action sends `PATCH /plans/{{planId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E03-04 | List Catalog Items | Admin | UI action sends `GET /catalog` with Bearer auth, gets 2xx, UI reflects the result |
| E03-05 | Create Catalog Item | Admin | UI action sends `POST /catalog` with Bearer auth, gets 2xx, UI reflects the result |
| E03-06 | Update Catalog Item | Admin | UI action sends `PATCH /catalog/{{catalogItemId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E03-07 | List Water Ranges | Admin | UI action sends `GET /water-ranges` with Bearer auth, gets 2xx, UI reflects the result |
| E03-08 | Reorder Catalog Items | Admin | UI action sends `PUT /catalog/order` with Bearer auth, gets 2xx, UI reflects the result |
| E03-09 | Delete Unused Catalog Item | Admin | UI action sends `DELETE /catalog/{{catalogItemId}}` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Admin `deletePlan` → no `DELETE /plans/:id`; there never was a delete button in this tab, only the active/inactive `Switch`, which now calls `PATCH /plans/:id {active}`. Nothing to relabel.
- [x] Admin `deletePart/deleteEquipment/deleteChemical/deleteChecklistItem` → `DELETE /catalog/:id` (unused items only). Added a delete action (trash icon) next to each row's Edit button/switch so this endpoint is reachable and testable.
- **Update 2026-12-03 (Q-36 answered):** the four ranges are editable `WATER_RANGE` catalog items (the backend seed `scripts/setup.js` creates all four). The Water ranges tab now has an Edit button per row: lowest, good from, good to and highest, checked in order before saving, sent with `PATCH /catalog/:id` (only the changed fields), the backend message is shown on error, and a range without a catalog item shows "Not editable". Values are still the design defaults; the client has not confirmed them. Needs the owner's browser test (new case F03-water-edit: edit pH good-to, save, reload, value stays; enter good-from above good-to, expect the order message).
- [x] (superseded by the update above) Admin `updateWaterRanges` → only `GET /water-ranges` exists, and the example response shows `catalogItemId` on `ph` only, not on the other three readings — see [qa.md Q-36](../../01-discovery/qa.md). Decision: keep this tab **read-only** (table + a preview card computed from the live ranges) until the backend confirms all four are editable `WATER_RANGE` catalog items. No fake save button was kept.
- [x] Admin `updateLabourRate` → `PUT /settings/labourRate {value:{hourlyRateEUR}}` (Administration folder). Current value is read via `GET /settings/policies` (`data.labourRate.hourlyRateEUR`), also Administration-owned; wiring only the field use here, not the rest of that folder.

## Website

No website screen is in scope for this task. `GET /plans` (authenticated) was checked against the current website code: every plans-related screen (`homepage`, `MaintenancePlansSection`, `HomeServiceApi.ts`) calls the *public* `GET /public/plans` endpoint, wired in task 01. There is no logged-in "My plans"/plan-change screen yet (see [qa.md Q-13](../../01-discovery/qa.md)), so there is nothing for this task to wire on the website side.


## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

### CA — customer app

**New screen (decided 2026-11-30, [D-09](../need-to-discussion.md#d-09)):** My plans (empty header in the Flutter design) is built in the app's design: the customer's plan from `GET /contracts` (task 07) and the plans from `GET /plans` (name, annual price, visits per year). Status: **built 2026-11-30**, awaiting the owner's device run (the "your current plan" part comes with task 07).

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) (query + Add Part and Add Equipment sheets; the rest in task 09) | 2026-11-30 | — |

`GET /catalog/field` feeds every list in the visit flow (task 09). Wire the query here; its screens are ticked in task 09.

| # | Wired | Tested | Method | Path | Used by |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/catalog/field` | Work Done checklist, Add Chemical / Add Part / Add Equipment sheets, water ranges on the Water Readings step |

Response: `{checklist, chemicals, parts, equipmentTypes, equipmentBrands, services, waterRanges, chemicalUnits, labourRate}`.

**Tasks**

- [ ] **Partly done:** Add Part (`parts`) and Add Equipment (`equipmentTypes`, `equipmentBrands`) now use the catalog; the Add Chemical sheet, the checklist, the water ranges and the chemical units/quantities stay in task 09 because they need the visit store changed (it holds kg only and no catalog ids). Replace the hard-coded lists: `serviceVisitStore.ts` tasks (house-cleaning dummies) → `checklist`; chemicals → `chemicals`; `AddPartSheet.tsx` catalog → `parts`; `AddEquipmentSheet.tsx` types/brands → `equipmentTypes` / `equipmentBrands`.
- [ ] Water Readings ranges (`ServiceVisitScreen.tsx` constants, `isAlkalinityHigh`) → `waterRanges`. The backend defaults differ from the design numbers (pH 6.8–8.2 with good 7.2–7.6, chlorine good 1–2 max 5 in **ppm**, temperature good 22–28). The unit label is [Q-45](../../01-discovery/qa.md).
- [ ] Chemical units: the design has kg only and the Add Chemical sheet converts g/L/mL to kg. The catalog units are `kg, g, L, ml, tablets, units`; send the catalog item's own unit and quantity.
- [ ] Cache the catalog for the visit (it changes rarely); refetch on pull-to-refresh.

**Device test case:** TA 03-01: an admin adds a chemical in Settings › Prices and services → it appears in the Add Chemical sheet after a refresh.

### Built 2026-11-30

- **CA:** My plans shows the plans of `GET /plans` (name, annual price, visits per year, description) in the app's card style (`api/catalogApi.ts`, tag `Plan`).
- **TA:** `api/catalogApi.ts` + `useFieldCatalog()` (cached 1 h) and the `FieldCatalog` types; Add Part and Add Equipment sheets use it with loading / error states.

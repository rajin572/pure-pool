# Phase 03 — Catalog · Report

| Field | Value |
|---|---|
| Plan | [tasks/03-catalog.md](../tasks/03-catalog.md) |
| Status | Done |
| Dates | started 2026-11-23 · finished 2026-11-23 |
| Tested against | backend `http://localhost:5000`, the instance the owner was already running. The backend was not started, changed or edited by us |
| Frontend commits | none yet; changes are uncommitted, waiting for the owner's go-ahead |
| Test accounts used | a staff account for the admin Prices and services page. No emails or passwords are written here |
| Test data created | plans, parts, chemicals, equipment types/brands and checklist tasks created/edited by the owner while testing, in the shared Atlas DB. Clean up through the office if needed |

## 1. Summary

All 9 in-scope Catalog requests are wired on the admin Prices and services page (Plans, Labour and parts, Equipment, Chemicals, Water ranges, Visit checklist tabs), plus the labour-rate field's two Administration-folder calls. Every tab reads and writes real data with its own loading/empty/error states; the old dummy data module and the fake global "Save changes" button are gone. The owner ran the full checklist and reported everything passing. Water ranges stay read-only pending a backend answer to qa.md Q-36 (no confirmed endpoint to edit all four readings). No website screen was in scope for this task.

## 2. Done

| Endpoint / feature | App | Files changed | Notes |
|---|---|---|---|
| `GET /plans`, `POST /plans`, `PATCH /plans/:id` | Admin | `redux/features/pricesServices/pricesServicesApi.ts`, `Components/PricesServices/PlansTab.tsx` | Create/edit/deactivate a plan; the active toggle is the only "delete"-like action (there's no `DELETE /plans/:id`) |
| `GET /catalog`, `POST /catalog`, `PATCH /catalog/:id`, `DELETE /catalog/:id` | Admin | `Components/PricesServices/LabourPartsTab.tsx`, `EquipmentTab.tsx`, `ChemicalsTab.tsx`, `VisitChecklistTab.tsx` | One generic catalog item type (`kind`) powers parts, equipment types, equipment brands, chemicals and checklist tasks. Added a delete (trash icon) action on every row so `DELETE /catalog/:id` and its 409 "item in use" refusal are reachable and testable |
| `PUT /catalog/order` | Admin | `Components/PricesServices/VisitChecklistTab.tsx` | Up/down arrows swap two ids and resend the full ordered id list for `CHECKLIST_TASK` |
| `GET /water-ranges` | Admin | `Components/PricesServices/WaterRangesTab.tsx` | Read-only table + a "live preview" card computed from the real configured ranges (no fabricated sample numbers) |
| `GET /settings/policies`, `PUT /settings/labourRate` | Admin | `Components/PricesServices/LabourPartsTab.tsx` | Reads and saves only the `labourRate` field from the Administration settings resource; the rest of that folder is task 12's |

Dummy data removed: `Components/PricesServices/data.ts` (all `INITIAL_*` constants) and the fake "Save changes successfully" toast on the page shell; every tab now saves its own field the moment it's edited.

Static gates: admin `npm run build` (type-check + vite build) passes.

## 3. Remaining

| Item | Why not done | Next step / owner |
|---|---|---|
| Water ranges editing | `GET /water-ranges`'s example shows a `catalogItemId` on `ph` only, not on `chlorine`/`alkalinity`/`temperature` — unclear if all four are editable `WATER_RANGE` catalog items via `PATCH /catalog/:id` | Backend to answer [qa.md Q-36](../../01-discovery/qa.md); wire the edit form once confirmed |
| Authenticated `GET /plans` on the website | No logged-in "My plans" screen exists yet | Depends on [qa.md Q-13](../../01-discovery/qa.md) (which website screens are in scope) |

## 4. Problems found and how they were handled

| # | Problem | Where | Cause | Handling | Status |
|---|---|---|---|---|---|
| 1 | The whole feature called `/admin/settings/{plans,parts,equipment,chemicals,checklist}` and `/admin/settings/prices-and-services` | Admin | Endpoints from the old project; they don't exist here | Rewrote `pricesServicesApi.ts` and all six tab types around `/plans` and `/catalog?kind=…` (kinds from the backend model: `PART`, `CHEMICAL`, `EQUIPMENT_TYPE`, `EQUIPMENT_BRAND`, `CHECKLIST_TASK`) | Fixed |
| 2 | No delete action existed in the UI for any catalog item, so `DELETE /catalog/:id` and its 409 refusal were untestable | Admin | Original design only had Edit + active toggle | Added a trash-icon delete button (with a confirm dialog) to parts, chemicals, equipment types/brands and checklist tasks | Fixed |
| 3 | Chemical unit list in the old mock types (`kg`/`L`/`g`/`ml`) didn't match the backend's fixed list | Admin | Old types were invented, not read from the backend | Read `CHEMICAL_UNITS` from `catalog.service.js` (`kg`, `g`, `L`, `ml`, `tablets`, `units`) and used that as the single source for the unit dropdown | Fixed |

## 5. Test results (browser)

Run by the owner by hand against the local backend (evidence: the owner's report, "task 3 er sob test done" — all tests done). The report is one overall confirmation of the checklist the owner was given, not a note per case.

| ID | Scenario | Result | Evidence / notes |
|---|---|---|---|
| F03-01 | Create a plan → appears in list; edit its price → persists after reload | Pass | owner, manual |
| F03-02 | Add a chemical with a unit, edit it, delete an unused one; deleting a used one shows the backend refusal | Pass | owner, manual |
| F03-03 | Reorder the checklist → order persists after reload | Pass | owner, manual |
| E03-01 | List Plans | Pass | owner, manual (admin only — no website consumer in scope this task) |
| E03-02 | Create Plan | Pass | owner, manual |
| E03-03 | Update Plan | Pass | owner, manual |
| E03-04 | List Catalog Items | Pass | owner, manual |
| E03-05 | Create Catalog Item | Pass | owner, manual |
| E03-06 | Update Catalog Item | Pass | owner, manual |
| E03-07 | List Water Ranges | Pass | owner, manual |
| E03-08 | Reorder Catalog Items | Pass | owner, manual |
| E03-09 | Delete Unused Catalog Item | Pass | owner, manual |

**Totals:** 12 pass · 0 fail · 0 blocked (of 12).

## 6. Contract deviations

None needs the backend team. (`GET /water-ranges`'s inconsistent `catalogItemId` presence is tracked as an open question, not a deviation — see Remaining and qa.md Q-36.)

## 7. Notes for the next phase

- Sales (task 07) can now rely on real plans and catalog items (e.g. parts) for quote pricing.
- Field Operations (task 09) can rely on real equipment types/brands, chemicals and the checklist for visit reports.
- Administration (task 12) still owns the rest of `/settings/*`; only `labourRate` was touched here.
- If qa.md Q-36 comes back confirming `WATER_RANGE` catalog items, the Water Ranges tab is the only screen left to upgrade from read-only to editable.

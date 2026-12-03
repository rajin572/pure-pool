# Phase 06 — Pools

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-23 | — | `05-delivery/reports/06-pools.md` (write when done) |

Postman folder **Pools**: 14 requests, **12 in scope**, 2 technician-app only (not wired in the web apps; wired in the technician app, see "Mobile apps" below).

## Depends on

Phases 02 and 04 (an approved customer with a pool).

## Screens and files

**Admin dashboard**

- Pool drawer on the customer page (Overview / Equipment / Readings / Visit history) → `GET /pools/:id`, `/pools/:id/equipment`, `/pools/:id/water`
- Sign-up review: edit the pool → `PATCH /pools/:id`
- Pool details to check → `GET /pool-corrections?status=REVIEW_REQUIRED`, `POST /pool-corrections/:id/review` — find/decide the screen
- `POST /documents` (create a document record) — confirm whether the admin needs it

**Website**

- My Pool tabs (`pure_pool_backoffice_website/src/service/MyPoolService/`): pool switcher `GET /pools`, details, water condition, equipment (warrantyStatus)
- Pool settings (`pure_pool_backoffice_website/src/service/PoolSettingsService/`): `PATCH /pools/:id` → the response splits `applied[]` vs `reviewRequired[]`; show both
- Documents page (`pure_pool_backoffice_website/src/service/DocumentsService/`): `GET /documents?kind=WARRANTY|MANUAL|CERTIFICATE&sort=`

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☐ | ☐ | WEB? | POST | `/pools` | Create Pool | Not wired: no screen adds an extra pool after onboarding. To discuss with backend and UI, see [need-to-discussion.md D-01](../need-to-discussion.md#d-01) |
| 2 | ☑ | ☐ | BOTH | GET | `/pools` | List Pools | Website pool switcher (My Pool, Pool settings) |
| 3 | ☑ | ☐ | BOTH | GET | `/pools/{{poolId}}` | Get Pool Details | Website My Pool Overview/Service Visit tabs, Pool settings load |
| 4 | ☑ | ☐ | BOTH | PATCH | `/pools/{{poolId}}` | Update Pool | poolType, volumeM3, length, width, depth, waterType, surfaceType, equipmentNotes, accessInstructions, photos |
| 5 | ☑ | ☐ | BOTH | GET | `/pools/{{poolId}}/water` | Get Pool Water Condition | Website My Pool Water tab, admin Customer page Pools › Readings |
| 6 | ☑ | ☐ | BOTH | GET | `/pools/{{poolId}}/equipment` | List Pool Equipment | Website My Pool Equipment tab, admin Customer page Pools › Equipment |
| 7 | ☑ | ☐ | ADMIN | POST | `/equipment` | Add Pool Equipment | poolId, type, brand, model, serialNumber, condition, notes — "Add equipment" on the admin Equipment sub-tab |
| 8 | ☑ | ☐ | ADMIN | PATCH | `/equipment/{{equipmentId}}` | Update Pool Equipment | condition, notes — edit (pencil) icon per row |
| 9 | ☑ | ☐ | ADMIN | POST | `/pool-corrections/{{correctionId}}/review` | Review Pool Correction | approve, reason, priceAdjustment — new "Pool corrections" screen |
| 10 | ☑ | ☐ | ADMIN | GET | `/pool-corrections` | List Pool Corrections | New "Pool corrections" screen (Customers section, by status tab) |
| 11 | ☑ | ☐ | WEB | GET | `/documents` | List Documents | kind, sort — website Documents page |
| 12 | ☑ | ☐ | ADMIN | POST | `/documents` | Create Document Record | Wired 2026-11-29: new "Documents" sub-tab on the Customer page's Pools tab lists the pool's documents (`GET /documents?poolId`) and has an "Add document" modal (`Components/Customers/AddDocumentModal.tsx`): file → `POST /uploads`, then `POST /documents` with `poolId`, optional `equipmentId`, `kind`, `title`, `visibility`. See [D-05](../need-to-discussion.md#d-05) |

**Not wired in the web apps (technician app, see "Mobile apps" below)** — use these Postman requests (or, once its TA track is done, the technician app) to create test data when a screen above needs it:

- POST `/equipment/{{equipmentId}}/replace` — Replace Pool Equipment
- POST `/pools/{{poolId}}/corrections` — Submit Pool Correction

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] Pool corrections are created by the technician app (TECH) or by a customer's property/pool edit; the new admin screen reviews them regardless of source. Test data for the TECHNICIAN source still needs Postman `Submit Pool Correction` (not wired, out of scope).
- [x] Website pool settings: after save, the toast lists which fields will be verified by the office before they apply (`reviewRequired`), otherwise a plain "saved" toast.
- [x] Types for every request/response, from the real backend models/services (admin: `I`-prefixed, exported from `src/types/index.ts`; website: exported from each `*ServiceApi.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces (`MyPoolService`/`PoolSettingsService`/`DocumentsService` mocks, `POOL_OPTIONS`, `MOCK_DOCUMENTS`, hardcoded `main`/`farmhouse` pool switcher).
- [x] Admin `npm run build` and website `npm run lint` + `npm run build` pass.
- [x] Unblocked task 04's deferred `POST/GET /properties` and `PATCH /properties/:id`: the website Pool Settings page now saves the address (Property) and the pool specs (Pool) together in one submit.
- [x] Unblocked task 04's deferred Equipment/Readings sub-tabs on the admin Customer page's Pools tab — now live.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F06-01 | Website: approved customer opens My Pool → real pool specs, equipment and water condition; the switcher lists all their pools. | Every step succeeds in the UI, data persists after reload |
| F06-02 | Website: change the pool size in Pool settings → shown as "under review"; change a non-reviewed field → applied immediately. | Every step succeeds in the UI, data persists after reload |
| F06-03 | Admin: correction created via Postman → appears in the corrections list → approve → the pool value is updated on both apps. | Every step succeeds in the UI, data persists after reload |
| F06-04 | Website: documents filter by kind and sort. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E06-01 | Create Pool | Website | Deferred — see Notes |
| E06-02 | List Pools | Admin + Website | UI action sends `GET /pools` with Bearer auth, gets 2xx, UI reflects the result |
| E06-03 | Get Pool Details | Admin + Website | UI action sends `GET /pools/{{poolId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E06-04 | Update Pool | Admin + Website | UI action sends `PATCH /pools/{{poolId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E06-05 | Get Pool Water Condition | Admin + Website | UI action sends `GET /pools/{{poolId}}/water` with Bearer auth, gets 2xx, UI reflects the result |
| E06-06 | List Pool Equipment | Admin + Website | UI action sends `GET /pools/{{poolId}}/equipment` with Bearer auth, gets 2xx, UI reflects the result |
| E06-07 | Add Pool Equipment | Admin | UI action sends `POST /equipment` with Bearer auth, gets 2xx, UI reflects the result |
| E06-08 | Update Pool Equipment | Admin | UI action sends `PATCH /equipment/{{equipmentId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E06-09 | Review Pool Correction | Admin | UI action sends `POST /pool-corrections/{{correctionId}}/review` with Bearer auth, gets 2xx, UI reflects the result |
| E06-10 | List Pool Corrections | Admin | UI action sends `GET /pool-corrections` with Bearer auth, gets 2xx, UI reflects the result |
| E06-11 | List Documents | Website | UI action sends `GET /documents` with Bearer auth, gets 2xx, UI reflects the result |
| E06-12 | Create Document Record | Admin | Deferred — see Notes |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] `POST /equipment` and `PATCH /equipment/:id` allow office roles (tagged `ADMIN?`) → decided yes: added "Add equipment" and a per-row edit (pencil) action to the admin Customer page's Equipment sub-tab. Create sends `type/brand/model/serialNumber/condition/notes`; edit only sends `condition/notes` (status is technician/removal territory, not exposed here).
- [x] Website `deleteEquipmentRecord` → no endpoint; not in the rewritten `MyPoolEquipmentTab` (read-only for customers, matching the backend — only office/technician can modify verified equipment).
- [x] Website `uploadPoolPhotoApi` / `deletePoolPhotoApi` → `POST /uploads` (reused `UploadService` from phase 02's onboarding photos) + `PATCH /pools/:id {photos: [...]}`. Field name confirmed as `photos` from `pools.service.js` `POOL_FIELDS`.
- [x] Website `downloadDocument` → dropped; `DocumentCard`/`DocumentPreviewModal` link/download directly from the document's real `url`.
- [x] No screen creates a `/pools` or `/documents` record directly this phase: pool creation only happens through phase 02's onboarding wizard (`POST /onboarding/pool`, a different endpoint already wired); documents are technician/office-uploaded records with no "create" screen designed yet. Both logged here rather than guessed at — building new creation screens would be a product decision, not a wiring one.
- [x] Pool Settings' "Specifications" chips (pool type / water treatment / surface finish) and "Approximate Volume" field were adjusted: volume is now a number bound to `volumeM3` (was a free-text "48,000 L" string with no backend field), and surface-finish options now match the vocabulary already used in the sign-up review screen (phase 04) instead of the old Figma placeholder list.
- [x] `PoolSettingsHeader`'s pool switcher was hardcoded to two pools ("Main Pool"/"Farm House Pool"); now built from the customer's real `GET /pools` list and hidden entirely when there's only one pool.

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

### CA — customer app (`purepool_main_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

Needs app task 02 and an approved customer with a pool (pending customers may read `/pools*` too). **Screens:** `(tabs)/index` Home pool card, water card and next maintenance; `(main)/pool-detail`; `(main)/my-pools`; `(main)/my-pool-detail`; `(main)/documents`.

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/pools` | Home pool switcher, My pools, service request pool picker (task 10) |
| 2 | ☑ | ☐ | GET | `/pools/{{poolId}}` | Home card (`pool, property, nextVisit` with technician, `latestWater`), My pool detail, Pool detail specs |
| 3 | ☑ | ☐ | GET | `/pools/{{poolId}}/water` | Pool detail status, 4 readings, history chart; ranges for History details (task 09) |
| 4 | ☑ | ☐ | GET | `/pools/{{poolId}}/equipment` | Pool detail equipment with warranty |
| 5 | ☑ | ☐ | GET | `/documents` | Documents list (`?kind=&sort=`) |
| — | | | POST / PATCH | `/pools`, `/pools/{{poolId}}` | Add pool / Edit pool screens to build once [D-01](../need-to-discussion.md#d-01) is answered (owner decision 2026-11-30, [D-09](../need-to-discussion.md#d-09)) |

**Tasks**

- [x] Navigate by pool `_id`, not by name (`my-pools` → `my-pool-detail` passes the name today).
- [x] Water: use `/water` `overall` (`BALANCED / WATCH / ATTENTION / NO_DATA`) and `readings[].status` (`GOOD / WARNING / BAD` + `direction`) for the Optimal / High / Low labels; use the backend ranges, not the hard-coded ones in `poolDetailData.ts` (they differ). Chlorine unit label: [Q-45](../../01-discovery/qa.md).
- [x] Next maintenance time range = `scheduledAt` + `plannedDurationMinutes`. The technician's phone is not returned; hide what the design cannot fill ([D-10](../need-to-discussion.md#d-10)).
- [x] Equipment: `warrantyStatus` `VALID / EXPIRED / UNKNOWN` and `warrantyEndsAt`; "expires in N days" is computed. UNKNOWN uses the existing neutral style.
- [ ] Pool detail "plan" row needs `GET /contracts` (task 07).
- [x] Documents: rows have `title, kind, url, mimeType, createdAt`, **no file size** ([D-10](../need-to-discussion.md#d-10)); "Download" opens `url` (relative `/uploads/...` gets the asset prefix).
- [x] Home date header ("Tuesday, 17 May") from the phone's date.
- [x] Delete `homeData.ts`, `poolDetailData.ts` and the pool mocks in `profile/data.ts`.

**Device test cases:** CA 06-01: Home shows the real pool, last readings and the next visit booked in the admin Schedule; CA 06-02: Pool detail status changes after a technician report is approved (task 09); CA 06-03: a document added in admin (Customer › Pools › Documents) appears in Documents and opens; CA 06-04: a customer with two pools can switch between them.

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) (needs the visit to be IN_PROGRESS, see Notes) | 2026-11-30 | — |

Runs together with TA task 09: the equipment endpoints work **only while the visit is `IN_PROGRESS`** (403 "Active visit required" otherwise).

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/pools?search=` | Pool picker for Request quote (task 07) and Emergency (task 10). Returns only pools with a visit assigned to this technician |
| 2 | ☑ | ☐ | POST | `/equipment` | Add Equipment sheet `{poolId, type, brand, model, serialNumber, warrantyYears}` |
| 3 | ☑ | ☐ | POST | `/equipment/{{equipmentId}}/replace` | Work Done → "Replace" opens the Add Equipment sheet in replace mode (new unit's details) |
| 4 | ☑ | ☐ | PATCH | `/equipment/{{equipmentId}}` | Wired 2026-12-01 (Q-54): status chips `REPAIR_NEEDED` / `REPLACED` and notes on the Work Done equipment rows, sent on step 3 Continue. |
| 5 | ☑ | ☐ | POST | `/pools/{{poolId}}/corrections` | Pool data verification `{visitId, changes}` |

**Tasks**

- [x] The design has free-text "customer name" fields where the backend needs a `poolId`: use the existing input as a search box over `GET /pools?search=` and pick from the results ([D-11](../need-to-discussion.md#d-11) — the design has no result list).
- [x] Add Equipment: types and brands from `/catalog/field` (task 03). "SCAN" (barcode) has no backend; the scanned value would only fill `serialNumber`. A barcode scanner needs a new package, so leave SCAN inert until the owner decides.
- [ ] The meaning of the equipment checkbox in Work Done is unclear (unchecked counts as "replaced" in `serviceVisitStore.ts`). Real replacements go through `POST /equipment/:id/replace`; the report's `equipmentChanges` only records them.
- [x] Pool data verification is **unreachable** (no navigation points to it). Its entry point and the "Bromine" water type (not a backend value) are in [D-11](../need-to-discussion.md#d-11). Changes to type, volume, water and surface go to office review; "no changes" needs no call (the backend answers 422 "No changes").
- [x] Send the backend enum values (`RESIDENTIAL`, `LINER_VINYL`, …), not display text ([Q-47](../../01-discovery/qa.md)).

**Device test cases:** TA 06-01: during an in-progress visit add a pump → Back Office pool drawer › Equipment shows it; TA 06-02: change pool volume in verification → Back Office › Pool details to check lists the correction; TA 06-03: try Add Equipment on a visit that is not started → backend message shown.

### Built 2026-11-30 (CA and TA, `tsc` and `expo lint` pass with 0 errors)

**CA** (`api/poolApi.ts`, `features/pools/poolView.ts`)
- Home: pool card (first photo, name, address), water stats from `latestWater.readings`, Next maintenance (day, month, `scheduledAt` to `scheduledAt + plannedDurationMinutes`, technician name and avatar), header date from the phone. Balance, Recent activity and Quick actions are untouched (tasks 08, 09). A customer with no pool sees "No pool yet…".
- Pool detail (`?poolId=`): overall status, 4 readings with the **backend ranges** (Optimal / High / Low), history chart (last 7 points per tab), specs, equipment with a warranty chip ("Expiring in N days" under 90 days, expired, "No warranty info"). The plan row is removed until task 07.
- My pools / My pool detail: navigate by `_id`, read-only (no add / edit, D-01). Documents: title, date, kind, no size (D-10); download = `Linking.openURL(assetUrl(url))`; a pending customer sees the backend 403 message.
- Deleted: `poolDetailData.ts`, the pool, water and maintenance mocks of `homeData.ts`, `POOLS`, `POOL_DETAIL`, `DOCUMENTS` of `profile/data.ts`.
- Deviations / questions: Home has no pool switcher (the design has none, only the "+ Add Pool" no-op), so Home shows the newest pool ([Q-53](../../01-discovery/qa.md)); "Optimal" is capitalised like "High" and "Low"; some wording is new where the design had none (water status titles, "Not specified", "No readings yet", "No equipment recorded yet"); a water type or surface `OTHER` selects no chip in My pool detail (the design offers fewer options); the pool shape is not shown (no screen has it); a draft pool of an unfinished wizard also appears on Home.

**TA** (`api/poolsApi.ts`, `api/visitsApi.ts`, `features/service-visit/useVisitContext.ts`, `features/quick-action/PoolPicker.tsx`)
- `useVisitContext(jobId)` loads `GET /visits/:id` (visit id, pool id, status, pool, customer, address, equipment) for the Service visit flow; loading / error states with a back button. Step flow, drafts, submit and status changes are unchanged (task 09).
- `PoolPicker` (search box + result rows in the app's own card look, debounced, only pools with a visit assigned to the technician) on Request quote and Emergency; the screens keep the picked `pool._id` for tasks 07 and 10 (their submit is still the old one).
- Add Equipment sheet posts `POST /equipment`; Work Done equipment list now comes from the visit's real equipment (ticks stay local); "Replace" opens the same sheet in replace mode (old type and brand preselected) because the design has no inputs for the new unit and an empty replace call would retire the old unit; step 0 shows the real pool image, customer, address and service note.
- Pool data verification: reachable from a new text link on step 0 ("Pool details not right? Verify pool data", styled like "Need no changes"; the design has no Confirm pool button), prefilled from the visit's pool, sends backend enum values and only the changed fields, no call when nothing changed, toast says whether it went to office review or applied. "Bromine" is omitted (not a backend value, Q-47).
- **Backend rule to know:** equipment add / replace / patch find the active visit by technician + pool + status `IN_PROGRESS` (not by `visitId`). They answer 403 "Active visit required" until the visit is `IN_PROGRESS`, which the app only does in task 09. To test now, set the visit to `IN_PROGRESS` in Postman (`Update Visit Status`, `{"status":"IN_PROGRESS"}`).
- Left: `PATCH /equipment/:id` has no control to hang on ([Q-54](../../01-discovery/qa.md)); the meaning of the Work Done equipment checkbox is still unclear (an unticked box counts as "replaced" in the store).

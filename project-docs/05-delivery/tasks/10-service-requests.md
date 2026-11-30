# Phase 10 — Service Requests

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-24 | — | `05-delivery/reports/10-service-requests.md` (write when done) |

Postman folder **Service Requests**: 12 requests, **11 in scope**, 1 technician-app only (not wired in the web apps; wired in the technician app, see "Mobile apps" below).

## Depends on

Phases 04, 06, 09 (assigning creates a visit).

## Screens and files

**Admin dashboard**

- Requests list + detail (`pure_pool_backoffice_admin_dashboard/src/Components/Requests/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/requests/requestsApi.ts`) → list (`tab=open|scheduled|resolved`, `meta.counts`), detail, assign `{scheduledAt, technicianId?}` (omit = auto-assign), unassign, update status
- Emergencies list + detail (`pure_pool_backoffice_admin_dashboard/src/Components/Emergency/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/emergency/emergencyApi.ts`, old `/problems`) → `GET /incidents` (`tab=open|handling|sorted|emergencies`), detail, dispatch technician, mark as sorted `PATCH /incidents/:id {status:"RESOLVED", note}`
- Emergency banner in the layout → `GET /incidents?tab=emergencies`

**Website**

- Service requests (`pure_pool_backoffice_website/src/service/ServiceRequestService/`, `service-request` page, `RequestServiceModal`) → list `tab=open|scheduled|resolved` (customerStatus), create `{poolId, kind, urgency, description, attachments}` (attachments via `/uploads`), cancel

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | WEB | POST | `/service-requests` | Create Service Request | poolId, kind, urgency, description, attachments |
| 2 | ☑ | ☐ | BOTH | GET | `/service-requests` | List Service Requests |  |
| 3 | ☑ | ☐ | ADMIN | POST | `/service-requests/{{serviceRequestId}}/assign` | Assign Service Request | technicianId, scheduledAt |
| 4 | ☑ | ☐ | ADMIN | PATCH | `/service-requests/{{serviceRequestId}}/status` | Update Service Request Status | status |
| 5 | ☑ | ☐ | BOTH | GET | `/service-requests/{{serviceRequestId}}` | Get Service Request |  |
| 6 | ☑ | ☐ | WEB | POST | `/service-requests/{{serviceRequestId}}/cancel` | Cancel My Service Request | reason |
| 7 | ☑ | ☐ | ADMIN | POST | `/service-requests/{{serviceRequestId}}/unassign` | Cancel Request Assignment | reason |
| 8 | ☑ | ☐ | ADMIN | GET | `/incidents` | List Incidents |  |
| 9 | ☑ | ☐ | ADMIN | PATCH | `/incidents/{{incidentId}}` | Update Incident Status | status |
| 10 | ☑ | ☐ | ADMIN | GET | `/incidents/{{incidentId}}` | Get Incident Details |  |
| 11 | ☑ | ☐ | ADMIN | POST | `/incidents/{{incidentId}}/dispatch` | Send Technician to Incident | technicianId |

**Not wired in the web apps (technician app, see "Mobile apps" below)** — use these Postman requests (or, once its TA track is done, the technician app) to create test data when a screen above needs it:

- POST `/incidents` — Report Incident

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [ ] `POST /incidents` is TECH → create test incidents with Postman `Report Incident` (severity CAUTION|CRITICAL).
- [x] Remove `pure_pool_backoffice_admin_dashboard/src/Components/Requests/data.ts` dummies.
- [x] Types for every request/response, from the Postman example responses (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces.
- [x] Admin `npm run build` and website `npm run lint` + `npm run build` pass.

Built 2026-11-24:

- **Admin dashboard.** Requests list (tabs New/Assigned/In progress/Done/Cancelled off real `status`, counts from `meta.counts`) and detail (status-specific panel, photos, visit summary on Done, link to the visit report). Assign ("Let us auto-assign" or pick a technician, reusing the phase-09 `/visits/technician-suggestions` endpoint with `{poolId, scheduledAt, durationMinutes}`), unassign ("Cancel assignment"), and a new "Cancel this request" action for the New state (`PATCH /status {status:"CANCELLED"}`, with an optional reason) since the backend allows that transition but no screen called it yet. "Reassign" unassigns then reopens the assign modal — the backend only allows `assign` from `NEW`, so there's no single reassign call. Emergency list (tabs Emergencies/Open/Being handled/Sorted off the real `tab` param and `meta.counts`) and detail (Send technician via a new technician-suggestions-backed dispatch modal, Mark as sorted with an optional resolution note). The static per-page `EmergencyBanner` (hardcoded message, and one copy linked to `/admin/emergency/1`) was replaced with one live `LiveEmergencyBanner` in `DashboardLayout`, polling `GET /incidents?tab=emergencies` every 30s and hidden when there are none.
- **Website.** Service Request list/detail/create/cancel rewired off the real `kind`/`urgency`/`customerStatus` enums (previously its own invented set — `equipment_breakdown`, `Submitted`, etc.) using the `get/post` (`apiRequest.ts`) pattern from phases 07/08, not the old commented-`fetchWithAuth` style. The create modal now pulls the customer's real pools (`GET /pools`) instead of a hardcoded list, and uploads photos for real via `POST /uploads` instead of a non-functional dropzone. Added a detail modal (none existed; clicking a card used to reopen the create modal) with a cancel action for `SUBMITTED`/`SCHEDULED` requests.
- **Deferred:** `POST /incidents` (technician-app only, per ADR-0004) — use Postman's `Report Incident` to create emergency test data (CAUTION/CRITICAL severity) before testing the admin Emergency screen and the live banner.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F10-01 | Website: create a request with a photo → admin sees it in Open → assign (auto) → a visit appears on the schedule → the website shows SCHEDULED. | Every step succeeds in the UI, data persists after reload |
| F10-02 | Admin: cancel the assignment → back to Open. Website: cancel my own request. | Every step succeeds in the UI, data persists after reload |
| F10-03 | Extra-visit rule: the first extra visit in a contract year is free; the second creates a pending charge (phase 08 screen). | Every step succeeds in the UI, data persists after reload |
| F10-04 | Admin: a CRITICAL incident from Postman shows in the emergency banner/list → dispatch a technician → mark as sorted. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E10-01 | Create Service Request | Website | UI action sends `POST /service-requests` with Bearer auth, gets 2xx, UI reflects the result |
| E10-02 | List Service Requests | Admin + Website | UI action sends `GET /service-requests` with Bearer auth, gets 2xx, UI reflects the result |
| E10-03 | Assign Service Request | Admin | UI action sends `POST /service-requests/{{serviceRequestId}}/assign` with Bearer auth, gets 2xx, UI reflects the result |
| E10-04 | Update Service Request Status | Admin | UI action sends `PATCH /service-requests/{{serviceRequestId}}/status` with Bearer auth, gets 2xx, UI reflects the result |
| E10-05 | Get Service Request | Admin + Website | UI action sends `GET /service-requests/{{serviceRequestId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E10-06 | Cancel My Service Request | Website | UI action sends `POST /service-requests/{{serviceRequestId}}/cancel` with Bearer auth, gets 2xx, UI reflects the result |
| E10-07 | Cancel Request Assignment | Admin | UI action sends `POST /service-requests/{{serviceRequestId}}/unassign` with Bearer auth, gets 2xx, UI reflects the result |
| E10-08 | List Incidents | Admin | UI action sends `GET /incidents` with Bearer auth, gets 2xx, UI reflects the result |
| E10-09 | Update Incident Status | Admin | UI action sends `PATCH /incidents/{{incidentId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E10-10 | Get Incident Details | Admin | UI action sends `GET /incidents/{{incidentId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E10-11 | Send Technician to Incident | Admin | UI action sends `POST /incidents/{{incidentId}}/dispatch` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Admin `createRequest` → `POST /service-requests` (no role guard). **Wired 2026-11-29** ([D-06](../need-to-discussion.md#d-06)): a "New request" button on the admin Requests page opens `Components/Requests/NewRequestModal.tsx` (search the customer's pool via `GET /pools?search=`, kind, urgency, description). An URGENT/EMERGENCY request also opens an incident on the backend, so the modal says so. No attachments from this form (optional on the API).
- [x] Admin `updateRequest` → wired as `PATCH /service-requests/:id/status {status:"CANCELLED"}` behind a new "Cancel this request" button on the New state (the only transition an office user can trigger directly; `IN_PROGRESS`/`DONE` are reached by the technician's visit lifecycle, not a UI action). `deleteRequest` → no endpoint, dropped (it was only ever imported in commented-out code, never called).
- [x] Admin emergency `createProblem` → no endpoint maps 1:1 (`POST /incidents` is TECH-only); dropped, no screen called it either. `updateProblem` → wired as `PATCH /incidents/:id` (Mark as sorted). `deleteProblem` → no endpoint, dropped (same as above, never called).

**Other decisions:**

- Neither `GET /service-requests` nor `GET /incidents` support a text search on the backend (checked `requests.service.js`) — the mock search boxes on both admin list pages were removed rather than left non-functional (ADR-0006). `GET /incidents` also has no pagination (fixed `limit(100)`, newest first), so the Emergency list has no pager either.
- The admin sidebar's "Emergency" (`1`) and "Requests" (`7`) nav badges are still the hardcoded strings from `admin.route.tsx` predating this task (so is "Quotes" `5`, from phase 07) — wiring nav badges to live counts would mean restructuring `adminRoutes` from a static array into something state-aware, which is bigger than this task's screens. Left as-is; flagged here rather than silently fixed or silently left unmentioned.
- "Reassign" on an `ASSIGNED` request calls `unassign` then opens the same assign modal — the backend's `assign` endpoint only accepts `NEW` requests (409 otherwise), so there is no single "reassign" call to make.


## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

### CA — customer app (`purepool_main_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

Needs app task 06 (pool list) and an approved customer. **Screens:** `(main)/service-request-form`, New service request sheet, Request submitted dialog, `(main)/my-requests`, Home quick actions "Request Service" and "My Request".

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | POST | `/service-requests` | Form → Submit; dialog reference = response `number` |
| 2 | ☑ | ☐ | GET | `/service-requests?tab=open\|scheduled\|resolved` | My requests |
| 3 | ☑ | ☐ | GET | `/service-requests/{{serviceRequestId}}` | **New screen:** Request detail (tap in My requests), decided 2026-11-30 |
| 4 | ☑ | ☐ | POST | `/service-requests/{{serviceRequestId}}/cancel` | **New:** Cancel on the request detail ([D-09](../need-to-discussion.md#d-09)) |

| App | Backend (`createRequest`) |
|---|---|
| Category equipment_breakdown / water_quality_issue / cleaning_request / emergency_maintenance / general_technical_assistance | `kind` `EQUIPMENT / WATER_QUALITY / CLEANING / EMERGENCY / INSPECTION` (general assistance: `INSPECTION` or `OTHER`, [Q-50](../../01-discovery/qa.md)) |
| Urgency Normal / High / Urgent | `NORMAL / HIGH / URGENT` (an `URGENT` urgency or `EMERGENCY` kind also opens an incident and alerts the office) |
| Pool picker (two hard-coded names) | `poolId` from `GET /pools` |
| Description | `description`, required (the form does not check it today) |
| Up to 4 photos ("5 MB" text) | upload first (8 MB limit, 4 per call), `attachments: [url]` (≤ 10) |

**Tasks**

- [x] Map as above; validate the description before submit; show 422 messages.
- [x] My requests badges from `customerStatus`: `SUBMITTED` → submitted, `IN_PROGRESS` → in progress, `COMPLETED` → resolved, `CANCELLED` → cancelled. `SCHEDULED` has no badge in the design: use the in-progress style until [D-09](../need-to-discussion.md#d-09) says otherwise. The resolved tab also holds cancelled requests.
- [x] "Request this service" on History details (task 09) opens this form with the pool filled.
- [x] Delete `serviceRequestData.ts` mocks (keep the category and urgency option lists, which are design).

**Device test cases:** CA 10-01: submit a Normal request with 2 photos → admin Requests › New shows it with photos; the dialog shows the real number; CA 10-02: submit an Urgent one → admin Emergency banner appears; CA 10-03: admin assigns it → My requests shows the new status after refresh; CA 10-04: submit with an empty description → message shown, nothing created.

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

**Screen:** `(main)/report-incident` (`EmergencyScreen.tsx`), from the "+" sheet and from Service details → "Report issue".

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | POST | `/incidents` | Emergency → Submit |

| App | Backend (`reportIncident`) |
|---|---|
| Severity Caution / Critical | `CAUTION` / `CRITICAL` (CAUTION is stored as `HIGH`, Q-31) |
| Emergency type ("Pipe leak" …) | `type` (free text ≤ 120) |
| Description | `description`, required |
| Photos (add is a no-op in the design) | `attachments: [url]` after upload (≤ 10) |
| Customer name (free text) | `poolId` via the task 06 pool picker; `visitId` optional (the backend picks the technician's active visit on that pool) |

**Tasks:** wire the photo picker with the installed `expo-image-picker` (the design already has the add tile); from Service details pass `poolId` and `visitId`; show 422 messages.

**Device test cases:** TA 10-01: report a Critical incident with a photo → admin Emergency list shows it and the office gets the alert; TA 10-02: empty description → message shown.

### Built 2026-11-30 (`tsc` and `expo lint` pass with 0 errors)

**CA** (`api/serviceRequestApi.ts`, `serviceRequestTypes.ts`, `features/service-request/*`, new route `(main)/request-details?requestId=`)
- Form: `POST /service-requests` `{poolId, kind, urgency, description, attachments?}`. Category → kind: equipment_breakdown `EQUIPMENT`, water_quality_issue `WATER_QUALITY`, cleaning_request `CLEANING`, emergency_maintenance `EMERGENCY`, general_technical_assistance `INSPECTION` (default, Q-50). Description trimmed, required, max 8000 (empty: red border and toast, nothing created). Up to 4 photos compressed and uploaded first (4 per call, 8 MB). The "Request submitted" dialog shows the real `number`. The pool picker uses `GET /pools`; the `poolId` route param (History details "Request this service") preselects a pool, else the first pool. The New service request sheet only routes to this form, so there is one submit path.
- My requests: `GET /service-requests?page&limit=20` (no `tab`: the design has no tabs, and no tab returns everything newest first; "Load more", pull-to-refresh). Badges from `customerStatus`: SUBMITTED Submitted, IN_PROGRESS In progress, COMPLETED Resolved, CANCELLED Cancelled, SCHEDULED in-progress colours with the label "Scheduled" (Q-59).
- New Request detail screen (decision D-09): `GET /service-requests/:id` with summary (title, pool, address, badge, urgency, date), cancel reason, description, photos and a Visit card (technician, scheduled / arrived / left, "What was done") when the backend returns them. **Cancel** (`POST .../cancel`, body `{}`, reason optional per the validator, confirm dialog) only while `status` is NEW or ASSIGNED; a backend 409 (technician already on the way) shows as a toast.
- Not shown: technician phone, incident number and severity, report link, `assignedAt`.
- Deleted: `POOLS`, `MY_REQUESTS` mocks (kept `SERVICE_CATEGORIES`, `URGENCY_LEVELS`, `MAX_PHOTOS`).

**TA** (`api/incidentApi.ts`, `EmergencyScreen.tsx`)
- `POST /incidents` `{poolId, severity (CAUTION|CRITICAL), type?, description, attachments?, visitId?}`. The customer-name field is now the real pool picker (`poolId` is required: submit is blocked with a message when none is picked). Route params `poolId`, `poolName`, `visitId` (from Service details "Report issue") preselect the pool; `visitId` is sent only while the picked pool is still the preset one (otherwise the backend picks the technician's active visit). Description required (max 8000), photos optional (up to 10, gallery or camera, thumbnails removable, uploaded first). Success: toast "Emergency Request Submitted. Reference EM-xxxx. The office has been alerted." and back (the old result dialog is no longer used on this screen).

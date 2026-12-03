# Phase 09 — Field Operations

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-24 | — | `05-delivery/reports/09-field-operations.md` (write when done) |

Postman folder **Field Operations**: 23 requests, **19 in scope** (the new report PDF, #19, was added 2026-12-03), 4 technician-app only (not wired in the web apps; wired in the technician app, see "Mobile apps" below).

## Depends on

Phases 05 (technicians), 06 (pools), 08 (paid installation invoice books a job).

## Screens and files

**Admin dashboard**

- Schedule day view (`pure_pool_backoffice_admin_dashboard/src/pages/TodaysWorks/Schedule/SchedulePage.tsx`, `Components/Schedule/`, `redux/features/visits/visitsApi.ts`) → `GET /schedule/board?date=&search=`, auto-assign all (`POST /visits/auto-assign`), full calendar as a popover month-grid (`GET /schedule/calendar?from&to`, new `ScheduleCalendarPopover.tsx`)
- + New job (3 steps) → pool search `GET /pools?search=` (new `getPools` query on `poolsApi.ts`), suggested technician (`GET /visits/technician-suggestions`), `POST /visits`
- Visit drawer (`ScheduleDetailPanel.tsx`, now fetches `GET /visits/:id` itself) → assign/reassign (`AssignJobModal.tsx`), reschedule (`ChangeVisitTimeModal.tsx`; 409 `VISIT_CONFLICT` shows the warning and offers "Save anyway" → retries with `force:true`), cancel (`CancelVisitModal.tsx`, `PATCH …/status {status:"CANCELLED", reasonCode, reason}`), restore (`POST /visits/:id/restore`)
- Overview assign modal (`Components/Overview/AssignModal.tsx`) → rebuilt around the real `POST /visits/:id/assign` + technician-suggestions (was calling non-existent `/admin/jobs/assign` and `/admin/technicians/available`); see Notes — Overview's own list data is still phase 12's job
- Customer page › Set up schedule (new `Components/Customers/SetUpScheduleModal.tsx`, wired into `CustomerOverviewTab.tsx`) → `POST /schedules {poolId, frequency, weekDay, startTime, technicianId, replace}`; `GET /schedules` (checks for an existing active schedule to set `replace`); `POST /schedules/:id/generate` as a "Generate more visits" action once a schedule exists
- Visit reports (`pages/VisitReports/`, `Components/VisitReports/`, `redux/features/visitReports/visitReportsApi.ts`) → list by status tab with real tab counts, details (`readingsTable` with sparklines, real before/after photos), approve/send back (`{approve, reason, issues[]}`, issues mapped from the existing checkbox UI to the real enum), create from office (now starts from a picker of real in-progress visits, not free-text customer/pool/technician fields)

**Website**

- Service history (`pure_pool_backoffice_website/src/components/service-history/`) → rebuilt on `GET /pools/:id` (`getPoolDetails`), reusing the same `IPoolVisit`/`IVisitReportSafe` models and the real `ServiceVisitModal` as My Pool's Service Visit tab, plus a pool switcher when the customer has more than one pool. The mock `ServiceHistoryService` module (never wired to anything real) was deleted.
- My Pool › Service visit tab — already wired from phase 06; this phase fixed a real bug found while reading it (see Notes).

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | BOTH (ADMIN used; website uses `GET /pools/:id` instead, see Notes) | GET | `/visits` | List Visits |  |
| 2 | ☑ | ☐ | ADMIN | POST | `/visits` | Create Visit | poolId, category, urgency, title, scheduledAt, autoAssign, notes |
| 3 | ☑ | ☐ | ADMIN | POST | `/visits/{{visitId}}/assign` | Assign Visit to Technician | technicianId |
| 4 | ☑ | ☐ | ADMIN | POST | `/visits/auto-assign` | Auto-assign Visits | date |
| 5 | ☑ | ☐ | ADMIN | PATCH | `/visits/{{visitId}}/status` | Update Visit Status | status |
| 6 | ☑ | ☐ | ADMIN | GET | `/visits/{{visitId}}` | Get Visit Details |  |
| 7 | ☑ | ☐ | ADMIN | GET | `/visits/technician-suggestions` | Suggest Technicians | query: visitId |
| 8 | ☑ | ☐ | ADMIN | GET | `/schedule/board` | Get Schedule Board | query: date |
| 9 | ☑ | ☐ | ADMIN | GET | `/schedule/calendar` | Get Schedule Calendar | query: from |
| 10 | ☑ | ☐ | ADMIN | PATCH | `/visits/{{visitId}}/reschedule` | Change Visit Time | scheduledAt, force |
| 11 | ☑ | ☐ | ADMIN | POST | `/visits/{{visitId}}/restore` | Undo Visit Cancellation |  |
| 12 | ☑ | ☐ | ADMIN | GET | `/schedules` | List Schedules |  |
| 13 | ☑ | ☐ | ADMIN | POST | `/schedules` | Create Maintenance Schedule | poolId, contractId, frequency, weekDay, startTime |
| 14 | ☑ | ☐ | ADMIN | POST | `/schedules/{{scheduleId}}/generate` | Generate Scheduled Visits | horizonDays |
| 15 | ☑ | ☐ | BOTH (ADMIN used; website uses `GET /pools/:id` instead, see Notes) | GET | `/visit-reports` | List Visit Reports |  |
| 16 | ☑ | ☐ | BOTH (ADMIN used; website uses `GET /pools/:id` instead, see Notes) | GET | `/visit-reports/{{reportId}}` | Get Visit Report Details |  |
| 17 | ☑ | ☐ | ADMIN | POST | `/visit-reports` | Create Report from Office | visitId, beforePhotos, afterPhotos, customerNotes |
| 18 | ☑ | ☐ | ADMIN | POST | `/visit-reports/{{reportId}}/review` | Approve or Return Visit Report | approve |
| 19 | ☑ | ☐ | BOTH (ADMIN: Download PDF on the report page; the customer app has the same button) | GET | `/visit-reports/{{reportId}}/pdf` | Download Visit Report PDF | the office may download any report, a customer only an approved one of their own pool (added 2026-12-03) |

**Not wired in the web apps (technician app, see "Mobile apps" below)** — use these Postman requests (or, once its TA track is done, the technician app) to create test data when a screen above needs it:

- POST `/visits/{{visitId}}/complete-installation` — Complete Physical Installation
- GET `/routes/{{technicianId}}` — Get Technician Route
- POST `/visits/{{visitId}}/report` — Submit Visit Report
- PUT `/visits/{{visitId}}/report/draft` — Save Visit Report Draft

## Tasks

- [x] Visit reports are submitted by the technician app (TECH); "Create Report from Office" covers it from the admin side, picking from the real list of in-progress visits.
- [x] Technician app endpoints in this folder (complete-installation, routes, report, report draft) are not wired — left out of scope, as planned.
- [x] Old `/admin/schedules`, `/admin/visit-reports/*/approve|send-back` → the new real paths (`/schedules`, `/visit-reports/:id/review`).
- [x] Maintenance visits are generated by the backend worker (next 35 days); "+ New job" covers one-off jobs only, `POST /schedules` (auto-generates on creation) and the new "Generate more visits" action (`POST /schedules/:id/generate`) cover the recurring case.
- [x] Unassigned jobs show each visit's `autoAssignReason` in the Schedule's manual queue.
- [x] Full calendar: a new popover month-grid (`ScheduleCalendarPopover.tsx`) showing per-day total/unassigned counts from `GET /schedule/calendar`, not a map/route view — routes/maps stayed out of scope (technician-app only, per the Postman split).
- [x] Types for every request/response, from the backend models/services (admin: `I`-prefixed, exported from `src/types/index.ts` — new `visit.type.ts` replaces the old mock `schedule.type.ts` and `visitReport.type.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces (`Components/Schedule/ScheduleData.ts`, `Components/VisitReports/data.ts`, the mock `ServiceHistoryService` module).
- [x] Admin `npm run build` and website `npm run lint` + `npm run build` pass.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F09-01 | Admin: Schedule shows today's board; create a new job with the suggested technician → appears on the technician's row; auto-assign the unassigned jobs. | Every step succeeds in the UI, data persists after reload |
| F09-02 | Admin: reschedule into a conflict → warning → force → saved; cancel → undo restores it. | Every step succeeds in the UI, data persists after reload |
| F09-03 | Admin: set up a weekly schedule for a customer pool → generate visits → visible in the calendar. | Every step succeeds in the UI, data persists after reload |
| F09-04 | Admin: a report submitted via Postman shows in To check with flags → approve → the website customer sees it in Service history; send back another with issues. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E09-01 | List Visits | Admin | UI action sends `GET /visits` with Bearer auth, gets 2xx, UI reflects the result (website has no screen calling this directly — see Notes) |
| E09-02 | Create Visit | Admin | UI action sends `POST /visits` with Bearer auth, gets 2xx, UI reflects the result |
| E09-03 | Assign Visit to Technician | Admin | UI action sends `POST /visits/{{visitId}}/assign` with Bearer auth, gets 2xx, UI reflects the result |
| E09-04 | Auto-assign Visits | Admin | UI action sends `POST /visits/auto-assign` with Bearer auth, gets 2xx, UI reflects the result |
| E09-05 | Update Visit Status | Admin | UI action sends `PATCH /visits/{{visitId}}/status` with Bearer auth, gets 2xx, UI reflects the result |
| E09-06 | Get Visit Details | Admin | UI action sends `GET /visits/{{visitId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E09-07 | Suggest Technicians | Admin | UI action sends `GET /visits/technician-suggestions` with Bearer auth, gets 2xx, UI reflects the result |
| E09-08 | Get Schedule Board | Admin | UI action sends `GET /schedule/board` with Bearer auth, gets 2xx, UI reflects the result |
| E09-09 | Get Schedule Calendar | Admin | UI action sends `GET /schedule/calendar` with Bearer auth, gets 2xx, UI reflects the result |
| E09-10 | Change Visit Time | Admin | UI action sends `PATCH /visits/{{visitId}}/reschedule` with Bearer auth, gets 2xx, UI reflects the result |
| E09-11 | Undo Visit Cancellation | Admin | UI action sends `POST /visits/{{visitId}}/restore` with Bearer auth, gets 2xx, UI reflects the result |
| E09-12 | List Schedules | Admin | UI action sends `GET /schedules` with Bearer auth, gets 2xx, UI reflects the result |
| E09-13 | Create Maintenance Schedule | Admin | UI action sends `POST /schedules` with Bearer auth, gets 2xx, UI reflects the result |
| E09-14 | Generate Scheduled Visits | Admin | UI action sends `POST /schedules/{{scheduleId}}/generate` with Bearer auth, gets 2xx, UI reflects the result |
| E09-15 | List Visit Reports | Admin | UI action sends `GET /visit-reports` with Bearer auth, gets 2xx, UI reflects the result (website has no screen calling this directly — see Notes) |
| E09-16 | Get Visit Report Details | Admin | UI action sends `GET /visit-reports/{{reportId}}` with Bearer auth, gets 2xx, UI reflects the result (website has no screen calling this directly — see Notes) |
| E09-17 | Create Report from Office | Admin | UI action sends `POST /visit-reports` with Bearer auth, gets 2xx, UI reflects the result |
| E09-18 | Approve or Return Visit Report | Admin | UI action sends `POST /visit-reports/{{reportId}}/review` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23, resolved 2026-11-24):

- [x] Admin `updateSchedule`, `deleteSchedule` → no endpoints; removed. Editing re-creates with `POST /schedules {…, replace:true}` (the "Edit schedule" button re-opens the same Set up schedule modal); cancelling an individual visit uses `PATCH /visits/:id/status`, not deleting a schedule.
- [x] Admin `updateVisitReport`, `deleteVisitReport` → no endpoints; removed `EditVisitReportModal.tsx` and the list page's dead delete-confirm plumbing (it was rendered but had no trigger button anyway). Review (approve/send back) is the only real way to change a submitted report.
- [x] Admin overview `assignJob` (`/admin/jobs/assign`, `/admin/technicians/available`) → `POST /visits/:id/assign` + `GET /visits/technician-suggestions`, both now in `visitsApi.ts`. `Components/Overview/AssignModal.tsx` takes a real `visitId` and calls them for real; `overviewApi.ts` no longer defines the two fake endpoints.
- [x] Website `exportServiceHistoryPdf`, `deleteServiceHistoryRecord` → deleted along with the whole mock `ServiceHistoryService` module; neither had a real backend counterpart and neither had a UI button calling it.
- [x] `GET /visits` has no role guard (tagged BOTH), but the website never needed it directly: both My Pool's Service Visit tab and the rebuilt Service History page get their visits from `GET /pools/:id` (`visits` + `readings`), which is the same pattern phase 06 already established. No separate "upcoming visits" screen exists that would need the raw endpoint, so it stays admin-only in practice.

**Decisions made while building (2026-11-24):**

- **Overview's AssignModal is wired, but Overview itself still isn't.** `OverviewPage.tsx`'s stat cards / attention list / team list are phase 12's (Administration/dashboard) job — `GET /admin/overview` doesn't exist on the backend either (the real route is `GET /dashboard/overview`, untouched here). This phase only fixed the *assign* flow inside that page: it now needs a real `visitId`, which the still-dummy attention-list data fakes with a placeholder ObjectId-shaped string and a comment explaining why. The modal itself will work correctly once phase 12 supplies a real id.
- **Two "AssignJobModal"s now exist on purpose.** `Components/Schedule/AssignJobModal.tsx` is the real one (real `IVisit`, real suggestions, real assign). The Requests feature (`pages/TodaysWorks/Requests/*`, phase 10's territory, still 100% mock) imported the same file for its own unrelated mock "assign a service request" flow; rewiring that file would have broken Requests without actually fixing it (service requests aren't Visits, so there's nothing real to assign yet). Moved the old mock implementation verbatim to `Components/Requests/AssignJobModal.tsx` so Requests keeps working exactly as before, and Schedule's version is real-only.
- **Dropped `VisitMenu`'s dropdown, kept only `EyeBtn`.** The row "⋮" dropdown's actions (Reassign, Change the time, Call the customer, See the pool, …) were almost all stubs that just reopened the detail view, and the component was already imported only for `EyeBtn` — the dropdown itself was never rendered anywhere. The real detail panel (`ScheduleDetailPanel.tsx`) already exposes Reassign / Change time / Cancel / Restore as its footer actions, so there was nothing left for the dropdown to add.
- **Deleted the separate "visit report" page/route** (`pages/TodaysWorks/Schedule/ScheduleDetailView.tsx`, `/admin/schedule/:id`, `InlineReportView.tsx`). It duplicated the dedicated, richer Visit Reports detail page (`/admin/visit-reports/:id` — sparkline history, flags, queue position) with a thinner version keyed by visit id instead of report id. `ScheduleDetailPanel`'s "See full report →" button now fetches the visit (which embeds its report's `_id`) and navigates straight to the real report detail page.
- **"Full calendar" is a popover month-grid, not a map.** `GET /schedule/calendar` returns per-day counts (total/done/unassigned), not geolocated routes — a new `ScheduleCalendarPopover.tsx` renders a small custom month grid (green dot = fully assigned day, amber dot = has unassigned jobs) that replaces the single-date-only picker's "Full calendar" button; clicking a day jumps the board to it. Route/map rendering (`GET /routes/:technicianId`) stays technician-app-only, per scope.
- **Create Visit Report starts from a real visit, not free text.** The old mock form let the office type any customer/pool/technician name. The backend's `officeCreateReport` actually requires an existing, assigned, `IN_PROGRESS` `Visit` — so the rebuilt modal's first step lists real in-progress visits (`GET /visits?status=IN_PROGRESS`) to pick from, then collects readings/photos/checklist/notes for that specific visit.
- **No free-text search on the Schedule board** — `search` is now a real server-side param on `GET /schedule/board` (the backend already matched it against customer/pool/technician names), replacing the old client-only filter over mock data.
- Fixed a real bug found while reading `MyPoolServiceVisitTab.tsx` (phase 06): its Status column always rendered "Completed" regardless of the visit's actual status, so a `SUBMITTED` (not yet office-approved) visit looked indistinguishable from an approved one. Now shows "Awaiting approval" for `SUBMITTED`.
- Service Requests → Visit linking (the office "create a job from this request" flow, `requestsToSchedule` shown read-only in the Schedule board's unassigned queue) is phase 10's territory and stays unwired here, as planned.

Both apps' static gates pass (admin `npm run build`; website `npm run lint` + `npm run build`). Awaiting the owner's manual browser run before this is marked Done.

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

This folder is the heart of the technician app: ADR-0004 kept its four `TECH` endpoints out of the web apps, and they are wired here, in the technician app only.

### CA — customer app (`purepool_main_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

Needs approved reports (customers see only `APPROVED` ones). **Screens:** `(tabs)/history`, `(main)/history-details`, Home "Recent activity".

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/visit-reports` | History list (month groups built on the phone), Home recent activity (`?limit=3`) |
| 2 | ☑ | ☐ | GET | `/visit-reports/{{reportId}}` | History details (`customerReport`) |
| 3 | ☑ | ☐ | GET | `/visit-reports/{{reportId}}/pdf` | History details → Download report (Q-44) |

**Tasks**

- [x] List rows give `date, technicianName, technicianTitle, poolName, ph, chlorine, alkalinity, temperature, photoCount`. "Water Optimal" is computed from the ranges of `GET /pools/:id/water` (task 06). No technician avatar in the list.
- [x] Details give `waterReadings, beforePhotos, afterPhotos, checklist, chemicals{name,quantity,unit}, parts, customerNotes, durationMinutes, approvedAt`. Take technician name, title and date from the list row (pass them with the report id). The design also shows a technician photo, arrival and departure times, a chemical description and a "Recommendation" — **the backend does not return these** ([D-10](../need-to-discussion.md#d-10)).
- [x] "Download Report" has no endpoint (no report PDF) and "Request this service" was a Flutter TODO: Request this service opens the service request form (task 10) with the pool filled; Download Report stays hidden until D-10 is answered.
- [x] Delete `history/data.ts` and the `homeData.ts` activity mock.

**Device test cases:** CA 09-01: a report approved in Back Office appears in History with the same readings and photos; CA 09-02: a report still "to check" does not appear; CA 09-03: History details before/after photos open full screen.

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

Needs TA tasks 02, 03 and 05. **Screens:** `(tabs)/schedule`, `(main)/my-works`, `(main)/service-details`, `(main)/service-visit` (7 steps + Add Chemical / Part / Equipment sheets), Service submitted dialog.

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/schedule/calendar?from&to` | Schedule month grid (per-day `total, done, unassigned`; send the first and last grid cells, Sunday-first) |
| 2 | ☑ | ☐ | GET | `/routes/{{technicianId}}?date=` | Schedule day list (`[{sequence, visit}]`); id = `/auth/me` `id` |
| 3 | ☑ | ☐ | GET | `/visits?status=SUBMITTED,COMPLETED` | My Works (newest first, paginated) |
| 4 | ☑ | ☐ | GET | `/visits/{{visitId}}` | Service details (upcoming and completed), visit flow header |
| 5 | ☑ | ☐ | PATCH | `/visits/{{visitId}}/status` | `EN_ROUTE` / `IN_PROGRESS` (hook points: [Q-41](../../01-discovery/qa.md)) |
| 6 | ☑ | ☐ | PUT | `/visits/{{visitId}}/report/draft` | Save after each step |
| 7 | ☑ | ☐ | POST | `/visits/{{visitId}}/report` | Review & complete → Submit (visit becomes `SUBMITTED`, returns `flags[]`) |
| 8 | ☑ | ☐ | POST | `/visits/{{visitId}}/complete-installation` | Installation visits only, after the report ([D-11](../need-to-discussion.md#d-11): no step in the design) |

**Service details mapping (`GET /visits/:id`):** customer `customerId.{name, phone, avatarUrl}`; address `poolId.propertyId.{address, city, postalCode}`; Navigate `propertyId.location {lat,lng}`; pool `poolId.{name, poolType, volumeM3, length, width, depth, waterType, surfaceType, photos}`; last visit `lastVisit{date, technician, readings}`; equipment list with `warrantyStatus`; internal note `officeNote`; completed view: Arrived / Left = `startedAt` / `fieldCompletedAt`, chemistry, photos and tasks from `report`.

**Visit flow mapping (store → report)**

| `serviceVisitStore.ts` | Backend | Note |
|---|---|---|
| `beforePhotos`, `afterPhotos` (local URIs) | `[{url}]`, **min 1 each to submit**; fewer than policy `minPhotosEach` (2) only raises a `FEW_PHOTOS` flag | upload first (`POST /uploads`, 4 per call). The design says "Take photos" but opens the gallery; camera would use the installed `expo-image-picker` |
| `ph, chlorine, alkalinity, temperature` | `waterReadings[{name, value, unit}]` | "Last:" values from `/visits/:id` `lastVisit`; the alkalinity "Last" copies chlorine today (bug) |
| `tasks[{label, checked}]` | `checklist[{task, done}]` | tasks from `/catalog/field` |
| `chemicals[{name, quantityKg}]` | `chemicals[{catalogItemId, name, quantity, unit, reason?}]` | over the allowance a `reason` is required (422 otherwise); **no reason input in the design** ([D-11](../need-to-discussion.md#d-11)) |
| `parts[{name, info, quantity}]` | `parts[{catalogItemId, name, quantity, unit}]` | `info` has no field |
| `equipmentSection` | `equipmentChanges[]` + the live `/equipment*` calls of task 06 | |
| `customerNote` / `officeNote` | `customerNotes` / `internalNotes` | rename |
| Step 0 pool image, customer, address, service note | `/visits/:id` | all hard-coded today |

**Tasks**

- [x] Status: drafts and equipment writes need `IN_PROGRESS`. Proposed (Q-41): "Start Service" → `EN_ROUTE` (the customer is notified), "Confirm Arrival" → `IN_PROGRESS`. Never PATCH `SUBMITTED`; the report does that.
- [x] Save a draft after every step; on reopen, rebuild the store from the draft (`/visits/:id` `report`).
- [x] The on-screen timer is local and resets; use `startedAt` from the visit.
- [x] Review step: show the returned `flags[]` in the submitted dialog only if the design allows ([D-11](../need-to-discussion.md#d-11)); otherwise just close to the tabs as today.
- [x] Schedule: replace the hard-coded Aug 2026 dates; tapping a visit opens Service details (no-op today). My Works tap opens the completed Service details.
- [x] Call and Navigate use `Linking` (`tel:` and a maps URL with lat/lng); "Report issue" opens the Emergency screen with the pool filled (task 10).
- [x] Times are UTC ISO; show them in the company time zone (Q-29).
- [x] Delete `schedule/data.ts`, `service-visit/details/data.ts`, the store's dummy lists and `MyWorksScreen` mocks.

**Device test cases**

| ID | Scenario | Expected |
|---|---|---|
| TA 09-01 | Admin books a visit for tomorrow → Schedule › tomorrow | The visit is listed; the month grid shows a count on that day |
| TA 09-02 | Open today's visit → Start → Confirm arrival | Admin Schedule shows En route, then In progress; the customer gets the en-route notice |
| TA 09-03 | Do all 7 steps with 2 before / 2 after photos, readings, 2 tasks, 1 chemical; close the app at step 4 and reopen | Draft restored at step 4 |
| TA 09-04 | Submit | Dialog shown; admin Visit reports › To check lists it with the same data and any flags; after approval the customer sees it (CA 09-01) |
| TA 09-05 | Try to submit with no after photo | Backend message shown, nothing submitted |
| TA 09-06 | Installation visit: submit, then complete installation | Contract's maintenance visits start being generated (admin Schedule) |
| TA 09-07 | My Works | Shows the submitted visit; tapping it opens the completed details |

### Built 2026-11-30 (`tsc` and `expo lint` pass with 0 errors)

**CA, History** (`api/visitReportApi.ts`, `visitReportTypes.ts`, `features/history/*`)
- `GET /visit-reports` (no query, backend default limit 100, no paging) in History: re-sorted by visit date and grouped by month on the phone; Home "Recent activity" uses `?limit=3`, "View All" opens History. The customer list row uses `id` (not `_id`), `poolId` is a plain string; date = `scheduledAt`, else `approvedAt`, else `updatedAt`.
- Water summary ("Water Optimal") is computed on the phone with the backend's `evaluateReading` rule against `GET /pools/:id/water` ranges: all GOOD "Water Optimal", any WARNING "Water Needs Watching", any BAD "Water Needs Attention" (wording for the non-optimal cases is my default, see Q-57).
- `GET /visit-reports/:id` in History details (route params `id, poolId, poolName, technicianName, technicianTitle, date`): readings with range bars (pH, chlorine, alkalinity, temperature), Work Performed = done checklist items, Chemicals Added `name quantity unit`, notes = `customerNotes`, technician title plus duration, before/after slider and a full-screen `PhotoViewer` (swipe, counter). "Request this service" opens the service request form with `poolId`.
- Hidden (D-10 gap list): technician photo, arrival/departure times, chemical description, "Recommend Actions", "Download Report"; `parts` and `approvedAt` are returned but have no place in the design.
- Deleted: `history/data.ts`, the `recentActivity` mock.

**TA, visit flow** (`api/visitsApi.ts`, `types.ts`, `features/schedule`, `features/service-visit/*`, `MyWorksScreen`)
- Schedule: `GET /schedule/calendar` (first and last cell of the Sunday-first grid) and `GET /routes/:technicianId?date=` (id from `/auth/me`). A day with visits shows a **dot** (the Flutter design's own `SHOW_VISIT_DOTS` flag, turned on; the design shows no count, Q-58). Tapping a visit opens Service details.
- My Works: `GET /visits?status=SUBMITTED,COMPLETED&sort=desc&page&limit=20`, scroll paging, pull-to-refresh; a row opens the completed Service details.
- Service details: the real visit status decides the view (not the route param). SUBMITTED / COMPLETED show the completed view (Arrived/Left = `startedAt`/`fieldCompletedAt`, chemistry, first photos, chemicals, parts, done tasks from `report`); SCHEDULED / ASSIGNED / EN_ROUTE / IN_PROGRESS show the upcoming view with "Start Service"; CANCELLED / MISSED show it without actions. Customer, address, Navigate (Google Maps link from lat/lng, else the address) and Call (`tel:`), pool specification, last visit, equipment with a Valid / Expired badge, office note. Small additions: a "Report sent back" card with `report.returnReason`; **Complete Installation** (D-11) as a bottom-bar button for `INSTALLATION` visits that are SUBMITTED/COMPLETED without `installationCompletedAt` (confirmation, 409 message shown when no paid installation contract is linked). "Report issue" opens `/(main)/report-incident` with `poolId, poolName, visitId`.
- Status (Q-41 default): "Start Service" → `EN_ROUTE` (only from ASSIGNED/SCHEDULED), "Confirm Arrival" → `IN_PROGRESS` (skipped when already there). `SUBMITTED` is never sent.
- Visit flow: the readings step uses the catalog's `waterRanges` (units and labels from the backend; chlorine unit is `ppm`, Q-45), "Last:" values from `lastValues` (alkalinity bug fixed), initial value = draft, else newest previous, else middle of the good band. Tasks from `catalog.checklist`. Chemicals and parts carry `catalogItemId`; "Something else" keeps the chosen unit. Equipment adds/replacements are also sent as `equipmentChanges[]` (the ticking checkbox is not persisted, Q-54). Photos upload first (4 per call) and the server URLs are kept so a retry never re-uploads. A draft is saved on Continue of steps 1 to 5 (`PUT .../report/draft`), "Complete Service" sends `POST .../report`. Draft restore: a fresh `GET /visits/:id` first, then the store is built from `report` (DRAFT or SENT_BACK); the resume step is derived from what is filled (the draft has no step number). Timer counts from `startedAt`. Back goes to the previous step (header and Android).
- Submitted dialog lists `flags[].message` in a small amber box only when the backend returns flags.
- No reason input for chemicals over the allowance (D-11): the backend's 422 "Reason required for excess chemicals" is shown as an error and the technician cannot submit until a reason field is added (small follow-up, the data model already carries `reason`).
- Times are shown in the phone's time zone (no company time zone exists in the app, Q-29); calendar and day queries send plain dates, which the backend reads in the company zone.
- Deleted: `schedule/data.ts`, `service-visit/details/data.ts`, the store's dummy lists, the `MyWorksScreen` mocks.

# Phase 05 — Team

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-23 | — | `05-delivery/reports/05-team.md` (write when done) |

Postman folder **Team**: 14 requests, **12 in scope**, 2 technician-app only (not wired in the web apps; wired in the technician app, see "Mobile apps" below).

## Depends on

Phase 01. Before Field Operations (assigning visits needs technicians).

## Screens and files

**Admin dashboard**

- Settings › Staff (`pure_pool_backoffice_admin_dashboard/src/pages/Staff/`, `pure_pool_backoffice_admin_dashboard/src/Components/Staff/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/staff/staffApi.ts`) → list, invite, update
- Technicians list + page (`pure_pool_backoffice_admin_dashboard/src/pages/Technicians/`, `pure_pool_backoffice_admin_dashboard/src/Components/Technicians/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/technicians/techniciansApi.ts`) → list (`area`, `workingToday`), create, update, details (weekDays), availability-impact, (un)availability, remove
- Accept-invite page (new public admin route) for invited staff to set their password. The invite email currently contains a raw 48-hour token, not a link ([blocker B-02](../blockers.md), [Q-08](../../01-discovery/qa.md)); staff passwords need ≥ 12 characters (Q-35).

**Website**

- —

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | ADMIN | POST | `/staff/accept-invite` (no auth) | Accept Staff Invitation | token, password — new page `/staff/accept-invite` (none existed) |
| 2 | ☑ | ☐ | ADMIN | GET | `/staff` | List Office Staff |  |
| 3 | ☑ | ☐ | ADMIN | POST | `/staff/invite` | Invite Office Staff | name, email, phone, role |
| 4 | ☑ | ☐ | ADMIN | PATCH | `/staff/{{staffId}}` | Update Office Staff | name, phone, role, accountStatus (Suspend/Reinstate replaces the old delete action) |
| 5 | ☑ | ☐ | ADMIN | GET | `/technicians` | List Technicians | area, search |
| 6 | ☑ | ☐ | ADMIN | POST | `/technicians` | Create Technician | name, email, phone, specialties, area, notes, startDate, employeeCode |
| 7 | ☑ | ☐ | ADMIN | PATCH | `/technicians/{{technicianProfileId}}` | Update Technician Profile | name, email, phone, specialties, area, notes, employeeCode |
| 8 | ☑ | ☐ | ADMIN | GET | `/technicians/{{technicianProfileId}}` | Get Technician Details |  |
| 9 | ☑ | ☐ | ADMIN | GET | `/technicians/{{technicianProfileId}}/availability-impact` | Check Availability Impact | query: from, to (fetched live inside Mark-not-available and Remove modals) |
| 10 | ☑ | ☐ | ADMIN | POST | `/technicians/{{technicianProfileId}}/unavailability` | Mark Technician Not Available | from, to, kind, action |
| 11 | ☑ | ☐ | ADMIN | DELETE | `/technicians/{{technicianProfileId}}/unavailability` | Mark Technician Available |  |
| 12 | ☑ | ☐ | ADMIN | POST | `/technicians/{{technicianProfileId}}/remove` | Remove Technician from Team | action |

**Not wired in the web apps (technician app, see "Mobile apps" below)** — use these Postman requests (or, once its TA track is done, the technician app) to create test data when a screen above needs it:

- GET `/technician/home` — Get Technician Home
- POST `/technician/location` — Share Technician Location

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] Mark-not-available modal: calls `availability-impact` live (refetches as the from/until dates change) and shows the affected visit count, then `POST …/unavailability`.
- [x] Technician ids: types keep `profile._id` (technicianProfileId, used by all `/technicians/*` endpoints) separate from `profile.userId._id` (the user id visits use).
- [x] Deleted `pure_pool_backoffice_admin_dashboard/src/Components/Staff/data.ts` and `pure_pool_backoffice_admin_dashboard/src/Components/Technicians/data.ts`.
- [x] Types for every request/response, from the real backend models/services (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces.
- [x] Admin `npm run build` passes. No website screen in this task's scope.
- [x] Built the accept-invite page (`/staff/accept-invite`, admin `src/pages/Auth/AcceptInvite.tsx`) since none existed — the invite email still sends a raw token (not a link, see Notes/[blocker B-02](../blockers.md)), so the page has a field to paste it.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F05-01 | Admin: invite a BACK_OFFICE staff member → accept the invite (token from the email/console) → log in as them → office pages work, admin-only actions are refused. | Every step succeeds in the UI, data persists after reload |
| F05-02 | Admin: create a technician → shows in the list; edit the employee code; mark not available (see the impact), then available; remove from the team. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E05-01 | Accept Staff Invitation | Admin | UI action sends `POST /staff/accept-invite` without auth, gets 2xx, UI reflects the result |
| E05-02 | List Office Staff | Admin | UI action sends `GET /staff` with Bearer auth, gets 2xx, UI reflects the result |
| E05-03 | Invite Office Staff | Admin | UI action sends `POST /staff/invite` with Bearer auth, gets 2xx, UI reflects the result |
| E05-04 | Update Office Staff | Admin | UI action sends `PATCH /staff/{{staffId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E05-05 | List Technicians | Admin | UI action sends `GET /technicians` with Bearer auth, gets 2xx, UI reflects the result |
| E05-06 | Create Technician | Admin | UI action sends `POST /technicians` with Bearer auth, gets 2xx, UI reflects the result |
| E05-07 | Update Technician Profile | Admin | UI action sends `PATCH /technicians/{{technicianProfileId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E05-08 | Get Technician Details | Admin | UI action sends `GET /technicians/{{technicianProfileId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E05-09 | Check Availability Impact | Admin | UI action sends `GET /technicians/{{technicianProfileId}}/availability-impact` with Bearer auth, gets 2xx, UI reflects the result |
| E05-10 | Mark Technician Not Available | Admin | UI action sends `POST /technicians/{{technicianProfileId}}/unavailability` with Bearer auth, gets 2xx, UI reflects the result |
| E05-11 | Mark Technician Available | Admin | UI action sends `DELETE /technicians/{{technicianProfileId}}/unavailability` with Bearer auth, gets 2xx, UI reflects the result |
| E05-12 | Remove Technician from Team | Admin | UI action sends `POST /technicians/{{technicianProfileId}}/remove` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Admin `getStaffById` → no endpoint; the row from `GET /staff` is used directly (no separate staff detail page existed).
- [x] Admin `deleteStaff` → no endpoint. `PATCH /staff/:id {accountStatus: 'SUSPENDED'}` deactivates (session revoked via `tokenVersion`); the dropdown action is now "Suspend member" / "Reinstate" instead of "Remove member". The ADMIN role can't be suspended or edited from this screen (`updateStaff` 403s on admin changes), so its row's menu is disabled.
- [x] Admin `deleteTechnician` → `POST /technicians/:id/remove {action}`. Added a checkbox (default on) for whether to try reassigning their booked visits, instead of silently always reassigning or always leaving unassigned.
- [x] Edit staff: the old form also edited email, but `PATCH /staff/:id` has no email field — the modal now shows the email read-only with a short note.
- [x] Technician area: the backend field (`area: String`) has no fixed list, so the create/edit forms use a free-text input instead of the old hardcoded `TECHNICIAN_AREAS` select; the list page's area filter still offers a dropdown, built from the real `meta.areas` the backend returns.
- [x] "View report" links on the Today/Recent visits tabs were dropped: `GET /technicians/:id` doesn't return a `VisitReport` id per visit (only `Visit` rows), and resolving that link is Field Operations' (phase 09) territory.

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

### CA — customer app

Nothing in this folder.

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) (home; location heartbeat waits for Q-39) | 2026-11-30 | — |

Needs app tasks 01–02 and a technician with visits today (admin Schedule, task 09 web).

**Screen:** `(tabs)/index` Home (`src/features/home/HomeScreen.tsx`, `data.ts`).

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/technician/home` | Home: date, greeting, in-progress card, Up next, Completed, counts |
| 2 | ☑ | ☐ | POST | `/technician/location` | Wired 2026-12-01 (Q-39): foreground heartbeat every 60 s while a visit is ASSIGNED, EN_ROUTE or IN_PROGRESS (`features/realtime/useLocationHeartbeat`, `expo-location`). |

Response: `{date, greetingName, inProgress, upNext[], completed[], counts{total, done, unreadNotifications, reportsSentBack}, pools}`; visits come with pool (name, photos, address, location) and customer (name, phone, avatarUrl).

**Tasks**

- [x] Replace `HOME_DATA`. The avatar comes from `/auth/me` (home does not return it). Date label and "Morning, <name>" are built on the phone.
- [x] `inProgress` also includes `EN_ROUTE` visits, while the card always says "IN PROGRESS": show the label for the real status with the existing badge style.
- [x] "Weekly maintenance" is hard-coded; the visit has `type`, `category` and `title` but no frequency. Show `title` (or the type label) until the owner says otherwise ([D-11](../need-to-discussion.md#d-11)).
- [x] Cards open Service details with the real visit `_id` and status (today a fake `jobId`).
- [ ] `completed[]` holds both `SUBMITTED` and `COMPLETED` visits; `counts.reportsSentBack` > 0 has no place in the design ([D-11](../need-to-discussion.md#d-11)).
- [ ] Location heartbeat: only if Q-39 says yes. It needs `expo-location` (new package) and a permission prompt. Today it feeds only the office's "Today's team" and the distance in technician suggestions; auto-assignment does not use it.

**Device test cases:** TA 05-01: admin assigns two visits for today to the technician → Home shows them under Up next with the right customer and address; TA 05-02: a submitted visit moves to Completed and the count updates after pull-to-refresh.

### Built 2026-11-30

- Home reads `GET /technician/home` (`api/technicianApi.ts`, `home/visit.ts` for the labels): greeting and date from the phone clock, real status label (EN ROUTE / IN PROGRESS), first pool photo or a grey box, visit `title` or the type label instead of "Weekly maintenance", cards open Service details with the real visit `_id` (that screen is wired in task 09), pull-to-refresh and refetch when the tab regains focus, loading / error / "no visits today" states. The Home design has no avatar, so none is shown. `home/data.ts` deleted.
- Not built: `counts.reportsSentBack` (no place in the design, D-11) and the location heartbeat (Q-39, needs `expo-location`).

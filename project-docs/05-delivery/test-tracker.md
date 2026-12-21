# Test tracker: all 160 endpoints, two kinds of check

Created 2026-12-03. **Since 2026-12-05 the owner tests by business flow: [owner-flow-tests.md](owner-flow-tests.md)** (each flow lists the rows below that it covers). One row per endpoint of the Postman contract (generated from [endpoints.md](endpoints.md); the backend has the same 160 routes). Tasks are in the order they are tested.

## The two checkboxes

| Column | Who marks it | What it means |
|---|---|---|
| **Claude API** | Claude, after running it | Claude called the endpoint over HTTP against the local backend and checked the status code, the `{success, data}` envelope, one invalid input (422/400) and the wrong-role or logged-out answer (401/403) where it applies. **No browser, no phone**. A failure is written in the Notes column or in [blockers.md](blockers.md). |
| **Owner manual** | The owner, by hand | The owner used the screen (Admin `localhost:5173`, Website `localhost:3000`, Customer app, Technician app) and the result was right, including what the screen shows. Claude ticks it only from what the owner reports (ADR-0005). |

`☐` = not done, `☑` = done, `◐` = Claude ran everything it can (status, validation, role) but the success path needs something only the owner has (an emailed code, a phone, a card), `✗` = failed (see Notes). A task is **Done** only when every row has the owner column ticked and its report is written.

**What Claude's check cannot cover:** how a screen looks or behaves, the phone apps, emails landing in an inbox, a Stripe test card, the technician's GPS, the Socket.IO live updates, file pickers. Those stay in the owner column. Claude's check creates test records in the local development database (names start with `QA `, emails end in `@qa.invalid`).

## Count

| Task | Endpoints | Claude API ☑ | Owner manual ☑ |
|---|---|---|---|
| [01 Authentication](#task-01) | 10 | 7 (+3 partial) | 10 |
| [02 User](#task-02) | 12 | 12 | 12 |
| [03 Catalog](#task-03) | 10 | 9 (+1 partial) | 1 |
| [04 Customers](#task-04) | 15 | 15 | 7 |
| [05 Team](#task-05) | 14 | 11 (+3 partial) | 1 |
| [06 Pools](#task-06) | 14 | 14 | 11 |
| [07 Sales](#task-07) | 20 | 20 | 16 |
| [08 Billing](#task-08) | 16 | 15 (+1 partial) | 16 |
| [09 Field Operations](#task-09) | 23 | 23 | 15 |
| [10 Service Requests](#task-10) | 12 | 12 | 12 |
| [11 Support & AI](#task-11) | 8 | 8 | 8 |
| [12 Administration](#task-12) | 6 | 6 | 2 |
| **Total** | **160** | 152 (+8 partial) | 111 |

Update this count when you tick rows. The foundation task (00) has no endpoint of its own; its cases are F00-01 to F00-08 in [tasks/00-foundation.md](tasks/00-foundation.md) and are covered by the Task 01 checklist.

**Postman only (no screen in any app, by decision):** `POST /properties`, `GET /properties`, `POST /pools`, `POST /quotes/:id/send`. Claude's API check is the only automated check for these; the owner column means the owner ran the request in Postman.

<a id="task-01"></a>
## Task 01 · Authentication (10)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | POST | `/auth/register` | Register Customer (no auth) | Website + CA | ☑ | ☑ | 2026-12-03: 201 with tokens and `nextStep: VERIFY_EMAIL`; 10-char password and missing name give 422; same email gives 409. One first call took over 20 s (SMTP warm-up), later ones 4 to 5 s. 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 2 | POST | `/auth/login` | Sign In (no auth) | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03: 200, wrong password and unknown email give the same 401 text, missing password 422; an unverified account can sign in (state `PENDING_REVIEW`). 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 3 | POST | `/auth/refresh` | Refresh Session (no auth) | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03: valid 200, garbage token 401, missing body 422, after logout 401 `Refresh token revoked`. 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 4 | POST | `/auth/logout` | Sign Out | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03: 200 with token, 401 without; the old access token and refresh token are refused afterwards. 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 5 | POST | `/auth/forgot-password` | Request Password Reset (no auth) | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03: 200 with the same text for a known and an unknown email, bad email 422. **Finding:** a known email answers in about 4 s, an unknown one in 0.1 s, so the response time reveals whether an account exists (low risk, tell the backend developer). 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 6 | POST | `/auth/reset-password` | Reset Password (no auth) | Admin + Website + CA + TA | ◐ | ☑ | 2026-12-03: invalid token 400, 10-char password 422. The success path needs the emailed code (owner). 2026-12-05 Owner: Admin, CA, TA passed; the Website check "new password logs in, old one fails" was left blank, so this row stays open. 2026-12-05 Owner flow test 1.22: on the Website the new password logs in and the old one fails; row closed. |
| 7 | POST | `/auth/verify-email` | Verify Email (no auth) | Website + CA | ◐ | ☑ | 2026-12-03: wrong code 400 `Invalid or expired code`, bad format 422. The success path needs the emailed code (owner). 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 8 | POST | `/auth/resend-verification` | Resend Verification Code (no auth) | Website + CA | ☑ | ☑ | 2026-12-03: 200. 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 9 | POST | `/auth/verify-reset-code` | Verify Password Reset Code (no auth) | Admin + Website + CA + TA | ◐ | ☑ | 2026-12-03: wrong code 400. The success path needs the emailed code (owner). 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |
| 10 | GET | `/public/plans` | List Public Plans (no auth) | Website | ☑ | ☑ | 2026-12-03: 200, annual prices (Essential 880, Pro 2640, Elite 4400, Ultra 10000). 2026-12-05 Owner: all steps passed on the surfaces listed (Admin, Website, CA, TA). |

<a id="task-02"></a>
## Task 02 · User (12)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/auth/me` | Get My Profile | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03 API: 200 for customer and technician, 401 without a token. 2026-12-05 Owner: passed on every surface listed. |
| 2 | PATCH | `/auth/me` | Update My Profile | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03 API: name, phone and `preferredLocale` saved (re-read shows the new name); unknown field `role` 422, empty name 422, no token 401. 2026-12-05 Owner: passed on every surface listed. |
| 3 | POST | `/auth/change-password` | Change My Password | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03 API: wrong current 401, 11 characters 422, valid 200; the old password then fails and the new one signs in. 2026-12-05 Owner: passed on every surface listed. |
| 4 | POST | `/auth/request-verification` | Request Email Verification | Website | ☑ | ☑ | 2026-12-03 API: 200 (takes about 5 s: it sends a real email), 401 without a token. 2026-12-05 Owner: passed on every surface listed. |
| 5 | GET | `/notifications` | List My Notifications | Website + CA + TA | ☑ | ☑ | 2026-12-03 API: 200 with `meta {page, limit, total, unread}` for customer and technician; 401 without a token. (A brand new customer has none.) 2026-12-05 Owner: passed on every surface listed. |
| 6 | PATCH | `/notifications/{{notificationId}}/read` | Mark Notification as Read | Website + CA + TA | ☑ | ☑ | 2026-12-03 API: unknown id 404, malformed id 422. Marking a real notification read needs one to exist (checked in tasks 04 and 09). 2026-12-03 API: a real notification marked read 200 and the unread count dropped 32 to 31; another user's notification 404. 2026-12-05 Owner: passed on every surface listed. |
| 7 | POST | `/uploads` | Upload Files | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03 API: PNG 201 (stored on Cloudinary, so every upload test adds a file there); `.exe` 415, 5 files 422, no token 401. 2026-12-05 Owner: Admin, Website and CA photo uploads passed; the Technician app upload is still to be reported (report photos, Task 09), so this row stays open. 2026-12-05 Owner flow test 1.11, 1.23, 1.30: Admin, Website and CA uploads passed again (CA after the photo fix); the TA upload closes it in flow step 3.18. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 8 | POST | `/auth/me/deletion-request` | Request Account Deletion | Website + CA + TA | ☑ | ☑ | 2026-12-03 API: 200, 401 without a token. 2026-12-05 Owner: passed on every surface listed. |
| 9 | GET | `/notifications/unread-count` | Count Unread Notifications | Website + CA + TA | ☑ | ☑ | 2026-12-03 API: 200. 2026-12-05 Owner: passed on every surface listed. |
| 10 | POST | `/notifications/read-all` | Mark All Notifications as Read | Website + CA + TA | ☑ | ☑ | 2026-12-03 API: 200. 2026-12-05 Owner: passed on every surface listed. |
| 11 | GET | `/onboarding` | Get My Onboarding Status | Website + CA | ☑ | ☑ | 2026-12-03 API: 200 with `accountStatus`, `emailVerified`, the waiting signup and its pools. 2026-12-05 Owner: passed on every surface listed. |
| 12 | POST | `/onboarding/pool` | Save Pool Registration | Website + CA | ☑ | ☑ | 2026-12-03 API: draft saved 201 (`volumeLitres` 48000 stored as `volumeM3` 48, `PENDING_VERIFICATION`); missing address, the label `Residential` and an unknown field all 422; submit 200. 2026-12-05 Owner: passed on every surface listed. |

<a id="task-03"></a>
## Task 03 · Catalog (10)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/plans` | List Plans | Admin + Website + CA | ☑ | ☐ | 2026-12-03 API: 200, 4 plans (880, 2640, 4400, 10000); the inactive QA plan shows in the admin list and not in `/public/plans`; a customer may read it. |
| 2 | POST | `/plans` | Create Plan | Admin | ☑ | ☐ | 2026-12-03 API: missing price, negative price and bad `visitFrequency` all 422; valid 201. |
| 3 | PATCH | `/plans/{{planId}}` | Update Plan | Admin | ☑ | ☐ | 2026-12-03 API: price update 200, unknown id 404, unknown field 422. Left one inactive plan named `QA Plan ...` in the database. |
| 4 | GET | `/catalog` | List Catalog Items | Admin | ☑ | ☐ | 2026-12-03 API: 200, 44 items in 7 kinds; `kind` and `search` filters 200; a pending customer gets 403. |
| 5 | POST | `/catalog` | Create Catalog Item | Admin | ☑ | ☐ | 2026-12-03 API: bad kind 422, chemical unit `barrel` 422, water range out of order 422; chemical and part 201. |
| 6 | PATCH | `/catalog/{{catalogItemId}}` | Update Catalog Item | Admin | ☑ | ☐ | 2026-12-03 API: unit change 200, bad unit 422, unknown id 404. 2026-12-03 Admin UI: the new water range editor saves a range (toast, table and preview update) and shows the order message without calling the API. |
| 7 | GET | `/catalog/field` | Get Technician App Catalog | TA | ☑ | ☑ | 2026-12-03 API: technician 200 with checklist 7, chemicals 8, parts 4, equipment types 7 and brands 5, services 2, water ranges, chemical units, labour rate; customer 403, no token 401. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 8 | GET | `/water-ranges` | List Water Ranges | Admin | ☑ | ☐ | 2026-12-03 API: 200, all four ranges have a `catalogItemId` (Q-36 settled); technician 200. |
| 9 | PUT | `/catalog/order` | Reorder Catalog Items | Admin | ☑ | ☐ | 2026-12-03 API: 200 for the QA chemicals; empty `ids` 422. |
| 10 | DELETE | `/catalog/{{catalogItemId}}` | Delete Unused Catalog Item | Admin | ◐ | ☐ | 2026-12-03 API: unused QA chemical and part 200, unknown id 404. The refusal for an item that is in use needs a used item (check in task 09). |

<a id="task-04"></a>
## Task 04 · Customers (15)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/customers` | List Customers | Admin | ☑ | ☐ | 2026-12-03 API: 200 with `meta`; `search`, `blocked=true`, `page`/`limit` all 200. |
| 2 | GET | `/customers/{{customerId}}` | Get Customer Details | Admin | ☑ | ☐ | 2026-12-03 API: 200 with customer, summary, properties, pools, contracts, invoices, quotes, schedules, visits, notes; unknown id 404, malformed id 4xx. |
| 3 | GET | `/signups` | List Signup Applications | Admin | ☑ | ☑ | 2026-12-03 API: 200 with `counts` (WAITING 9 at the time); `status` filter 200. 2026-12-05 Owner flow test 2: owner reported all steps working. |
| 4 | POST | `/signups/{{signupId}}/review` | Review Signup Application | Admin | ☑ | ☑ | 2026-12-03 API: approve 200 (customer `APPROVED`, an `INSTALLATION` quote `TO_PRICE` appears); approve again is refused; unknown field 422, unknown id 404. **Rule found:** approving a customer whose email is not verified gives 409 `Customer email must be verified before approval`. **Finding:** reject without a reason is accepted (200). Test accounts use `@qa.invalid`, so their `emailVerified` flag was set directly in the development database. 2026-12-05 Owner flow test 2: owner reported all steps working. |
| 5 | GET | `/search` | Search Back Office | Admin | ☑ | ☑ | 2026-12-03 API: 200 returns customers, pools, technicians, equipment groups. 2026-12-05 Owner flow test 2: owner reported all steps working. |
| 6 | GET | `/signups/{{signupId}}` | Get Signup Application | Admin | ☑ | ☑ | 2026-12-03 API: 200 with customer, pools, `waitingDays`, `missingFieldCount`, `progress`; unknown id 404. 2026-12-05 Owner flow test 2: owner reported all steps working. |
| 7 | PATCH | `/customers/{{customerId}}/status` | Block or Unblock Customer | Admin | ☑ | ☐ | 2026-12-03 API: SUSPENDED with a reason 200, appears in `blocked=true`; the blocked customer's login gives 403 `Account not available`; APPROVED 200 and login works again; bad value 422. |
| 8 | GET | `/customers/{{customerId}}/notes` | List Customer Notes | Admin | ☑ | ☐ | 2026-12-03 API: 200, newest note first. |
| 9 | POST | `/customers/{{customerId}}/notes` | Add Customer Note | Admin | ☑ | ☐ | 2026-12-03 API: valid 201; empty text and 4001 characters 422. |
| 10 | POST | `/properties` | Create Property | Postman | ☑ | ☐ | No screen (D-01 parked) 2026-12-03 API: Postman only: valid 201, missing address 422. Creates a property with no pool. |
| 11 | GET | `/properties` | List Properties | Postman | ☑ | ☐ | No screen (D-01 parked) 2026-12-03 API: Postman only: 200 for the customer's own properties. |
| 12 | PATCH | `/properties/{{propertyId}}` | Update Property Address | Website + CA | ☑ | ☐ | 2026-12-03 API: city only 200; an address edit without new coordinates clears `location` (the new backend rule works); someone else's id 404; unknown field 422. |
| 13 | POST | `/public/leads` | Submit Public Inquiry (no auth) | Website | ☑ | ☑ | 2026-12-03 API: valid 201 with a `reference`; missing email and bad email 422; the office gets a `LEAD` notification. 2026-12-05 Owner flow test 2: owner reported all steps working. |
| 14 | GET | `/leads` | List Leads | Admin | ☑ | ☑ | 2026-12-03 API: 200, `status` filter 200, `meta.total` only (no per-status counts). 2026-12-05 Owner flow test 2: owner reported all steps working. |
| 15 | PATCH | `/leads/{{leadId}}` | Update Lead | Admin | ☑ | ☑ | 2026-12-03 API: status and note 200; link to a customer with `CONVERTED` 200 and it shows in the Converted list; bad status 422; `assignedTo: null` 422 (known limit, D-08); unknown id 404. 2026-12-05 Owner flow test 2: owner reported all steps working. |

<a id="task-05"></a>
## Task 05 · Team (14)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | POST | `/staff/accept-invite` | Accept Staff Invitation (no auth) | Admin | ◐ | ☐ | 2026-12-03 API: invalid token 400/404, 11-character password 422. The success path needs the raw token from the invite email (owner; the email now carries a link to the admin `/accept-invite`). |
| 2 | GET | `/staff` | List Office Staff | Admin | ☑ | ☐ | 2026-12-03 API: 200 (ADMIN and MANAGER only; a technician gets 403). |
| 3 | POST | `/staff/invite` | Invite Office Staff | Admin | ☑ | ☐ | 2026-12-03 API: valid 201 (BACK_OFFICE); role ADMIN and bad email 422. **Finding:** the invited account is already `APPROVED` before the person accepts. |
| 4 | PATCH | `/staff/{{staffId}}` | Update Office Staff | Admin | ☑ | ☐ | 2026-12-03 API: suspend 200, role MANAGER 200, role ADMIN 422, unknown id 404. |
| 5 | GET | `/technicians` | List Technicians | Admin | ☑ | ☐ | 2026-12-03 API: 200; a technician gets 403; no token 401. |
| 6 | POST | `/technicians` | Create Technician | Admin | ☑ | ☐ | 2026-12-03 API: valid with a password 201 (the technician can sign in and gets role TECHNICIAN); duplicate email 409, 11-character password 422, bad shift time 422. |
| 7 | PATCH | `/technicians/{{technicianProfileId}}` | Update Technician Profile | Admin | ☑ | ☐ | 2026-12-03 API: capacity and notes 200; capacity 99 422. |
| 8 | GET | `/technicians/{{technicianProfileId}}` | Get Technician Details | Admin | ☑ | ☐ | 2026-12-03 API: 200 with profile, stats, today, thisWeek, weekDays, recentVisits, quotesRaised; unknown id 404. |
| 9 | GET | `/technician/home` | Get Technician Home | TA | ☑ | ☑ | 2026-12-03 API: technician 200 (completed, counts, date, greetingName, inProgress, pools, upNext); customer 403; no token 401. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 10 | POST | `/technician/location` | Share Technician Location | TA | ☑ | ☐ | 2026-12-03 API: valid 200; latitude 91 and missing longitude 422; customer 403. |
| 11 | GET | `/technicians/{{technicianProfileId}}/availability-impact` | Check Availability Impact | Admin | ☑ | ☐ | 2026-12-03 API: 200 with `bookedVisits` and `visits`. |
| 12 | POST | `/technicians/{{technicianProfileId}}/unavailability` | Mark Technician Not Available | Admin | ◐ | ☐ | 2026-12-03 API: bad kind 422; TRAINING with `LEAVE_UNASSIGNED` 200. The `REASSIGN` path with booked visits needs visits (task 09). 2026-12-03 API: `REASSIGN` for a day with no booked visit 200; reassigning real visits between technicians needs a second technician. |
| 13 | DELETE | `/technicians/{{technicianProfileId}}/unavailability` | Mark Technician Available | Admin | ☑ | ☐ | 2026-12-03 API: 200. |
| 14 | POST | `/technicians/{{technicianProfileId}}/remove` | Remove Technician from Team | Admin | ◐ | ☐ | 2026-12-03 API: bad action 422 only. A real removal would delete the QA technician the next tasks need; do it at the end. |

<a id="task-06"></a>
## Task 06 · Pools (14)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | POST | `/pools` | Create Pool | Postman | ☑ | ☐ | No screen (D-01 parked) 2026-12-03 API: Postman only: a customer adds a second pool 201 (`PENDING_VERIFICATION`, the customer sees it); the label `Residential` and a missing `propertyId` 422. **D-01 confirmed:** no signup, no correction and no office notification is created, the admin sees it only inside the customer page. |
| 2 | GET | `/pools` | List Pools | Admin + Website + CA + TA | ☑ | ☑ | 2026-12-03 API: 200 for admin (6 pools), customer and technician. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 3 | GET | `/pools/{{poolId}}` | Get Pool Details | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 with pool, property, equipment, latestWater, readings, schedule, nextVisit, visits, documents, pendingCorrections; unknown id 404, malformed 422. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 4 | PATCH | `/pools/{{poolId}}` | Update Pool | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: customer: notes applied at once, `volumeM3` and `waterType` go to office review (`reviewRequired`), the labels `Residential` / `Tiles` and a bad shape or negative length give 422, a technician gets 403; `BROMINE` is accepted. Admin: edits apply at once. 2026-12-05 Owner flow test 2: admin edit from the sign-up works (owner report). |
| 5 | GET | `/pools/{{poolId}}/water` | Get Pool Water Condition | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 (the new pool has no readings yet; with data in task 09). 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 6 | GET | `/pools/{{poolId}}/equipment` | List Pool Equipment | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200, 0 items then 1 after the admin added one. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 7 | POST | `/equipment` | Add Pool Equipment | Admin + TA | ☑ | ☑ | 2026-12-03 API: admin 201; a customer 403; unknown pool 404. The technician path needs an active visit (without one: 403 `Technician not assigned`), checked in task 09. 2026-12-03 API: technician with the visit in progress 201 (before: 403). Fully covered now. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 8 | PATCH | `/equipment/{{equipmentId}}` | Update Pool Equipment | Admin + TA | ☑ | ☑ | 2026-12-03 API: status `REPAIR_NEEDED` and notes 200 (admin); a bad status 422. The technician path is in task 09. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 9 | POST | `/equipment/{{equipmentId}}/replace` | Replace Pool Equipment | TA | ☑ | ☑ | 2026-12-03 API: technician endpoint; needs an active visit (task 09). The admin call was only probed. 2026-12-03 API: technician 201, the old unit is retired and a new one registered. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 10 | POST | `/pools/{{poolId}}/corrections` | Submit Pool Correction | TA | ☑ | ☑ | 2026-12-03 API: without `visitId` 422 (needs a visit, task 09). The review side works: see the review row. 2026-12-03 API: technician with `visitId` 201 (a correction record appears for the office); `Saltwater` label 422. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 11 | POST | `/pool-corrections/{{correctionId}}/review` | Review Pool Correction | Admin | ☑ | ☑ | 2026-12-03 API: approve 200 and the pool value changes (volume 52 to 60); reject 200 and it stays; a second review is refused. **Finding:** an unknown id answers 409 `Correction not awaiting review`, not 404. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 12 | GET | `/pool-corrections` | List Pool Corrections | Admin | ☑ | ☑ | 2026-12-03 API: 200, 3 pending from the customer edits, `status` filter 200; each has `changes[] {field, oldValue, newValue}`. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 13 | GET | `/documents` | List Documents | Website + CA | ☑ | ☐ | 2026-12-03 API: 200 for customer and admin. |
| 14 | POST | `/documents` | Create Document Record | Admin | ☑ | ☐ | 2026-12-03 API: admin valid 201; invalid kind and bad URL 422; a customer 403. |

<a id="task-07"></a>
## Task 07 · Sales (20)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/quotes` | List Quotes | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 with `counts`; `status` and `kind` filters 200; the customer sees only quotes that were sent (a DRAFT is hidden). 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 2 | POST | `/quotes` | Request Quote | TA | ☑ | ☑ | 2026-12-03 API: missing pool and bad category 422; a customer 403. A technician without an assigned visit on the pool gets 403 `Technician not assigned`, so the success path is checked with the visit in task 09. 2026-12-03 API: technician with a visit on the pool: needs at least 2 photos (1 photo 422), then 201 `TO_PRICE` (the visit must belong to the technician). 2026-12-05 Owner flow test 6: owner reported all steps working. |
| 3 | GET | `/quotes/{{quoteId}}` | Get Quote Details | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 for admin and customer (customer sees `customerStatus`); unknown id 404. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 4 | PATCH | `/quotes/{{quoteId}}/price` | Price Quote | Admin | ☑ | ☑ | 2026-12-03 API: no items, negative price and unknown field 422; valid priced 981.00 + 21% tax 206.01 = 1187.01 (maths correct) as `DRAFT` with `send: false`. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 5 | POST | `/quotes/{{quoteId}}/send` | Send Quote to Customer | Postman | ☑ | ☐ | No screen (Q-25: sending is `send: true` on the price call) 2026-12-03 API: Postman only: DRAFT to `SENT` 200; sending again 200. |
| 6 | POST | `/quotes/{{quoteId}}/respond` | Accept or Decline Quote | Website + CA | ☑ | ☑ | 2026-12-03 API: missing `accept` and a bad reason 422; decline 200, answering again 409 `Quote not open for response`; accept 200 and a contract in `AWAITING_SIGNATURE` appears. 2026-12-05 Owner flow test 3: owner reported all steps working. 2026-12-21 Owner release test (live): terms tick box on website and app, accept works. |
| 7 | POST | `/quotes/{{quoteId}}/repair-sign` | Sign Accepted Repair Quote | Website + CA | ☑ | ☑ | 2026-12-03 API: on an installation quote 409 `Repair signature not required`. The real repair path is checked in task 09. 2026-12-03 API: after the customer accepts a repair quote the state is `AWAITING_SIGNATURE`; without `agree` 422; signing 200 and the deposit invoice INV-2026-0004 (50% of 150.04 = 75.02) is issued. 2026-12-05 Owner flow test 6: owner reported all steps working. |
| 8 | POST | `/quotes/{{quoteId}}/repair-balance` | Issue Repair Balance Invoice | Admin | ☑ | ☑ | 2026-12-03 API: needs an accepted repair quote with a deposit and a completed repair visit (task 09). 2026-12-03 API: after the repair visit report was approved the balance invoice INV-2026-0005 (75.02) was issued automatically and the quote is `COMPLETE`; the manual call afterwards returns the same invoice (200, no duplicate). **Finding:** it also answers 200 for an unknown `repairVisitId` once the balance exists; missing `repairVisitId` is 422. 2026-12-05 Owner flow test 6: owner reported all steps working. |
| 9 | POST | `/quotes/{{quoteId}}/reopen` | Reopen Declined Quote | Website + CA | ☑ | ☑ | 2026-12-03 API: declined quote back to `SENT` 200. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 10 | GET | `/quotes/{{quoteId}}/pdf` | Download Quote PDF | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 `application/pdf` for admin and customer. 2026-12-05 Owner flow test 3: owner reported all steps working. 2026-12-21 Owner release test (live): new letterhead and terms page. |
| 11 | POST | `/quotes/{{quoteId}}/remind` | Send Quote Reminder | Admin | ☑ | ☑ | 2026-12-03 API: refused on a DRAFT, 200 on a SENT quote (`reminderCount` goes up). 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 12 | POST | `/quotes/{{quoteId}}/revise` | Change and Resend Quote | Admin | ☑ | ☑ | 2026-12-03 API: 200: the quote goes back to `DRAFT` with `revision` 2; the body is ignored (no validator), so the new price is set with the price call and the quote is sent again. 2026-12-05 Owner flow test 6: owner reported all steps working. |
| 13 | POST | `/quotes/{{quoteId}}/cancel` | Cancel Quote | Admin | ☑ | ☑ | 2026-12-03 API: not run: the only quote was accepted. Use the repair quote in task 09. 2026-12-03 API: TO_PRICE quote 200 `CANCELLED`; cancelling again and pricing a cancelled quote are refused. 2026-12-05 Owner flow test 6: owner reported all steps working. |
| 14 | GET | `/contracts` | List Contracts | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 for admin (`counts` active, endingSoon, expired) and customer. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 15 | GET | `/contracts/{{contractId}}` | Get Contract Details | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200; after signing it has `signedAt`, `signerName`, `invoiceId`; unknown id 404. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 16 | PATCH | `/contracts/{{contractId}}` | Update Contract Term | Admin | ☑ | ☐ | 2026-12-03 API: notes and `visitsIncluded` 200; term dates 200; bad date and unknown field 422. |
| 17 | POST | `/contracts/{{contractId}}/sign` | Sign Contract | Website + CA | ☑ | ☑ | 2026-12-03 API: `agree: false` and a missing name 422; valid 200 and the installation invoice INV-2026-0001 (1187.01) is issued. Signing a second time also answers 200 and creates no second invoice. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 18 | POST | `/contracts/renewals` | Create Renewal Contract | Admin | ☑ | ☐ | 2026-12-03 API: zero total 422; unknown previous contract answers 409 `Existing active/expired contract required` (not 404). Success needs an active contract (task 08). 2026-12-03 API: with an active contract 201: CT-2026-0002 `RENEWAL`, `AWAITING_SIGNATURE`, price 500; zero total 422; an unknown previous contract 409. |
| 19 | POST | `/contracts` | Create Contract | Admin | ☑ | ☐ | 2026-12-03 API: empty body 422; a duplicate for a pool that already has a contract was refused. A valid manual contract is not created yet. 2026-12-03 API: manual contract for the customer's second pool 201 (CT-2026-0003, `AWAITING_SIGNATURE`); this works even though the pool is still `PENDING_VERIFICATION` (the office's only route for a second pool today); `annualValue` 0 422; empty body 422. |
| 20 | GET | `/contracts/{{contractId}}/pdf` | Download Contract PDF | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 `application/pdf`. 2026-12-05 Owner flow test 3: owner reported all steps working. 2026-12-21 Owner release test (live): new letterhead. |

<a id="task-08"></a>
## Task 08 · Billing (16)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/invoices` | List Invoices | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 with `counts` (all, paid, waiting, overdue, outstanding); `status` and `search` filters 200; a customer sees only their own, including a voided one. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 2 | GET | `/invoices/{{invoiceId}}` | Get Invoice Details | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 with lineItems, subtotal, taxAmount, total, events, payments, balanceDue; unknown id 404. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 3 | POST | `/invoices` | Create Manual Invoice | Admin | ☑ | ☑ | 2026-12-03 API: no items and a bad kind 422; an unknown customer 422 `Invalid customer`; manual DRAFT created: 2 x 25 + 10% tax = 55 (maths correct); a customer 403. 2026-12-05 Owner flow test 8: owner reported all steps working. |
| 4 | POST | `/invoices/{{invoiceId}}/manual-payment` | Record Received Offline Payment | Admin | ☑ | ☑ | 2026-12-03 API: 200: invoice `PAID`, contract `ACTIVE` (term starts on the payment date, 12 months), pool `CONTRACTED`. No installation job appeared, because the quote had no future `proposedStartAt`: the backend then tells the office to schedule it by hand (as designed). Paying twice, voiding a paid invoice and reminding it are refused; a customer 403. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 5 | POST | `/invoices/{{invoiceId}}/payment-intent` | Create Stripe Payment Intent | Website + CA | ◐ | ☑ | 2026-12-03 API: 200 with `clientSecret` and `paymentIntentId` (Stripe test mode, a second call also works); a voided invoice 409 `Invoice not payable`; unknown id 404. The card payment and the webhook that marks the invoice paid need a test card and `stripe listen` (owner). 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 6 | GET | `/invoices/summary` | Get Invoice Summary | Admin | ☑ | ☑ | 2026-12-03 API: 200 (`totalOwed`, `collectedThisMonth` 1187.01 after the payment); a customer 403. 2026-12-05 Owner flow test 8: owner reported all steps working. |
| 7 | GET | `/invoices/next-number` | Preview Next Invoice Number | Admin | ☑ | ☑ | 2026-12-03 API: 200 `INV-2026-0002`; a customer 403. 2026-12-05 Owner flow test 8: owner reported all steps working. |
| 8 | POST | `/invoices/{{invoiceId}}/issue` | Send Draft Invoice | Admin | ☑ | ☑ | 2026-12-03 API: DRAFT to `ISSUED` 200; again 200. 2026-12-05 Owner flow test 8: owner reported all steps working. |
| 9 | POST | `/invoices/{{invoiceId}}/remind` | Send Payment Reminder | Admin | ☑ | ☑ | 2026-12-03 API: refused on a DRAFT, 200 on an issued one. 2026-12-05 Owner flow test 8: owner reported all steps working. |
| 10 | POST | `/invoices/{{invoiceId}}/void` | Void Invoice | Admin | ☑ | ☑ | 2026-12-03 API: 200, a voided invoice cannot be reminded or paid. 2026-12-05 Owner flow test 8: owner reported all steps working. |
| 11 | GET | `/invoices/{{invoiceId}}/pdf` | Download Invoice PDF | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 `application/pdf` for admin and customer. 2026-12-05 Owner flow test 3: owner reported all steps working. 2026-12-21 Owner release test (live): new letterhead. |
| 12 | GET | `/pending-charges` | List Pending Charges | Admin | ☑ | ☑ | 2026-12-03 API: 200 with the status filter; no pending charge exists yet (they come from over-allowance chemicals in task 09). 2026-12-03 API: 200 after the over-allowance report: one `CHEMICAL_EXCESS` charge in `PENDING_REVIEW`. 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 13 | POST | `/pending-charges/{{pendingChargeId}}/review` | Review Pending Charge | Admin | ☑ | ☑ | 2026-12-03 API: needs a pending charge (task 09). An unknown id answers 409, not 404. 2026-12-03 API: missing `approve` 422; approve with an amount 200 and the charge becomes `INVOICED` at once (12.50 + 21% tax = 15.13, invoice INV-2026-0003, kind EXTRA). 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 14 | POST | `/pending-charges/{{pendingChargeId}}/invoice` | Invoice Approved Charge | Admin | ☑ | ☑ | 2026-12-03 API: needs an approved charge (task 09). An unknown id answers 409. 2026-12-03 API: refused before approval; after approval it returns the same invoice (200, no second invoice is created). 2026-12-05 Owner flow test 4: owner reported all steps working. |
| 15 | GET | `/pools/{{poolId}}/extra-visit-entitlements` | Get Pool Extra Visit Allowance | Admin | ☑ | ☑ | 2026-12-03 API: 200 `[]` for the new pool; the filled shape needs a completed extra visit (task 09). 2026-12-03 API: 200 `[]` before, then `{contractYear 1, freeVisitsAllowed 1, freeVisitsUsed 1, consumedVisitIds}` after the extra visit report was approved. 2026-12-05 Owner flow test 5: owner reported all steps working. |
| 16 | POST | `/visits/{{visitId}}/complimentary-entitlement` | Record Completed Extra Visit Allowance | Admin | ☑ | ☑ | 2026-12-03 API: an unknown visit answers 409 `Completed extra visit required`; needs a completed EXTRA visit (task 09). 2026-12-03 API: on a completed EXTRA visit 200 `{free: true, alreadyRecorded: true}` (approving the report already recorded it automatically; calling again is the same); on a visit that is not a completed extra 409 `Completed extra visit required`. 2026-12-05 Owner flow test 6: owner reported all steps working. |

<a id="task-09"></a>
## Task 09 · Field Operations (23)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/visits` | List Visits | Admin + Website + TA | ☑ | ☑ | 2026-12-03 API: 200 for admin (`meta`), customer and technician; `status`, `type`, `poolId` filters 200. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 2 | POST | `/visits` | Create Visit | Admin | ☑ | ☐ | 2026-12-03 API: missing pool, bad type and bad date 422; a Sunday visit for a Mon-Fri technician 409 `Technician unavailable or outside shift` (the shift check works); an installation on a weekday with a technician 201 `ASSIGNED`. **Finding:** a visit dated in the past (3 days ago) is accepted. |
| 3 | POST | `/visits/{{visitId}}/assign` | Assign Visit to Technician | Admin | ☑ | ☑ | 2026-12-03 API: 200 `ASSIGNED`; unknown technician refused. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 4 | POST | `/visits/auto-assign` | Auto-assign Visits | Admin | ☑ | ☐ | 2026-12-03 API: 200 for a date; a bad date 422. |
| 5 | PATCH | `/visits/{{visitId}}/status` | Update Visit Status | Admin + TA | ☑ | ☑ | 2026-12-03 API: technician ASSIGNED to EN_ROUTE to IN_PROGRESS 200 (the customer gets `TECHNICIAN_EN_ROUTE`); SUBMITTED or COMPLETED straight from ASSIGNED 409 `Invalid visit transition`; bad value 422; a customer 403; admin CANCELLED and EN_ROUTE 200. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 6 | POST | `/visits/{{visitId}}/complete-installation` | Complete Physical Installation | TA | ☑ | ☑ | 2026-12-03 API: 200 after the report: `installationCompletedAt`, maintenance term (12 months) and the schedule generated (about 52 visits); a customer 403. Took 33 s (mail is sent inside the request). 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 7 | GET | `/routes/{{technicianId}}` | Get Technician Route | TA | ☑ | ☑ | 2026-12-03 API: 200 `[{sequence, visit}]`; a customer 403. **To check with a second technician:** another technician's id (or an unknown id) also answers 200, and one call took 36 s. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 8 | GET | `/visits/{{visitId}}` | Get Visit Details | Admin + TA | ☑ | ☑ | 2026-12-03 API: 200 for admin, technician and customer (visit, waterRanges, equipment, report, lastValues, firstVisit); unknown id 404. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 9 | GET | `/visits/technician-suggestions` | Suggest Technicians | Admin | ☑ | ☑ | 2026-12-03 API: 200 with availability, load, `distanceKm` per technician. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 10 | GET | `/schedule/board` | Get Schedule Board | Admin | ☑ | ☑ | 2026-12-03 API: 200 (date, unassigned, requestsToSchedule, technicians, counts); a bad date 4xx. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 11 | GET | `/schedule/calendar` | Get Schedule Calendar | Admin + TA | ☑ | ☑ | 2026-12-03 API: 200 with per-day totals for admin and technician. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 12 | PATCH | `/visits/{{visitId}}/reschedule` | Change Visit Time | Admin | ☑ | ☐ | 2026-12-03 API: 200 moves the visit; bad date 422; a customer is notified (`VISIT_RESCHEDULED`). |
| 13 | POST | `/visits/{{visitId}}/restore` | Undo Visit Cancellation | Admin | ☑ | ☐ | 2026-12-03 API: cancelled to back on the schedule 200 (`VISIT_RESTORED`); restoring a non-cancelled visit refused. |
| 14 | GET | `/schedules` | List Schedules | Admin | ☑ | ☐ | 2026-12-03 API: 200. |
| 15 | POST | `/schedules` | Create Maintenance Schedule | Admin | ☑ | ☐ | 2026-12-03 API: bad weekday and bad time 422; `replace: true` 201 and the old generated visits became CANCELLED (a customer then sees about 20 cancelled maintenance visits). |
| 16 | POST | `/schedules/{{scheduleId}}/generate` | Generate Scheduled Visits | Admin | ☑ | ☐ | 2026-12-03 API: 200 `created: 2` for 30 days; horizon 0 422; unknown schedule 404. |
| 17 | POST | `/visits/{{visitId}}/report` | Submit Visit Report | TA | ☑ | ☑ | 2026-12-03 API: without photos 422; an over-allowance chemical without a reason 422 `Reason required for excess chemicals`; valid 200 `TO_CHECK` with flags `FEW_PHOTOS` / `CHEMICAL_EXCESS` and the visit `SUBMITTED`; resubmitting after a send back 200. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 18 | GET | `/visit-reports` | List Visit Reports | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 with `counts`; `status` filter; the customer sees only approved reports. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 19 | GET | `/visit-reports/{{reportId}}` | Get Visit Report Details | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: admin: flags, queue, readingsTable, arrivedAt, leftAt, recommendation; customer: technician name, arrivedAt, departedAt, recommendation; unknown id 404. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 20 | GET | `/visit-reports/{{reportId}}/pdf` | Download Visit Report PDF | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 `application/pdf` for admin (any status) and for the customer (approved only); unknown id 404. 2026-12-05 Owner flow test 3: owner reported all steps working. 2026-12-21 Owner release test (live): new letterhead. |
| 21 | POST | `/visit-reports` | Create Report from Office | Admin | ☑ | ☐ | 2026-12-03 API: needs the visit `IN_PROGRESS` (else 409 `Visit must be in progress`); valid 201 `TO_CHECK` and the visit becomes `SUBMITTED`; a customer 403. **Finding:** a photo URL on any host (not only Cloudinary) passes validation. |
| 22 | POST | `/visit-reports/{{reportId}}/review` | Approve or Return Visit Report | Admin | ☑ | ☑ | 2026-12-03 API: missing `approve` and a bad issue code 422; send back 200 (report `SENT_BACK`, visit back to `IN_PROGRESS`, technician home shows `reportsSentBack`); approve 200 (visit `COMPLETED`, customer `REPORT_APPROVED`, a `CHEMICAL_EXCESS` pending charge appears); reviewing again 409; a customer 403. 2026-12-05 Owner flow test 3: owner reported all steps working. |
| 23 | PUT | `/visits/{{visitId}}/report/draft` | Save Visit Report Draft | TA | ☑ | ☑ | 2026-12-03 API: negative chemical 422; a customer 403; valid 200 and the draft returns each chemical's `allowanceQuantity` (1.8 for chlorine). 2026-12-05 Owner flow test 4: owner reported all steps working. |

<a id="task-10"></a>
## Task 10 · Service Requests (12)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | POST | `/service-requests` | Create Service Request | Website + CA | ☑ | ☑ | 2026-12-03 API: customer: no description, bad kind and bad urgency 422; another pool 404; valid 201 (`NEW`); an EMERGENCY request also opens an incident. **Finding:** a technician can create a request on any pool (no role guard, it answered 201). 2026-12-05 Owner flow test 5: owner reported all steps working. |
| 2 | GET | `/service-requests` | List Service Requests | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 with `counts` for admin; the customer sees their own; `status` and `urgency` filters 200. 2026-12-05 Owner flow test 5: owner reported all steps working. |
| 3 | POST | `/service-requests/{{serviceRequestId}}/assign` | Assign Service Request | Admin | ☑ | ☑ | 2026-12-03 API: no time 422; technician and time 200: the request becomes `ASSIGNED` and a visit is created. 2026-12-05 Owner flow test 5: owner reported all steps working. 2026-12-21 Owner release test (live): off-shift technician allowed for an emergency only. |
| 4 | PATCH | `/service-requests/{{serviceRequestId}}/status` | Update Service Request Status | Admin | ☑ | ☑ | 2026-12-03 API: bad value 422; admin CANCELLED 200; DONE straight from NEW is refused (409 `Invalid request status transition`). 2026-12-05 Owner flow test 5: owner reported all steps working. |
| 5 | GET | `/service-requests/{{serviceRequestId}}` | Get Service Request | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: 200 (admin adds `incident` and `visitSummary`); unknown id 404. 2026-12-05 Owner flow test 5: owner reported all steps working. |
| 6 | POST | `/service-requests/{{serviceRequestId}}/cancel` | Cancel My Service Request | Website + CA | ☑ | ☑ | 2026-12-03 API: customer 200 `CANCELLED`; again 409 `Request can no longer be cancelled`; a technician 403. 2026-12-05 Owner flow test 5: owner reported all steps working. |
| 7 | POST | `/service-requests/{{serviceRequestId}}/unassign` | Cancel Request Assignment | Admin | ☑ | ☑ | 2026-12-03 API: 200 back to `NEW`; again refused. 2026-12-05 Owner flow test 5: owner reported all steps working. |
| 8 | GET | `/incidents` | List Incidents | Admin | ☑ | ☑ | 2026-12-03 API: 200 with `counts` (emergencies, open, beingHandled, sorted); `tab` and `status` filters 200. 2026-12-05 Owner flow test 7: owner reported all steps working. |
| 9 | PATCH | `/incidents/{{incidentId}}` | Update Incident Status | Admin | ☑ | ☑ | 2026-12-03 API: bad status 422; ACKNOWLEDGED and RESOLVED 200. 2026-12-05 Owner flow test 7: owner reported all steps working. |
| 10 | POST | `/incidents` | Report Incident | TA | ☑ | ☑ | 2026-12-03 API: technician CAUTION 201 and stored as `HIGH` (Q-31), CRITICAL 201; a customer 403; no description and bad severity 422. 2026-12-05 Owner flow test 7: owner reported all steps working. |
| 11 | GET | `/incidents/{{incidentId}}` | Get Incident Details | Admin | ☑ | ☑ | 2026-12-03 API: 200 with number, severity, status, `displayStatus`, `isEmergency`; unknown id 404. 2026-12-05 Owner flow test 7: owner reported all steps working. |
| 12 | POST | `/incidents/{{incidentId}}/dispatch` | Send Technician to Incident | Admin | ☑ | ☑ | 2026-12-03 API: no technician 422; technician and time accepted (no error). 2026-12-05 Owner flow test 7: owner reported all steps working. 2026-12-21 Owner release test (live): off-shift technician sent. |

<a id="task-11"></a>
## Task 11 · Support & AI (8)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | POST | `/conversations` | Create Support Conversation | Admin + Website + CA | ☑ | ☑ | 2026-12-03 API: customer CUSTOMER_SUPPORT 201 (second call returns the same chat), AI_SUPPORT 201; bad kind 422; a customer creating a GROUP 403; a technician with `{}` gets one office chat 201 and the second call returns the same chat (idempotent); admin GROUP 201. 2026-12-05 Owner flow test 9: owner reported all steps working. |
| 2 | GET | `/conversations` | List Conversations | Admin + Website + TA | ☑ | ☑ | 2026-12-03 API: 200 for customer, technician and admin (`unreadTotal`, per chat `unreadCount`, `lastMessage`, `section`); `kind` filter 200. 2026-12-05 Owner flow test 9: owner reported all steps working. |
| 3 | GET | `/conversations/{{conversationId}}/messages` | List Conversation Messages | Admin + Website + TA | ☑ | ☑ | 2026-12-03 API: 200 for the customer, technician-side chat and admin; unknown chat 404. 2026-12-05 Owner flow test 9: owner reported all steps working. |
| 4 | POST | `/conversations/{{conversationId}}/messages` | Send Conversation Message | Admin + Website + TA | ☑ | ☑ | 2026-12-03 API: empty text, 8001 characters and 5 attachments 422; sent 201 (customer, technician and admin); someone outside the chat 403; a CLOSED chat answers 404 `Conversation unavailable`. 2026-12-05 Owner flow test 9: owner reported all steps working. |
| 5 | POST | `/conversations/{{conversationId}}/ai-reply` | Ask AI Support | Website + CA | ☑ | ☑ | 2026-12-03 API: AI chat 200 with the reply (the OpenAI call works, 3.6 s); empty text 422; a non-AI chat 409 `AI chat not active`. 2026-12-05 Owner flow test 9: owner reported all steps working. |
| 6 | POST | `/conversations/{{conversationId}}/handoff` | Request Human Support Handoff | Website + CA | ☑ | ☑ | 2026-12-03 API: 200: `handledBy` becomes `HUMAN` and an office user joins. 2026-12-05 Owner flow test 9: owner reported all steps working. |
| 7 | PATCH | `/conversations/{{conversationId}}` | Update Group Conversation | Admin | ☑ | ☑ | 2026-12-03 API: admin rename and CLOSED 200, bad status 422, unknown chat 404. 2026-12-05 Owner flow test 9: owner reported all steps working. |
| 8 | POST | `/conversations/{{conversationId}}/read` | Mark Conversation as Read | Admin + Website + TA | ☑ | ☑ | 2026-12-03 API: 200 for customer and admin. 2026-12-05 Owner flow test 9: owner reported all steps working. |

<a id="task-12"></a>
## Task 12 · Administration (6)

| # | Method | Path | Request | Where (owner tests it) | Claude API | Owner manual | Notes |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/dashboard/overview` | Get Dashboard Overview | Admin | ☑ | ☐ | 2026-12-03 API: 200 with date, customers, visitsToday, visitsDone, openProblems, quotesToPrice, newSignups, unpaidAmount, technicians, reportsToCheck, pendingCharges, needsAttention[], todaysTeam. |
| 2 | GET | `/settings` | List Settings | Admin | ☑ | ☑ | 2026-12-03 API: 200 (keys `catalogDesignAligned`, `labourRate`). 2026-12-21 Owner release test (live): Company details card loads the saved values. |
| 3 | PUT | `/settings/{{settingKey}}` | Update Setting | Admin | ☑ | ☑ | 2026-12-03 API: labourRate: no value and a negative rate 422, same value 200. **Finding:** any unknown key is accepted (`notARealKey` created a settings row; the test row was removed from the database). 2026-12-21 Owner release test (live): Company details saved. |
| 4 | GET | `/audit-logs` | List Audit Logs | Admin | ☑ | ☐ | 2026-12-03 API: 200 (144 rows) with `entity`, `action`, `page`/`limit` filters; real actions are `SETTING_UPDATE`, `CONTRACT_CREATE`, `VISIT_CREATE`, `MANUAL_PAYMENT`, `REPAIR_INVOICE_ISSUE`, `QUOTE_PRICE`, `INCIDENT_DISPATCH` and so on (not the PDF's list); no token 401. |
| 5 | GET | `/dashboard/navigation-counts` | Get Navigation Counts | Admin | ☑ | ☐ | 2026-12-03 API: 200 {emergency, requests, quotes, signups, visitReports, invoices, contracts}. |
| 6 | GET | `/settings/policies` | Get Effective Policies | Admin | ☑ | ☐ | 2026-12-03 API: 200 with repairBillingPolicy, complimentaryExtraVisitPolicy, chemicalAllowancePolicy, commercialPoolCorrectionPolicy, reportFlagPolicy, labourRate (50), quoteDefaults, invoiceDefaults, contractDefaults. |


## Findings from the first full API run (2026-12-03)

Run by Claude against the local backend (admin session of the owner's browser for office calls, QA accounts for customer and technician calls). **152 of 160 endpoints fully checked, 8 partly** (the rest of each needs an emailed code, a Stripe card or a second technician). Nothing here was run through a UI except the items listed under "UI checks". None of these block testing; items 1 to 6 are worth telling the backend developer.

| # | Finding | Where | Severity |
|---|---|---|---|
| 1 | Emails are sent inside the request, so a call waits for SMTP: register and request-verification take 4 to 5 s, `complete-installation` took 33 s, a few others 30+ s (the test addresses end in `.invalid`, which makes it worse). The first register after a quiet period once took over 20 s. | register, request-verification, complete-installation, routes | Medium (slow screens) |
| 2 | `forgot-password` answers the same text for a known and an unknown email, but a known email takes about 4 s and an unknown one 0.1 s, so the timing shows whether an account exists. | `POST /auth/forgot-password` | Low (privacy) |
| 3 | `POST /service-requests` has no role check: a technician can open a request on any pool. | `POST /service-requests` | Low |
| 4 | `GET /routes/:technicianId` answers 200 for another or an unknown technician id (needs a second technician to confirm it is a real leak). | `GET /routes/:id` | Low to Medium |
| 5 | `PUT /settings/<any key>` accepts keys that do not exist (a junk row was created and removed by hand). | `PUT /settings/:key` | Low |
| 6 | Photo, document and attachment URLs are accepted from any https host, not only Cloudinary. | reports, quotes, documents | Low |
| 7 | An unknown id answers 409 instead of 404 for pool-correction review, pending-charge review and invoice, and contract renewals (`Existing active/expired contract required`). | those four | Cosmetic |
| 8 | `repair-balance` answers 200 for an unknown `repairVisitId` when the balance invoice already exists. | `POST /quotes/:id/repair-balance` | Cosmetic |
| 9 | Rejecting a sign-up without a reason is accepted. | `POST /signups/:id/review` | Cosmetic |
| 10 | An invited staff account is `APPROVED` before the person has accepted the invitation. | `POST /staff/invite` | Low |
| 11 | A visit dated in the past can be created. | `POST /visits` | Cosmetic (may be wanted for back-filling) |
| 12 | `/auth` allows 40 calls per 15 minutes per IP and answers 429 with an empty body, so the website shows "Request failed (429)" instead of a readable message. A busy office behind one IP, or a test session, hits it quickly. | all `/auth` routes, website login | Low |
| 13 | A second pool of an approved customer is created `PENDING_VERIFICATION` and creates no sign-up, no correction and no notification, so the office never sees it in a queue (D-01 confirmed). The office can only create a contract by hand for it. | `POST /pools` | Decision (parked) |
| 14 | Replacing a maintenance schedule cancels the generated visits, and the customer then sees about 20 cancelled maintenance visits in their list. | `POST /schedules` with `replace` | Low |
| 15 | Real notification kinds (13 for a customer, e.g. `TECHNICIAN_EN_ROUTE`, `QUOTE_UPDATING`, `REPORT_APPROVED`) and audit actions (`MANUAL_PAYMENT`, `QUOTE_PRICE`, `SETTING_UPDATE`, ...) are not the lists in the backend developer's PDF; the screens show the code the backend sends (Q-28, owner's decision). | Q-28 | Resolved |

Observations that are not defects: signing a contract twice and calling `/pending-charges/:id/invoice` twice return the same record (idempotent, no duplicate invoice); a closed chat answers 404 `Conversation unavailable`; the free extra visit is recorded automatically when the extra-visit report is approved (`alreadyRecorded: true`); the installation job is created at payment only if the accepted quote had a future `proposedStartAt`, otherwise the office books it.

**Rules the backend enforces that the docs did not say:** approving a customer needs a verified email (409); a technician can add equipment, send a quote or file a correction only for a pool where they have a visit (403 `Technician not assigned`); an office-created report needs the visit `IN_PROGRESS`; a technician quote needs at least 2 photos; the technician shift check refuses a visit outside working days or hours (409).

### UI checks done in the owner's browser (Chrome tools)
- Admin: corrupt access token gives one `/auth/refresh` and the page loads (F00-04); no Pure Pool data in localStorage or sessionStorage; Sign-ups, Customer page, Leads (tab counts) and Water ranges editor (bad order message, save, preview) work; sign-in and logout were **not** tried so the shared admin session was kept.
- Website: home plans annual and from the API; register (11-character password refused on the form, 12 accepted, code page, wrong code message, countdown kept after reload, "valid for 15 minutes"); login (wrong password message, unverified goes to the code page); forgot-password "Check your inbox".
- Not done: the other admin and website pages (the Chrome tools disconnected). The phone apps were run later the same day, see the next section.

### Phone apps on the Android emulator (2026-12-03, second run)
Setup: Expo Go 57.0.9 installed on the `Medium_Phone` emulator (downloaded in 16 parallel chunks, because one connection ran at about 80 KB/s), Metro started per app with `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api/v1`, QA accounts `@qa.invalid`, backend restarted on port 5000. Driven with adb (tap, type, screenshot, uiautomator dump). Server state was checked with the API after each write.

**Customer app (CA)**

| Screen / action | Result |
|---|---|
| Sign in, wrong password | ☑ toast "Invalid email or password" (backend message). The first request after a cold start took about 30 s with a spinner. |
| Sign in, correct | ☑ Home loads real data (pool, balance €90.15 = 75.02 + 15.13, recent activity) |
| Remember me (force-stop, reopen) | ☑ still signed in. Unticked: the session is lost on reload, as designed. |
| History list and visit detail | ☑ pH 7.4 on the 7.2–7.6 range, work done, notes, recommendation block |
| Payments: Outstanding / Paid / All, invoice detail | ☑ filters right; 12.50 + 21% VAT = 15.13 |
| Pay invoice with the Stripe test card | ◐ PaymentSheet (TEST) opened, card accepted, app says "Payment sent. Waiting for confirmation". The invoice stays ISSUED because the Stripe webhook cannot reach localhost (needs `stripe listen`). |
| Edit profile (name) | ☑ saved, `GET /auth/me` shows it (name restored) |
| Language | ☑ `preferredLocale` saved on the server (fr, then back to es) |
| Notification settings (email toggle off and on) | ☑ saved on the server both ways |
| My Pools, Pool detail, My Plan, Invoices, Documents, Contracts | ☑ real data (Ultra is a seeded plan; the inactive QA plan is not shown) |
| Contract detail and sign | ☑ CT-2026-0003 became SIGNED and invoice INV-2026-0006 (€900) was issued |
| Quotes (Pending / Accepted / Past) and quote detail | ☑ 34 + 90 = 124, VAT 26.04, total 150.04 |
| My Requests, request detail | ☑ |
| New service request (empty submit, then filled) | ☑ "Description required", then SR-2026-0005 created |
| Support chat (Support team tab, send) | ☑ message sent and shown. On Android the keyboard covers the composer, so the Send button has to be reached after closing the keyboard. |
| Notifications list, Mark all as read | ☑ server unread = 0; a tap on a row opens the quote |
| Log out | ☑ confirm dialog, back to Welcome |
| Change password | ◐ not completed: with adb typing the three fields lose characters after the first 3–4 (the input changes font size when the first character arrives), so the form was never submitted. Needs a manual check by the owner. The API was tested in Task 01. |
| Not tried | Sign-up (emailed code), forgot-password (emailed code), Add Pool wizard, delete account, Documents download, photo upload (same helper as the technician app, fixed with finding 24; not re-run on the customer app) |

**Technician app (TA)**

| Screen / action | Result |
|---|---|
| Sign in, Remember me | ☑ signs in; after force-stop it is still signed in (a first attempt failed only because the tick was missed) |
| Home, Schedule calendar, day list, visit detail | ☑ real data (completed visit shows chemistry and the 99 kg chlorine test line) |
| Start Service, I have already arrived | ☑ visit became IN_PROGRESS on the server; 7-step flow opened with a timer |
| Water readings step | ☑ ranges from the catalog (pH 7.2–7.6, chlorine 1–2, alkalinity 80–120) |
| Work done step | ☑ tasks and chemicals come from the catalog |
| Notes step | ☑ customer note, office note and the new Recommendation field |
| Complete Service with no photos | ☑ backend refuses (422) but see finding 17 |
| Photo upload (Before Photos, Continue) | ☑ after the fix (finding 24). Before the fix: "Could not save the visit: Network error". The log showed `FETCH_ERROR: Unsupported FormDataPart implementation`, so no request ever left the phone. With the fix both the before and the after photo upload, the 7 steps finish and "Service Submitted for Review" shows (flags "Not enough photos" and "Very short visit" are right for this test data). |
| My Works, Edit profile, Notification settings (toggle) | ☑ real data; toggle saved on the server |
| Chat list, open chat, send | ☑ message stored on the server |
| Log out | ☑ |
| Not tried | Report incident, Request quote (needs 2 photos), Pool data verification, forgot-password, change password |

**Findings from the phone run**
16. Customer Change Password and the technician forms: the shared text input (`LabeledField`) switches its font size and family when the first character is typed. With fast adb typing the following characters were dropped. A real keyboard is slower, so this may not show up, but it should be checked by hand.
17. Technician "Complete Service" without photos shows the raw server text "beforePhotos: Too small: expected array to have >=1 items; afterPhotos: ...". The app could block it earlier ("add at least one before and one after photo") or map the message.
18. Customer app: the Home bell is covered by the Expo Go "Tools" button in development only (no effect in a build).
19. Customer Support chat on Android: the composer sits behind the keyboard in Expo Go. Check in a development build.
20. Customer FAQ is static placeholder text ("Lorem ipsum ...") and Contact Us has fixed phone numbers and hours: the already parked item R-02.
21. The "Technician Obversions" heading exists in the client's own Flutter design (typo to fix with the client); the History detail Before/After images are blank because the QA reports have no photos.
22. A console warning "Require cycle: signup.store.ts -> session.ts -> signup.store.ts" appears in the customer app on every start. Harmless today, worth removing.
23. Technician calendar: tapping a grey day of the neighbouring month switches the month view and the grid moves.

**Found and fixed after the phone run (2026-12-03, owner reports)**
24. **Photo upload failed in both phone apps** ("Network error", technician: "Could not save the visit"). Cause: `toFormFile` built a React Native `{ uri, name, type }` part, but Expo's global `fetch` (SDK 53+) rejects it with `Unsupported FormDataPart implementation` before the request is sent. Fix in both apps (`src/lib/image.ts`): the part is now a `{ name, type, bytes() }` object that reads the file with expo-file-system's `File`; the technician app declares `expo-file-system` in `package.json`. `tsc` passes; verified in the technician app on the emulator (before and after photo, report submitted). The customer app uses the same helper but the upload was not re-run there.
25. **Customer app login "Network error"**: the apps' `.env` still had the old PC address `10.10.28.44`; the PC is now `10.10.16.68` (the emulator also reaches the PC as `10.0.2.2`). `.env` of both apps updated; Metro must be restarted with `-c` after any `.env` change.
26. **Admin "Send technician" (Emergency) spun forever**: `DispatchTechnicianModal` passed `new Date().toISOString()` as the query argument on every render, so RTK Query refetched in a loop. The time is now fixed once per opening (`useMemo`).
27. **Admin visit report header showed the customer id** (`6b11073d… · QA Pool t04`): `GET /visit-reports/:id` sends `visit.customerId` as a bare id; the name is on the populated pool. The header now uses the pool's customer name.

**Left behind by this run:** emulator test photos `/sdcard/Pictures/qa_before.jpg` and `qa_after.jpg`, visit 2026-12-08 15:00 (QA Pool t04) now IN_PROGRESS with a saved draft, contract CT-2026-0003 SIGNED with invoice INV-2026-0006 (€900, ISSUED), service request SR-2026-0005, INV-2026-0003 card payment started at Stripe (test mode) but not confirmed, extra chat messages, and the generated maintenance visits for the signed contract.

### Test data left in the development database
Users ending `@qa.invalid` (customers `t02-…`, `t04-…`, `qa-ui-1`, `t01…`; technician `qa-tech-1`, staff `qa-staff-…`), their pools, one inactive plan `QA Plan …`, quotes QT-2026-0001 and 0002, contracts CT-2026-0001 to 0003, invoices INV-2026-0001 to 0005 (0003 and 0005 still ISSUED), visits and reports, leads, requests and incidents, uploaded test PNGs on Cloudinary, and a past-dated extra visit (2026-11-30). The `emailVerified` flag of the `@qa.invalid` users was set directly in the database so they could be approved. Nothing of the owner's real data was changed (the pH water range was edited and restored to 7.6).

# Phase 02 — User

| Status | Started | Finished | Report |
|---|---|---|---|
| Done with known gaps | 2026-11-23 | 2026-11-23 | [reports/02-user.md](../reports/02-user.md) |

Postman folder **User**: 12 requests, **12 in scope**.

## Depends on

Phase 01 (logged-in session).

## Screens and files

**Admin dashboard**

- My profile page (`pure_pool_backoffice_admin_dashboard/src/pages/Profile/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/profile/profileApi.ts`) → `/auth/me`, `/auth/change-password`
- Shared upload helper for later phases (`POST /uploads`, multipart `files`, max 4)

**Website**

- Profile menu / `pure_pool_backoffice_website/src/service/ProfileService/ProfileServiceApi.ts` (name, `preferredLocale` en/es/de/fr/nl, change password)
- Onboarding (`(auth)/onboarding`, `pure_pool_backoffice_website/src/service/OnboardingService/`) → `GET /onboarding`, `POST /onboarding/pool` (registration steps 1–5 + review + success; photos via `/uploads`)
- Notifications (navbar bell/list): list, unread count, mark one/all read

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☑ | BOTH | GET | `/auth/me` | Get My Profile |  |
| 2 | ☑ | ☑ | BOTH | PATCH | `/auth/me` | Update My Profile | name, preferredLocale |
| 3 | ☑ | ☑ | BOTH | POST | `/auth/change-password` | Change My Password | currentPassword, newPassword |
| 4 | ☑ | ☑ | WEB? | POST | `/auth/request-verification` | Request Email Verification |  |
| 5 | ☑ | ☑ | WEB | GET | `/notifications` | List My Notifications |  |
| 6 | ☑ | ☑ | WEB | PATCH | `/notifications/{{notificationId}}/read` | Mark Notification as Read |  |
| 7 | ☑ | ☑ | BOTH | POST | `/uploads` | Upload Files | multipart: files, poolId |
| 8 | ☑ | ☑ | WEB? | POST | `/auth/me/deletion-request` | Request Account Deletion |  |
| 9 | ☑ | ☑ | WEB | GET | `/notifications/unread-count` | Count Unread Notifications |  |
| 10 | ☑ | ☑ | WEB | POST | `/notifications/read-all` | Mark All Notifications as Read |  |
| 11 | ☑ | ☑ | WEB | GET | `/onboarding` | Get My Onboarding Status |  |
| 12 | ☑ | ☑ | WEB | POST | `/onboarding/pool` | Save Pool Registration | location, specifications, shape, photos, equipmentNotes, submit |

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] Website onboarding: each step's form is mapped to the `POST /onboarding/pool` body; every "Next" saves a draft (`submit:false`), "Submit for review" sends `submit:true`, and the wizard resumes from `GET /onboarding` (`onboardingServer.ts`).
- [x] Website: `403 ACCOUNT_PENDING_REVIEW` → `/onboarding` is done in `clientFetch` (task 00). **Not testable yet:** no wired page calls a restricted endpoint until tasks 04–08, and the customer pages (my-pool, billing, …) are still mock. F02-00 and F02-02 are deferred to those tasks (their server pages must show their own pending state then).
- [x] `POST /auth/request-verification`: "Verify email" in the profile menu while `emailVerified` is false.
- [~] Onboarding progress: the wizard resumes at the right step and the "under review" screen shows for a submitted application (`nextStep`). The later steps (approved → quote → contract → active) belong to tasks 04, 07 and 08 as there is no data for them yet.
- [x] Types for every request/response, from the Postman example responses (admin: `I`-prefixed in `src/types`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message` (admin profile: spinner / "Try again"; bell: loading / empty / error with retry; onboarding page: error panel; saves: toast).
- [x] Dummy data removed ([ADR-0006 amendment](../../04-architecture/adr/0006-real-data-no-fake-actions.md)): website `MOCK_USER_PROFILE` and the mock profile/onboarding calls, the invented technician and visit date on the success screen, the "Setting up pool…" fake delay, the sample-photo picker; admin `Components/Profile/data.ts`, the `/admin/profile` endpoints and the commented-out blocks.
- [x] Static gates: admin `npm run build` passes; website `tsc --noEmit` and `eslint` on the changed folders pass. The website `npm run build` was not run because the owner's dev server is using `.next`.

## Browser test cases

The owner runs these by hand ([test plan](../test-plan.md)); a case is recorded as Pass only from the owner's report. Record the result and the Network-tab evidence in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F02-01 | Website: new pending customer completes onboarding with 2+ photos → submit → status shows waiting for review; admin later sees it in Sign-ups (phase 04). | Every step succeeds in the UI, data persists after reload |
| F02-02 | Website: pending customer opens /billing → handled (redirect or message), no crash. | Every step succeeds in the UI, data persists after reload |
| F02-03 | Both: edit profile name → persists after reload; change password → old one fails at login. | Every step succeeds in the UI, data persists after reload |
| F02-04 | Website: notification bell count matches `unread-count`; mark-all-read zeroes it. | Every step succeeds in the UI, data persists after reload |
| F02-00 | (From task 00, F00-07) Website: a pending customer triggers a restricted endpoint from the browser → `clientFetch` sends them to `/onboarding` | Redirect, no crash; server pages show their own pending state |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E02-01 | Get My Profile | Admin + Website | UI action sends `GET /auth/me` with Bearer auth, gets 2xx, UI reflects the result |
| E02-02 | Update My Profile | Admin + Website | UI action sends `PATCH /auth/me` with Bearer auth, gets 2xx, UI reflects the result |
| E02-03 | Change My Password | Admin + Website | UI action sends `POST /auth/change-password` with Bearer auth, gets 2xx, UI reflects the result |
| E02-04 | Request Email Verification | Website | UI action sends `POST /auth/request-verification` with Bearer auth, gets 2xx, UI reflects the result |
| E02-05 | List My Notifications | Website | UI action sends `GET /notifications` with Bearer auth, gets 2xx, UI reflects the result |
| E02-06 | Mark Notification as Read | Website | UI action sends `PATCH /notifications/{{notificationId}}/read` with Bearer auth, gets 2xx, UI reflects the result |
| E02-07 | Upload Files | Admin + Website | UI action sends `POST /uploads` with Bearer auth, gets 2xx, UI reflects the result |
| E02-08 | Request Account Deletion | Website | UI action sends `POST /auth/me/deletion-request` with Bearer auth, gets 2xx, UI reflects the result |
| E02-09 | Count Unread Notifications | Website | UI action sends `GET /notifications/unread-count` with Bearer auth, gets 2xx, UI reflects the result |
| E02-10 | Mark All Notifications as Read | Website | UI action sends `POST /notifications/read-all` with Bearer auth, gets 2xx, UI reflects the result |
| E02-11 | Get My Onboarding Status | Website | UI action sends `GET /onboarding` with Bearer auth, gets 2xx, UI reflects the result |
| E02-12 | Save Pool Registration | Website | UI action sends `POST /onboarding/pool` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Website `updateLanguageApi` → no separate endpoint; uses `PATCH /auth/me {preferredLocale}` (decided 2026-11-23).
- [x] `POST /auth/me/deletion-request`: the website profile menu gets a "Delete account" item with a confirm dialog (owner agreed to the default, 2026-11-23). The backend only records the request; the office removes the account.

**Plan decisions (2026-11-23, Planning)**

- **Admin profile** still points at `/admin/profile` and `/admin/profile/change-password`, which don't exist. Switch to `GET/PATCH /auth/me` and `POST /auth/change-password`. Editable: name, phone (and avatar through `/uploads` → `avatarUrl`). Email and role are read-only. Admin password rule is 10–72 characters, as the backend says. After a password change the backend revokes every session, so both apps end the session and go to login.
- **Website profile** is the navbar dropdown plus three modals (edit name/photo, password, language). They run on `ProfileServiceApi.ts` against `/auth/me`. Phone and email stay read-only in the modal (the design says "contact Support"). Language codes are the backend's `en/es/de/fr/nl`.
- **Email verification** (`POST /auth/request-verification`): a "Verify email" item in the profile menu, shown only while `emailVerified` is false. Backend only sends the email; entering the code is the existing `/register/verify` page.
- **Onboarding data model** now follows the backend body exactly (`POST /onboarding/pool` is `.strict()`): `location{address, city, postalCode, accessInstructions}`, `specifications{poolType, volumeLitres, length, width, depth, waterType, surfaceType}`, `shape`, `photos[]`, `equipmentNotes`, `submit`. Mapping: gate code + access notes → `accessInstructions` ("Gate code: X" first line, notes after); the equipment checklist is appended to `equipmentNotes` ("Checklist: …" last line) and parsed back on resume. UI-only fields that have no backend home and were never editable (filter, pump, heating, spa/infinity/lighting toggles) are removed from the model and the review screen.
- **Save flow:** each "Next" saves with `submit:false`; the first save creates the pool and returns its id, later saves send `poolId`. "Confirm" saves with `submit:true`. The backend marks the pool `PENDING_REVIEW` from the first save; only `signup.submittedAt` tells draft from submitted, which is what `GET /onboarding` `nextStep` reports (`POOL_DETAILS` → step 1, `SUBMIT_FOR_REVIEW` → review, `WAITING_FOR_APPROVAL` → "under review" screen, `DONE` → `/my-pool`, `VERIFY_EMAIL` → verify page).
- **Photos:** real `POST /uploads` (multipart `files`, max 4, 8 MB, JPEG/PNG/WebP). The URLs returned go into `photos[]`. Images render from the server origin through `resolveImageUrl`.
- **Success screen:** the invented technician and visit date were removed. It now says the application is under review (backend message).
- **Notifications:** a bell in the navbar with the unread badge (`/notifications/unread-count`, refreshed every minute and on open), a list panel (`/notifications`), mark one read on click, "Mark all as read".
- Known leftover for later tasks: Pool Settings / My Pool / Billing / Quotes pages still show mock data until their tasks.
- 

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

Needs app task 01. A pending customer may call everything in this task (`/auth/*`, `/onboarding*`, `/uploads`, `/notifications*`).

### CA — customer app (`purepool_main_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

**Screens:** Home header (name, avatar), `(tabs)/profile`, `(main)/edit-profile`, `password-security`, `change-password`, `language`, `notification-settings`, and the pool registration wizard `(auth)/pool-location` → `pool-specifications` → `pool-shape` → `pool-photos` → `equipment-notes` → `confirmation` → `all-set` (`src/features/pool-registration/store.ts`, `src/features/profile/`).

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/auth/me` | Splash, Home header, Profile, Edit profile |
| 2 | ☑ | ☐ | PATCH | `/auth/me` | Edit profile `{name, avatarUrl}`; Language `{preferredLocale}` |
| 3 | ☑ | ☐ | POST | `/auth/change-password` | Change password |
| 4 | ☑ | ☐ | POST | `/auth/me/deletion-request` | Password & security → Delete account |
| 5 | ☑ | ☐ | POST | `/uploads` | Pool photos, avatar |
| 6 | ☑ | ☐ | GET | `/onboarding` | Resume the wizard at `nextStep` (after sign-in / OTP) |
| 7 | ☑ | ☐ | POST | `/onboarding/pool` | Wizard steps (save progress) and Confirmation → Submit (`submit:true`) |
| 8 | ☑ | ☐ | GET | `/notifications/unread-count` | Home bell dot, if the design shows one |
| — | | | GET/PATCH/POST | `/notifications`, `/:id/read`, `/read-all` | **New screen** (decided 2026-11-30, [D-09](../need-to-discussion.md#d-09)): Notifications list opened from the bell |

**Wizard field mapping** (backend enums in `backend_purepool/src/middleware/workflow-validation.js`)

| App (`store.ts`) | Backend `POST /onboarding/pool` |
|---|---|
| Address, city (fixed list), postal code, access instructions | `location:{address (required), city, postalCode, accessInstructions}`; no coordinates (Q-19) |
| Pool type Residential / Commercial / I don't know | `RESIDENTIAL` / `COMMERCIAL` / `UNKNOWN` |
| Water Saltwater / Chlorine / I don't know / Other | `SALTWATER` / `CHLORINE` / `UNKNOWN` / `OTHER` |
| Surface Tile (Gresite) / Liner / Vinyl / Polyester / Fibreglass / I don't know / Other | `TILE` / `LINER_VINYL` / `POLYESTER_FIBREGLASS` / `UNKNOWN` / `OTHER` |
| Shapes `rectangular, square, circular, oval, kidney, l_shaped, infinity_1/2/3, special_lagoon` | `RECTANGULAR, SQUARE, CIRCULAR, OVAL, KIDNEY_CURVED, L_SHAPED, INFINITY_1_SIDE/2_SIDE/3_SIDE, SPECIAL_LAGOON` |
| Volume in litres | `volumeLitres` (stored as m³, Q-27) |
| Length, width, depth "D (m)" | `length`, `width`, `depth` |
| Up to 4 photos | upload first, then `photos: [url]` (max 4) |
| Equipment notes | `equipmentNotes` (≤ 8000) |

**Tasks**

- [x] Profile and Home show `/auth/me` (`name`, `avatarUrl`) instead of "Evelyn" and the hard-coded avatar. The "Premium plan · Since 2026" line needs `GET /contracts` (task 07, 403 until approved): show nothing for a pending customer.
- [x] Edit profile: only the name is editable in the design; the avatar goes through `POST /uploads` then `avatarUrl`.
- [x] Change password: 10–72 characters; check whether the response returns new tokens, otherwise send the user to sign-in (the backend bumps `tokenVersion`).
- [x] Delete account only **records a request** (`{deletionRequestedAt, message}`); the session stays valid. The Flutter design signs out immediately. Show the backend message and keep the user signed in until the owner decides otherwise ([Q-49](../../01-discovery/qa.md)).
- [x] Language: map English / Spanish / German / French / Dutch → `en / es / de / fr / nl`; read the current value from `/auth/me`. Translating the app's text is not part of this task.
- [x] **New:** Notifications list (bell) and Notification settings toggles, in the app's existing design ([D-09](../need-to-discussion.md#d-09), decided 2026-11-30); the backend keys are `email, push, visitReminders, reports, billing`.
- [x] Wizard: save each step with `POST /onboarding/pool` (no `submit`), submit on Confirmation with `submit:true`; keep the returned `pool._id`. Confirmation shows the user's own name, email and phone from `/auth/me`.
- [x] After submit (pending account): a 403 `ACCOUNT_PENDING_REVIEW` on any other screen shows the "being reviewed" state from task 00.
- [x] Delete the mock data: `profile/data.ts` user block, `homeData.ts` name, the wizard's fake submit delay.

**Device test cases**

| ID | Scenario | Expected |
|---|---|---|
| CA 02-01 | New account: fill the wizard with 2 photos, submit | Back Office › Sign-ups shows the application with the same data and photos |
| CA 02-02 | Close the app half-way through the wizard and reopen | Wizard resumes at the saved step |
| CA 02-03 | Edit name and avatar | Profile and Home show the new values after a reload |
| CA 02-04 | Change password, then sign in with the new one | Works; the old password fails |
| CA 02-05 | Change language to Deutsch | `PATCH /auth/me {preferredLocale:"de"}` returns 2xx; Language screen shows Deutsch after a reload |
| CA 02-06 | Delete account → confirm | Backend message shown; Back Office sees the request |

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

**Screens:** `(tabs)/profile`, `(main)/edit-profile`, `password-security`, `change-password`, `language`, `notification-settings`, Home bell.

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/auth/me` | Profile, Edit profile, Home avatar; `id` is the technician id used by task 09 |
| 2 | ☑ | ☐ | PATCH | `/auth/me` | `{name, avatarUrl}`, `{preferredLocale}`. **Never send `phone`** (403 for technicians; phone is office-managed) |
| 3 | ☑ | ☐ | POST | `/auth/change-password` | Change password (session revoked → sign in again) |
| 4 | ☑ | ☐ | POST | `/auth/me/deletion-request` | Delete account (request only, Q-49) |
| 5 | ☑ | ☐ | POST | `/uploads` | Avatar (visit photos use it in task 09) |
| 6 | ☑ | ☐ | GET | `/notifications/unread-count` | Home bell dot (or `counts.unreadNotifications` from task 05) |
| 7 | ☑ | ☐ | GET/PATCH/POST | `/notifications`, `/:id/read`, `/read-all` | **New screen:** Notifications list from the bell, plus Notification settings toggles (`PATCH /auth/me {notificationPreferences}`) ([D-11](../need-to-discussion.md#d-11), decided 2026-11-30) |

**Tasks:** same profile, language, password and delete-request rules as CA. The Profile line "Premium plan · Since 2026" has no backend source for a technician ([Q-48](../../01-discovery/qa.md)); hide it until answered. Delete `profile/data.ts` user mocks.

**Device test cases:** TA 02-01 edit name + avatar (persists); TA 02-02 change password then sign in again; TA 02-03 language change persists; TA 02-04 delete request shows the backend message.

### Built 2026-11-30 (CA and TA, `tsc` and `expo lint` pass with 0 errors)

- **Both apps:** Profile (name, avatar from `/auth/me`; the plan line is hidden), Edit profile (name + avatar via upload; only changed keys are sent; TA never sends `phone`), Change password (the backend revokes all sessions, so the app signs out and opens sign-in; a wrong current password is shown as a normal error, not "session expired"), Delete account (shows the backend message, the user stays signed in), Language (en/es/de/fr/nl, current value from `/auth/me`, a failed save reverts), Notifications list (new screen, `(main)/notifications`, from the Home bell: unread dot, tap = mark read, "Mark all as read", pull-to-refresh; no deep links yet because the target screens come in later tasks), Notification settings (new content: push, email, visitReminders, reports, billing, partial `PATCH /auth/me`), Home bell dot from `/notifications/unread-count`.
- **CA only:** Home header name + avatar; pool registration wizard saved step by step with `POST /onboarding/pool` (the returned `poolId` is sent on every later save, photos are uploaded first, volume as `volumeLitres`, submit = `submit:true`), resume via `GET /onboarding`, Confirmation shows name, email, phone from `/auth/me`.
- **Deviations to confirm:** (CA) All Set "Got It" opens the tabs instead of signing out and in (the customer is already signed in as pending); (CA) Confirmation "Edit" on Your Details opens Edit profile (only the name is editable); (both) the delete dialog text ("permanent and cannot be undone") is the Flutter text although the backend only records a request; (both) the two new settings screens use different toggles: CA the stock switch in the brand colour, TA the sign-in checkbox control (the design has neither): align them if the UI team prefers one.
- Mock data removed: the user blocks and edit-profile defaults in `profile/data.ts`, `languageStore.ts`, Home header constants.

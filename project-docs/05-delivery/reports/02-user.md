# Phase 02 — User · Report

| Field | Value |
|---|---|
| Plan | [tasks/02-user.md](../tasks/02-user.md) |
| Status | Done with known gaps. 15 of 17 cases pass (owner, manual). F02-00 and F02-02 can't be tested yet and move to tasks 04–08 |
| Dates | started 2026-11-23 · finished 2026-11-23 |
| Tested against | backend `http://localhost:5000`, the instance the owner was already running. The backend was not started, changed or edited by us |
| Frontend commits | none yet; changes are uncommitted in both app repos, waiting for the owner's go-ahead |
| Test accounts used | the owner's own test CUSTOMER (website); a staff account for the admin profile. No emails or passwords are written here |
| Test data created | edits to the owner's test customer (name, language, photo, a draft pool with photos, a submitted sign-up, a deletion request) in the shared Atlas DB. Clean up through the office if needed |

## 1. Summary

All 12 requests of the User folder are wired. On the website a customer can edit name and photo, change language and password, ask for account deletion and request a new email code from the profile menu; the pool registration wizard saves a draft at every step, uploads real photos, resumes from the server and submits for review; the navbar bell shows the unread count and the list. The admin profile page reads and updates the signed-in staff member and changes the password. The owner ran the manual checklist and reported that everything works. The pending-customer redirect cases (F02-00, F02-02) wait for the customer pages that call restricted endpoints (tasks 04–08).

## 2. Done

| Endpoint / feature | App | Files changed | Notes |
|---|---|---|---|
| `GET /auth/me` — Get My Profile | Both | website `lib/useSessionUser.ts` · admin `redux/features/auth/authApi.ts` (already from task 01), `Components/Profile/ProfileDetailsTab.tsx` | Admin page shows a spinner, then the form, or an error with "Try again". No dummy user |
| `PATCH /auth/me` — Update My Profile | Both | website `components/profile/EditProfileModal.tsx`, `LanguageModal.tsx`, `service/ProfileService/ProfileServiceApi.ts` · admin `redux/features/profile/profileApi.ts` | Website: name, photo, `preferredLocale` (en/es/de/fr/nl). Admin: name, phone, photo. Only changed fields are sent. The shown user updates everywhere at once |
| `POST /auth/change-password` — Change My Password | Both | website `UpdatePasswordModal.tsx` · admin `ProfilePasswordTab.tsx` | 10–72 characters like the backend. A wrong current password keeps the dialog open (401 is treated as an answer, not a lost session). Success ends the session and goes to login |
| `POST /auth/request-verification` | Website | `ProfileDropdown.tsx` | "Verify email" in the profile menu while the email is unverified, then to `/register/verify` |
| `POST /auth/me/deletion-request` | Website | `DeleteAccountModal.tsx`, `ProfileDropdown.tsx` | Confirm dialog; the account stays and the office confirms by email |
| `POST /uploads` — Upload Files | Both | website `service/UploadService/UploadServiceApi.ts`, `Step4Photos.tsx`, `EditProfileModal.tsx` · admin `utils/apiFiles.ts` (existing helper), `ProfileDetailsTab.tsx` | Multipart `files`, JPG/PNG/WebP, 8 MB, up to 4; checked in the browser before sending |
| `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` | Website | `components/shared/NotificationBell.tsx`, `service/NotificationService/NotificationServiceApi.ts`, `Navbar.tsx` | Badge refreshed every minute while the tab is visible; list with loading, empty and error states; a failed "mark as read" is rolled back |
| `GET /onboarding` — Get My Onboarding Status | Website | `service/OnboardingService/onboardingServer.ts`, `app/(auth)/onboarding/page.tsx` | Server-side. Unverified → verify page, draft → review screen with the saved data, submitted → "under review", approved → `/my-pool`, load failure → error panel |
| `POST /onboarding/pool` — Save Pool Registration | Website | `service/OnboardingService/OnboardingServiceApi.ts`, `OnboardingClient.tsx`, `Step1`–`Step5`, `StepReview.tsx`, `StepSuccess.tsx` | Draft at every "Next", `submit:true` on "Submit for review". The first save creates the pool; later saves send its `poolId` |
| Unverified-email navbar | Website | `Navbar.tsx`, `ProfileDropdown.tsx`, `lib/useSessionUser.ts` | Until the code is entered: label "Email not verified", visitor menu, no bell, and the profile menu offers only "Verify email" and "Log out" |
| No fallback data rule | Both | [ADR-0006 amendment](../../04-architecture/adr/0006-real-data-no-fake-actions.md) | Recorded as the owner's rule during this task |

Dummy data removed: website `MOCK_USER_PROFILE` and the mock profile/onboarding calls, the invented technician and visit date and the fake "Setting up pool…" delay on the success screen, the sample-photo picker; admin `Components/Profile/data.ts`, the `/admin/profile` endpoints and the commented-out blocks.

Static gates: admin `npm run build` passes; website `tsc --noEmit` and `eslint` on the changed folders pass. The website `npm run build` was not run because the owner's dev server uses `.next`; run it once before deploying.

## 3. Remaining

| Item | Why not done | Next step / owner |
|---|---|---|
| F02-00 and F02-02: pending customer hits a restricted endpoint / opens `/billing` | No wired page calls a restricted endpoint yet, and my-pool, billing, quotes and documents are still mock | The redirect already exists in `clientFetch` (task 00). Test it when tasks 04–08 wire those pages; their server pages also need their own pending state |
| Onboarding progress after approval (approved → quote → contract → active) | There is no data for those steps yet | Tasks 04, 07 and 08 |
| "Admin sees the submitted sign-up" (second half of F02-01) | The Sign-ups screen belongs to task 04 | Check it in task 04 |
| Pool Settings, My Pool, Billing, Quotes and Documents still show mock data | Each belongs to its own task | Tasks 06–08 (and the no-fallback rule applies when they are wired) |
| Avatar on the admin sidebar | Shown from `avatarUrl` but only checked on the profile page | Look at it during any later admin test |

## 4. Problems found and how they were handled

| # | Problem | Where | Cause | Handling | Status |
|---|---|---|---|---|---|
| 1 | The admin profile called `/admin/profile` and `/admin/profile/change-password` | Admin | Endpoints from the old project; they don't exist here | Switched to `GET/PATCH /auth/me` and `POST /auth/change-password` | Fixed |
| 2 | A wrong current password could look like an expired session and trigger a refresh | Both | A 401 on `/auth/change-password` went through the refresh path | The path was added to the list of public/auth paths where 401 is a real answer | Fixed |
| 3 | The onboarding body would have been rejected by the backend | Website | `POST /onboarding/pool` is strict; the old form had fields with no backend home | Form model rebuilt around the backend body; gate code and access notes share `accessInstructions`, the equipment checklist is stored at the end of `equipmentNotes` and read back on resume; unused toggles removed | Fixed |
| 4 | The "Pending review" label showed for an account that had not verified its email, and the full menu, bell and My Pool links were available | Website navbar | `accountStatus` is `PENDING_REVIEW` from sign-up on, even before the email is verified | Unverified accounts now get "Email not verified", the visitor menu, no bell, and a two-item profile menu (owner's request) | Fixed |
| 5 | Set-state-in-effect lint errors in two modals | Website | Resetting form state inside an effect | The parent remounts the modal on open (`key`), so no effect is needed | Fixed |

## 5. Test results (browser)

Run by the owner by hand against the local backend (evidence: the owner's report, "all checks done"). The report is one overall confirmation of the checklist the owner was given, not a note per case.

| ID | Scenario | Result | Evidence / notes |
|---|---|---|---|
| F02-01 | New pending customer completes onboarding with photos → submit → "under review"; reload keeps it | Pass | owner, manual. The "admin sees it in Sign-ups" part moves to task 04 |
| F02-02 | Pending customer opens `/billing` → handled | Not run | Deferred to tasks 04–08 (see section 3) |
| F02-03 | Edit profile name persists after reload; changed password → old one fails at login | Pass | owner, manual (website; admin password tab with a staff account) |
| F02-04 | Bell count matches `unread-count`; mark all read zeroes it | Pass | owner, manual |
| F02-00 | Pending customer triggers a restricted endpoint → `/onboarding` | Not run | Deferred to tasks 04–08 |
| E02-01 | Get My Profile | Pass | owner, manual (website and admin) |
| E02-02 | Update My Profile | Pass | owner, manual (website and admin) |
| E02-03 | Change My Password | Pass | owner, manual (website and admin) |
| E02-04 | Request Email Verification | Pass | owner, manual |
| E02-05 | List My Notifications | Pass | owner, manual |
| E02-06 | Mark Notification as Read | Pass | owner, manual |
| E02-07 | Upload Files | Pass | owner, manual (onboarding photos, avatar) |
| E02-08 | Request Account Deletion | Pass | owner, manual |
| E02-09 | Count Unread Notifications | Pass | owner, manual |
| E02-10 | Mark All Notifications as Read | Pass | owner, manual |
| E02-11 | Get My Onboarding Status | Pass | owner, manual |
| E02-12 | Save Pool Registration | Pass | owner, manual |

**Totals:** 15 pass · 0 fail · 2 not run (deferred, not blocked by the backend) (of 17).

## 6. Contract deviations

- `POST /auth/request-verification` returns `{ verified: true }` with no email when the account is already verified, and `{ message }` otherwise; the Postman example shows only the first. The code handles both.
- `GET /notifications` puts the unread total in `meta.unread`, which is not in the shared list-meta type; the notification service reads it explicitly.
- `GET /auth/me` also returns `avatarUrl` and `deletionRequestedAt`, which the Postman example omits. They are in the types now.

None needs the backend team.

## 7. Notes for the next phase

- Customers: sign-ups submitted from onboarding are waiting in the shared DB for review in task 04 (Customers / Sign-ups). Approving one creates an installation quote.
- Task 04 is also where F02-00 / F02-02 can first be tested: the customer pages must call real endpoints and show their own pending state.
- Every later wired screen follows the no-fallback rule: loading, empty or error states only, never sample values.
- Uploads: the website helper is `service/UploadService/UploadServiceApi.ts`; the admin one is `utils/apiFiles.ts` (`uploadFiles`).

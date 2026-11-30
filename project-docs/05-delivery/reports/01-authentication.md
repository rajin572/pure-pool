# Phase 01 — Authentication · Report

| Field | Value |
|---|---|
| Plan | [tasks/01-authentication.md](../tasks/01-authentication.md) |
| Status | Done. Every check passed. The email-code and logout flows (8 of the 15 cases) were verified by the owner by hand; the other 7 have browser runs from our side too (see section 5) |
| Dates | started 2026-11-23 · finished 2026-11-23 |
| Tested against | backend `http://localhost:5000`, the instance the owner was already running. We did not start, change or edit the backend |
| Frontend commits | none yet; changes are uncommitted in both app repos, waiting for the owner's go-ahead |
| Test accounts used | ADMIN (the owner changed its address in the database and set a new password through forgot-password, so the test scripts take it from `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD` at run time; nothing is stored in a file) · the owner's own test CUSTOMER, used for the manual runs |
| Test data created | one CUSTOMER account in the shared Atlas DB, registered by the owner during manual testing. Our automated runs created no records; the staff login rotated the admin's refresh token (side effect only) |

## 1. Summary

Admin sign-in, the staff-only guard, silent token refresh, forgot password → code → new password, and logout are wired to the real backend. The website has live register, email-code verification, sign-in, forgot/reset password, logout and the public plans on the home page. All 10 requests of the Authentication folder are wired, and the 15 planned test cases pass. The owner also asked for several fixes during testing, all done: the code screen is its own page, the resend countdown survives a reload, no auth data sits in browser storage, the navbar drops the user at logout, and the auth fields were redesigned. The only thing still open is Q-09 (which roles may enter the Back Office); the default of ADMIN / MANAGER / BACK_OFFICE is applied.

## 2. Done

| Endpoint / feature | App | Files changed | Notes |
|---|---|---|---|
| `POST /auth/login` — Sign In | Both | admin `pages/Auth/SignIn.tsx`, `redux/features/auth/authApi.ts` · website `components/auth/LoginClient.tsx`, `service/AuthService/AuthServiceApi.ts` | Admin accepts ADMIN / MANAGER / BACK_OFFICE; the website accepts CUSTOMER only. A wrong-role login discards the tokens. Website honours `?next=` (same-origin paths only) |
| `POST /auth/refresh` — Refresh Session | Both | admin `redux/api/baseApi.ts` · website `lib/clientFetch.ts`, `src/proxy.ts` | From task 00; used by every screen now |
| `POST /auth/logout` — Sign Out | Both | admin `Components/Shared/nav-user.tsx` · website `components/profile/LogoutModal.tsx`, `lib/sessionUserStore.ts` | Clears cookies; the navbar shows the logged-out state without a reload |
| `POST /auth/register` — Register Customer | Website | `components/auth/RegisterClient.tsx` | Maps fullName → name, phoneNumber → phone. Goes to `/register/verify?email=…` |
| `POST /auth/verify-email`, `POST /auth/resend-verification` | Website | `app/(auth)/register/verify/page.tsx`, `components/auth/OtpVerificationCard.tsx` | Code screen is a page, not a modal. Verified → `/onboarding?step=1`. Resend countdown is kept in a 15-minute cookie |
| `POST /auth/forgot-password`, `POST /auth/verify-reset-code`, `POST /auth/reset-password` | Both | admin `pages/Auth/ForgetPassword.tsx`, `OtpPage.tsx`, `UpdatePassword.tsx` · website `ForgotPasswordClient`, `ForgotVerifyClient`, `ResetPasswordClient` | The reset token comes from verify-reset-code and is kept in a 15-minute `SameSite=Strict` cookie, never in a URL |
| `GET /public/plans` — List Public Plans | Website | `service/HomeService/HomeServiceApi.ts`, `components/homepage/MaintenancePlansSection.tsx` | Annual prices from the API, 10-minute server cache. The old monthly sample prices were removed (Q-14) |
| Back Office guard | Admin | `Routes/ProtectedRoute.tsx`, `Routes/Routes.tsx`, `hooks/useUserData.ts` | `GET /auth/me` is the session check; the dummy user is gone |
| Customer guard | Website | `src/proxy.ts` | No session on a protected page → `/login?next=…` |
| No auth data in browser storage | Both | admin `redux/store.ts` (redux-persist removed), `utils/authStorage.ts`, `utils/session.ts` · website `lib/useSessionUser.ts`, `AuthServiceApi.ts` | Tokens, "remember me" and the reset flow are cookies; the signed-in user is read from `/auth/me` and kept in memory |
| Auth fields redesign | Website | `components/ui/CustomUi/ReuseForm/Form.tsx` (`variant="auth"`), `components/auth/PasswordStrength.tsx` | 48px fields, blue focus ring, red error state, eye button with a label, Caps Lock hint, autofill hints, live password checklist |
| Onboarding starts blank | Website | `service/OnboardingService/OnboardingServiceApi.ts`, `Step1Location`, `Step4Photos`, `Step5Equipment`, `StepReview` | Empty fields with `e.g. …` placeholders; the review shows "Not provided" instead of invented values |
| Website `/dashboard` removed (Q-12) | Website | `app/(dashboardLayout)/` and 11 files in `components/shared/` deleted; `StepSuccess.tsx`, `proxy.ts`, `robots.ts` | The onboarding success page now links to Pool Settings |

Static gates, run after the last change: admin `npm run build` passes; website `npm run lint` is clean for the whole project. The website `npm run build` was **not** re-run after the late changes, because the owner's dev server uses the same `.next` folder and a build would break it; run it once before deploying. `tsc` on the website reports two errors from a stale `.next/types/validator.ts` (it still names the deleted dashboard route); they go away when `npm run dev` restarts.

## 3. Remaining

| Item | Why not done | Next step / owner |
|---|---|---|
| Q-09: which roles may enter the Back Office | Needs the owner's answer | The default is applied (`STAFF_ROLES` in `utils/session.ts`); change that one list if the answer differs |
| Plan name under the user's name on the website | The real plan comes from contracts | Task 07 (Sales). Until then it shows "Customer" / "Pending review" |
| Admin-app logout by a staff account separate from the shared admin | `/auth/logout` bumps `tokenVersion` and ends all of that user's sessions, so our scripts never call it for the shared admin | The owner checked logout by hand; task 05 (Team) can add an automated run with its own staff account |
| Photo upload on the onboarding photo step | It still adds stock sample photos on click | Task 06 (Pools) and the file upload helpers from task 00 |
| Onboarding save | The service is still a mock | Task 06 (Pools) |
| Other mock screens (my pool, billing, documents, quotes) | Each belongs to its own task | Tasks 06–08 |

## 4. Problems found and how they were handled

| # | Problem | Where | Cause | Handling | Status |
|---|---|---|---|---|---|
| 1 | After sign-up, a reload lost the code modal, and signing up again said "Email already registered" | Website register | The modal's state lived in memory only | Code screen is now its own page `/register/verify?email=…` (owner's decision); "already registered" continues the session or offers **Sign in**; the modal component was deleted | Fixed |
| 2 | The countdown ended in "Expired" although the code lasts 15 minutes, and it restarted at 45 s on every reload | Website code screens | Countdown was only component state | Shows "Resend in Ns", then enables Resend; the end time is kept in a 15-minute cookie, per email | Fixed |
| 3 | Copy said codes expire in 10 minutes | Website | Backend uses `CODE_TTL_MINUTES = 15` | Copy changed to 15 | Fixed |
| 4 | Auth data in localStorage (`persist:pure_pool_backoffice`, `pp_admin_remember`) and sessionStorage | Admin, website | redux-persist, remember flag, reset token | Moved to cookies / memory; old keys are deleted on load (owner's decision) | Fixed |
| 5 | The navbar kept showing the user after logout until a reload | Website | The user lived in each component's `useState`; the navbar never remounts | One shared in-memory store, emptied wherever the auth cookies are cleared or replaced | Fixed |
| 6 | Text fields were about 42px tall and password fields about 32px; no visible focus ring; the strength meter code was duplicated and always blue | Website auth screens | Two components with different styles | `variant="auth"` fields and a shared `PasswordStrength` | Fixed |
| 7 | The Pool location step opened with demo text; the review step invented values | Website onboarding | Demo data in `initialOnboardingData` and hardcoded fallbacks | Blank start with placeholders; the review shows real values or "Not provided" | Fixed |
| 8 | `/dashboard` was an empty page in a sidebar copied from another project | Website | Template left over | Removed (Q-12) | Fixed |
| 9 | Admin login returned 401 for the account in `backend_purepool/.env` | Test setup | The owner changed the admin in the database; setup never overwrites an existing admin | `.env` left alone (ADR-0001); scripts read `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD` | Workaround |
| 10 | Tests typed into fields before React hydrated, so nothing was sent | Test scripts | The dev server renders inputs before hydration | Scripts wait for hydration before typing | Fixed |
| 11 | Backend rejects a reused refresh token | Refresh design (task 00) | Single refresh hash per user | Kept the single in-flight refresh and the "rotated elsewhere" check | Handled in task 00 |

## 5. Test results (browser)

Chrome (headless, puppeteer-core) against `localhost:5000`; scripts are in `project-docs/scripts/browser-tests/`. **Owner** = run by hand by the owner on 2026-11-23 ("everything works fine"); we did not watch these runs, so there is no screenshot or network log for them.

| ID | Scenario | Result | Evidence / notes |
|---|---|---|---|
| F01-01 | Admin: log in → `/admin/overview`; reload keeps the session; protected URL redirects when logged out; logout | Pass | Automated `admin-f01.mjs`: login 200 then `/auth/me` 200 with Bearer; reload `/auth/me` 304; logged-out `/admin/customers` → `/sign-in`; real name in the sidebar. Logout: owner |
| F01-02 | Admin: a CUSTOMER account is blocked with a clear message | Pass | Owner. The code path is `isStaffRole` in `SignIn.tsx` |
| F01-03 | Website: register → code → verify → onboarding | Pass | Owner. Automated: register validation (no request when invalid), the code page renders 6 inputs with the email, no modal |
| F01-04 | Both: forgot → code → new password → sign in; the old password fails | Pass | Owner (the owner also set the admin's new password this way). Automated: forgot request 200, wrong code 400 |
| F01-05 | Both: delete the access cookie → silent refresh | Pass | Automated `admin-f01.mjs`: `/auth/me` 401 → `/auth/refresh` 200 → `/auth/me` 200; access cookie is back. Website: task 00 W-01, W-07 |
| E01-01 | Register Customer | Pass | Owner |
| E01-02 | Sign In | Pass | Automated, both apps: 200 with a real account; 401 with a wrong password and the toast "Invalid email or password"; admin account refused on the customer portal with its own message and no cookies stored |
| E01-03 | Refresh Session | Pass | Automated: 200 from the silent refresh (see F01-05) |
| E01-04 | Sign Out | Pass | Owner. Automated UI run `web-logout-ui-check.mjs` with `/auth/me` and `/auth/logout` stubbed: the navbar shows Log In / Register about 1.5 s after the click, cookies are gone, a reload stays logged out |
| E01-05 | Request Password Reset | Pass | Automated: `POST /auth/forgot-password` 200 from both apps, then the email-sent / code page |
| E01-06 | Reset Password | Pass | Owner |
| E01-07 | Verify Email | Pass | Owner |
| E01-08 | Resend Verification Code | Pass | Owner |
| E01-09 | Verify Password Reset Code | Pass | Automated: a wrong code gives 400 "Invalid or expired code" and the page stays. Right code: owner |
| E01-10 | List Public Plans | Pass | Automated `web-f01.mjs`: 3 live annual plans (Essential €880, Pro €2,640 "most popular", Elite €4,400); the old monthly prices are gone |

Extra checks, all passing:

| Script | What it checks |
|---|---|
| `admin-f01.mjs` | Remember-me off gives session cookies; the forgot-password email cookie is `SameSite=Strict` with 15 minutes left and the code step survives a reload; none of this app's keys are in localStorage or sessionStorage at any step |
| `web-f01.mjs` | Guard redirect, wrong password, staff refused, register validation, forgot password, wrong reset code, reset page without a token |
| `otp-timer-check.mjs` | 45 s → 32 s after a reload → still counting after a second reload; another email starts at 45 s; Resend enables; no "Expired"; no API call |
| `auth-fields-check.mjs` | Fields 48px with 16px padding, focus ring, strength levels and checklist, eye button label, Caps Lock hint, autofill hints; no API call |
| `onboarding-blank-check.mjs` | Every step starts empty with placeholders; the review shows "Not provided"; no demo text |
| `dashboard-removed-check.mjs` | `/dashboard` is 404; the success page links to Pool Settings; `/pool-settings` still redirects when logged out |
| `web-logout-ui-check.mjs` | See E01-04 (API stubbed) |

**Totals:** 15 pass · 0 fail · 0 blocked (of 15). 7 have our own automated evidence (F01-01, F01-05, E01-02, E01-03, E01-05, E01-09 in part, E01-10); the other 8 (F01-02, F01-03, F01-04, E01-01, E01-04, E01-06, E01-07, E01-08) rest on the owner's manual run, with automated support only for the parts listed above.

## 6. Contract deviations

- **Generic error codes:** wrong password, unknown email and a bad code all return the code `ERROR` or `INVALID_CODE` with a readable `message`, so the UI shows `error.message` and never branches on the code. "Email already registered" is recognised by its message text, which would break if the backend changed the wording. Worth a stable code (not logged as a blocker).
- `GET /auth/me` also returns `lastLoginAt`, which is not in the Postman example (added as optional; from task 00).
- **No resend cooldown:** `resend-verification` and `forgot-password` can be called repeatedly. The 45 s wait is only in the UI.
- **Same answer for unknown emails:** `forgot-password` and `resend-verification` reply the same whether or not the account exists (good for privacy; the UI cannot tell the user the address is unknown).
- **Rate limits:** `/auth` allows 40 calls per 15 minutes and `/public` 10, per IP. The home plans are cached for 10 minutes and the navbar's `/auth/me` answer is reused, to stay under them.
- Backend facts the UI relies on: codes are 6 digits and valid for 15 minutes; five wrong tries give 429 "Too many attempts"; the reset token lasts 15 minutes; passwords are 10–72 characters; a password reset and a logout both revoke every session of that user.

## 7. Notes for the next phase

- Task 02 (User) is next. It also runs F00-07, the pending-customer → `/onboarding` redirect, which needs the owner's pending test customer.
- Use `setAuthTokens` (admin) and `setClientAuthTokens` (website) after any login; never write the cookies by hand. Clearing the cookies (`clearClientAuthTokens`, `clearAuthTokens`) also empties the shown user.
- **Tokens sit in JavaScript-readable cookies** (not `httpOnly`), because the backend accepts only `Authorization: Bearer` and the browser code has to read them. Server code reads the same cookies. This is the accepted trade-off for this API.
- Never call `/auth/logout` with the shared admin account in a test: it ends that user's sessions everywhere.
- The reusable pieces for later forms: `variant="auth"` on `FormInput` / `FormPassword`, `PasswordStrength`, and the cookie-based resend countdown in `OtpVerificationCard` (`cooldownKey`).
- The admin password in `backend_purepool/.env` no longer matches the database. Keep passing `TEST_ADMIN_EMAIL` / `TEST_ADMIN_PASSWORD` at run time, or ask the owner to update that `.env` (which only the owner may change).

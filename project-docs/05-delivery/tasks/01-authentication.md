# Phase 01 — Authentication

| Status | Started | Finished | Report |
|---|---|---|---|
| Done | 2026-11-23 | 2026-11-23 | [reports/01-authentication.md](../reports/01-authentication.md) |

Postman folder **Authentication**: 10 requests, **10 in scope**.

## Depends on

Phase 00 (Bearer header, envelope unwrap, refresh flow, env URLs).

## Screens and files

**Admin dashboard**

- Login + forgot/verify/reset password pages (`pure_pool_backoffice_admin_dashboard/src/pages/Auth/`)
- `pure_pool_backoffice_admin_dashboard/src/redux/features/auth/authApi.ts`, `authSlice.ts` (store `user` + tokens from the login response)
- `pure_pool_backoffice_admin_dashboard/src/Routes/ProtectedRoute.tsx`, `AuthRedirect` in `pure_pool_backoffice_admin_dashboard/src/Routes/Routes.tsx` (re-enable; allow roles ADMIN/MANAGER/BACK_OFFICE, which are upper-case in the API; confirm with [Q-09](../../01-discovery/qa.md))

**Website**

- `(auth)` pages: login, register, register/verify, forgot-password (+verify, email-sent), reset-password (+success)
- `pure_pool_backoffice_website/src/service/AuthService/AuthServiceApi.ts`
- Home pricing section → `GET /public/plans` (`HomeService`)

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☑ | WEB | POST | `/auth/register` (no auth) | Register Customer | name, email, password |
| 2 | ☑ | ☑ | BOTH | POST | `/auth/login` (no auth) | Sign In | email, password |
| 3 | ☑ | ☑ | BOTH | POST | `/auth/refresh` (no auth) | Refresh Session | refreshToken |
| 4 | ☑ | ☑ | BOTH | POST | `/auth/logout` | Sign Out |  |
| 5 | ☑ | ☑ | BOTH | POST | `/auth/forgot-password` (no auth) | Request Password Reset | email |
| 6 | ☑ | ☑ | BOTH | POST | `/auth/reset-password` (no auth) | Reset Password | resetToken, newPassword |
| 7 | ☑ | ☑ | WEB | POST | `/auth/verify-email` (no auth) | Verify Email | email, code |
| 8 | ☑ | ☑ | WEB | POST | `/auth/resend-verification` (no auth) | Resend Verification Code | email |
| 9 | ☑ | ☑ | BOTH | POST | `/auth/verify-reset-code` (no auth) | Verify Password Reset Code | email, code |
| 10 | ☑ | ☑ | WEB | GET | `/public/plans` (no auth) | List Public Plans |  |

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] Admin: replace the old OTP flow (`forgot-password-otpByEmail`, `otp-match`, header-token swaps) with forgot-password → verify-reset-code (returns `resetToken`) → reset-password `{resetToken, newPassword}`. Remove the forget-token cookies.
- [x] Admin login: reject CUSTOMER and TECHNICIAN roles in the UI (backend logs them in fine).
- [x] Save `accessToken` + `refreshToken` in cookies; logout calls `POST /auth/logout`, then clears the cookies and the persisted auth slice.
- [x] Website register returns tokens and the user is `PENDING_REVIEW` → route to verify, then onboarding.
- [x] Map backend `error.code` values (invalid credentials, unverified email, suspended) to readable messages.
- [x] Types for every request/response, from the Postman example responses (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces.
- [x] Admin `npm run build` and website `npm run lint` + `npm run build` pass.

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F01-01 | Admin: log in as ADMIN → lands on /admin/overview; refresh the page → still logged in; logout → back to login, protected URL redirects. | Every step succeeds in the UI, data persists after reload |
| F01-02 | Admin: log in with a CUSTOMER account → blocked with a clear message. | Every step succeeds in the UI, data persists after reload |
| F01-03 | Website: register → code in the inbox/backend console → verify → lands on onboarding. | Every step succeeds in the UI, data persists after reload |
| F01-04 | Both: forgot password → code → new password → log in with the new password; the old password fails. | Every step succeeds in the UI, data persists after reload |
| F01-05 | Both: expire/delete the access token cookie → the next call refreshes silently via `/auth/refresh`. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E01-01 | Register Customer | Website | UI action sends `POST /auth/register` without auth, gets 2xx, UI reflects the result |
| E01-02 | Sign In | Admin + Website | UI action sends `POST /auth/login` without auth, gets 2xx, UI reflects the result |
| E01-03 | Refresh Session | Admin + Website | UI action sends `POST /auth/refresh` without auth, gets 2xx, UI reflects the result |
| E01-04 | Sign Out | Admin + Website | UI action sends `POST /auth/logout` with Bearer auth, gets 2xx, UI reflects the result |
| E01-05 | Request Password Reset | Admin + Website | UI action sends `POST /auth/forgot-password` without auth, gets 2xx, UI reflects the result |
| E01-06 | Reset Password | Admin + Website | UI action sends `POST /auth/reset-password` without auth, gets 2xx, UI reflects the result |
| E01-07 | Verify Email | Website | UI action sends `POST /auth/verify-email` without auth, gets 2xx, UI reflects the result |
| E01-08 | Resend Verification Code | Website | UI action sends `POST /auth/resend-verification` without auth, gets 2xx, UI reflects the result |
| E01-09 | Verify Password Reset Code | Admin + Website | UI action sends `POST /auth/verify-reset-code` without auth, gets 2xx, UI reflects the result |
| E01-10 | List Public Plans | Website | UI action sends `GET /public/plans` without auth, gets 2xx, UI reflects the result |

## Notes / decisions

- **Roles (Q-09):** the Back Office admits ADMIN, MANAGER and BACK_OFFICE (`utils/session.ts` `STAFF_ROLES`). Confirmed by the owner on 2026-12-01 (Q-09, second answer, following the backend developer). The website portal admits only CUSTOMER; staff get a message and their tokens are discarded.
- **No error-code mapping needed.** The backend returns readable `error.message` texts ("Invalid email or password", "Invalid or expired code", "Account not available") and generic codes (`ERROR`), so the UI shows the message as-is.
- **Admin session = `GET /auth/me`.** The backend JWT carries no name or role, so `useUserData` no longer decodes it; `ProtectedRoute` loads `/auth/me` and stores the user in the auth slice (in memory only since the "no auth data in browser storage" decision below). The sidebar and Topbar now show the real user; the dummy "Laura García" was removed.
- **Remember me** works in both apps: unticked = session cookies (deleted when the browser closes). The choice is kept so refreshes reuse it.
- **Reset flow state:** the admin keeps the email and `resetToken` in 15-minute cookies; the website keeps the `resetToken` in a 15-minute cookie and the email in the URL. The token is never put in a URL. (This replaced an earlier `sessionStorage` version; see "No auth data in browser storage" below.)
- **Website guard** (`src/proxy.ts`): no session on `/my-pool`, `/quotes`, `/invoices`, `/billing`, `/service-request`, `/service-history`, `/documents`, `/pool-settings`, `/onboarding` → `/login?next=…`. Login honours `next` (same-origin paths only), sends unverified users to `/register/verify` and pending users to `/onboarding`.
- **Website session display:** the Navbar shows the real name/email from `GET /auth/me`, cached per tab (the backend allows 40 `/auth` calls per 15 min per IP). The fake "Pro Plan / Free Plan" label became the account status ("Customer" / "Pending review"); the real plan comes from contracts (task 07).
- **Public plans:** fetched server-side with a 10-minute cache (`/public` allows 10 calls per 15 min per IP). The old monthly sample prices (€60/€85/€340) and the "cancel anytime / no lock-in" copy were removed, per Q-14. If the backend is down the section says so instead of showing invented prices.
- **Copy fixes:** codes expire after **15** minutes (backend `CODE_TTL_MINUTES`), not 10; passwords need **12–72** characters since 2026-12-01 (Q-35: the backend register, reset and change rules were raised from 10 to 12; the strength meter and all forms follow that). Existing passwords still sign in.
- **Email code on its own page, not a modal** (owner's decision, 2026-11-23). Register sends the user to `/register/verify?email=…`, so a reload keeps them on the code screen. A modal lost its state on reload, and re-submitting then failed with "Email already registered". `OtpVerificationModal.tsx` was deleted. Opening `/register` with a session goes to the user's next step; "Email already registered" either continues that session or offers **Sign in** (login sends unverified users to the code page).
- **Code card timer is a resend cooldown** (2026-11-23). The 45 s countdown used to end in "Expired" although the code stays valid for 15 minutes. It now reads "Resend in Ns", then disappears and enables **Resend it**; the card says "The code is valid for 15 minutes." The backend has no resend cooldown, so this is only a UI wait. **A reload keeps the countdown** (2026-11-23, owner report: it restarted at 45 s on every refresh): the end time is stored in a 15-minute `SameSite=Strict` cookie (`purepool_website_otp_verify` / `_reset`, value `<email>|<end ms>`; not auth data, nothing in browser storage). It is per email and holds one email per page, so switching to another email starts a fresh wait; a successful verify clears it. Checked with `scripts/browser-tests/otp-timer-check.mjs`: first visit 45 s, 12 s later a reload shows 32 s, a second reload still 32 s, a different email starts at 45 s, and after the full wait Resend is enabled with no "Expired" and no API calls.
- **Navbar kept showing the user after logout** (owner report, 2026-11-23: it only went away on reload). Cause: `useSessionUser` kept the user in each component's own `useState`, and logout only cleared the cookies and a cache, but the Navbar lives in the layout and never remounts. Now the signed-in user is one shared in-memory store (`lib/sessionUserStore.ts`, read with `useSyncExternalStore`) and it is emptied wherever the cookies change: `clearClientAuthTokens` (logout and "session ended") and `setClientAuthTokens` at login or sign-up (not on a token refresh). A `/auth/me` answer that arrives after sign-out is dropped. Checked with `scripts/browser-tests/web-logout-ui-check.mjs`, which **stubs** `GET /auth/me` and `POST /auth/logout` in the browser (no real account or session is touched): after "Log out" the navbar shows Log In / Register about 1.5 s later with no reload, cookies are gone, and a reload stays logged out. A test with the real customer account is still pending (E01-04).
- **Website `/dashboard` removed** (owner decision, 2026-11-23, Q-12). It was a one-line placeholder inside a sidebar shell copied from another project (Home / Explore / Marketplace / Chat / Create). Deleted: `app/(dashboardLayout)/`, and `components/shared/` `Sidebar`, `Topbar`, `app-sidebar`, `app-title`, `header`, `nav-group`, `nav-user`, `sidebar-data`, `team-switcher`, `top-nav`, `types` (nothing else imported them). The proxy no longer lists `/dashboard`, `robots.ts` no longer disallows it, and the onboarding success page's second button is now **Pool Settings** → `/pool-settings`. The deletions are in the working tree only (not staged or committed), so `git restore` brings any file back. Checked with `scripts/browser-tests/dashboard-removed-check.mjs`: `/dashboard` is 404, and `/pool-settings` still redirects a logged-out visitor to `/login`. After deleting, `tsc` reports two errors from a stale `.next/types/validator.ts`; restart `npm run dev` and they go away.
- **Onboarding starts blank** (owner request, 2026-11-23: the Pool location step opened pre-filled with demo text). `initialOnboardingData` (`OnboardingServiceApi.ts`) now has empty text fields (the screens show `e.g. …` placeholders) and neutral choices (`unknown` / `none` / unchecked) instead of an invented saltwater pool with a heat pump. The photo step starts with 0 photos, and the equipment notes start empty. The review step no longer falls back to made-up values: it shows `Not provided`, `None selected` or `No photos added`, and builds the equipment and feature lines from what was picked. The pool outline still starts on `rectangular`, because the picker needs a value. The onboarding service is still a mock and the photo step still adds stock sample photos on click; the real save and upload belong to the pools task. Other mock screens (my pool, billing, documents, quotes) still hold demo data and are handled in their own tasks. Checked with `scripts/browser-tests/onboarding-blank-check.mjs`.
- **Roomier auth fields** (owner request, 2026-11-23). `FormInput` and `FormPassword` take `variant="auth"`, used only by the login, register, forgot and reset screens: 48px tall, 16px side padding, rounded-xl, white background, a blue focus ring and a red error state. Before, the text fields were about 42px and the password fields about 32px, so they didn't line up. Other screens (profile, pool settings, help center) keep the default variant because they restyle the fields with their own `inputClassName`. Also added for every password field: the eye button has a label (`Show password` / `Hide password`) and keeps the caret in the field, a "Caps Lock is on" hint, and autofill hints (`email`, `name`, `tel`, `new-password`, `current-password`). Register and reset now share `PasswordStrength`: red / amber / green bars plus a live checklist of what the backend requires (12–72 characters since 2026-12-01, both passwords match); capitals, digits and symbols only raise the strength hint. Checked with `scripts/browser-tests/auth-fields-check.mjs` (no request is sent).
- **No auth data in browser storage** (owner's decision, 2026-11-23).
  - **Admin:** redux-persist is removed, so the slice is no longer saved to localStorage as `persist:pure_pool_backoffice`. The name and role come from `GET /auth/me`: `useUserData` reads that query. "Remember me" is now the cookie `pure_pool_backoffice_admin_remember`. The forgot-password email and reset token are 15-minute `SameSite=Strict` cookies; a reload keeps the code step. On load, the app deletes the old `persist:pure_pool_backoffice` and `pp_admin_remember` keys. Other `persist:*` keys on `localhost:5173` belong to other projects and are left alone. The unused `utils/localStorage.ts` was deleted.
  - **Website:** the reset token is the 15-minute cookie `purepool_website_reset_token`. The `/auth/me` cache is in memory instead of sessionStorage.
  - **Verified:** `admin-f01.mjs` checks this app's storage keys at every step. The forgot-password step passed: the email cookie is Strict with 15 minutes left, the code step survives a reload, and storage is empty.
- **Test admin account (2026-11-23):** the owner changed the admin's email in the database and set a new password through forgot-password, so `ADMIN_EMAIL`/`ADMIN_PASSWORD` in `backend_purepool/.env` no longer match (setup never overwrites an existing admin). The `.env` stays untouched (ADR-0001). The browser tests read the account from the run-time variables `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD`, falling back to `.env`; nothing is stored in a file. Set them only in the shell that runs the test.
- **Re-run after the account change (all pass):** `admin-f01.mjs` (sign-in, reload, silent refresh, guard, wrong password, remember-me off, forgot-password step, empty storage) and `web-f01.mjs` (staff account refused on the customer portal, plus the other website checks).
- **Logout** calls `POST /auth/logout`, which revokes the user's tokens on every device. Tests never log out the shared admin account.
- **Closed 2026-11-23.** The owner ran the email-code, reset and logout flows by hand ("everything works fine"); the report ([reports/01-authentication.md](../reports/01-authentication.md)) separates what we ran from what the owner ran. All 15 cases pass.

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

Needs the app part of [task 00](00-foundation.md) first. The "App" column of [endpoints.md](../endpoints.md) says which app uses each endpoint.

### CA — customer app (`purepool_main_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

**Screens:** splash (session restore), `(auth)/sign-in`, `sign-up`, `otp-verification`, `forgot-password-email`, `forgot-password-otp`, `set-new-password` (`src/features/auth/`: `SignInScreen.tsx`, `signup.store.ts`, `forgot.store.ts`, `validators.ts`).

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | POST | `/auth/register` | Sign up → Continue |
| 2 | ☑ | ☐ | POST | `/auth/login` | Sign in |
| 3 | ☑ | ☐ | POST | `/auth/refresh` | `baseApi` on 401 (task 00) |
| 4 | ☑ | ☐ | POST | `/auth/logout` | Profile → Log out dialog (button lives in task 02's screen) |
| 5 | ☑ | ☐ | POST | `/auth/forgot-password` | Forgot password email; also "Resend" on the reset-code screen |
| 6 | ☑ | ☐ | POST | `/auth/verify-reset-code` | Forgot password code → returns `resetToken` |
| 7 | ☑ | ☐ | POST | `/auth/reset-password` | Set new password `{resetToken,newPassword}` |
| 8 | ☑ | ☐ | POST | `/auth/verify-email` | OTP verification `{email,code}` |
| 9 | ☑ | ☐ | POST | `/auth/resend-verification` | OTP "Resend" `{email}` |

**Tasks**

- [x] Register sends only `{name, email, password, phone?}` (strict body); `confirmPassword` and `agreeToTerms` stay in the app. Store the tokens from the register response right away (it returns tokens plus `nextStep: "VERIFY_EMAIL"`), then go to OTP.
- [x] OTP: 6 digits matches the backend; the field is `code`. The code lives 15 min with 5 tries (then 429 `TOO_MANY_ATTEMPTS`, show its message). The 45 s resend timer is client-only and stays.
- [x] After verify: `GET /onboarding` decides the next screen (pool registration wizard, task 02) instead of the fixed route.
- [x] Password fields: 12–72 characters (changed from 10 on 2026-12-01, Q-35). The app's stricter name rule (≥ 3) and required phone stay as designed; the backend accepts them.
- [x] Forgot flow keeps the email in `forgot.store.ts` for step 2 and the `resetToken` for step 3. After reset the backend revokes all sessions, so finish on sign-in.
- [x] "Remember me" has no backend field: when unticked keep the tokens in memory only (signed out when the app is killed); when ticked keep them in SecureStore. Record the choice in the report.
- [x] Sign-in errors show the backend `error.message` (wrong password, suspended account).

**Device test cases**

| ID | Scenario | Expected |
|---|---|---|
| CA 01-01 | Sign up with an inbox you control → enter the emailed 6-digit code | Account created, code accepted, the pool registration wizard opens |
| CA 01-02 | Enter a wrong code 5 times | Backend message shown, then the "too many attempts" message |
| CA 01-03 | Sign in with a wrong password, then the right one | Backend error shown; then the tabs (approved) or the wizard / review state (pending) |
| CA 01-04 | Forgot password → code → new password → sign in with it | Each step succeeds; the old password no longer works |
| CA 01-05 | Log out, reopen the app | Sign-in screen; the old refresh token is refused |

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

**Screens:** splash, `(auth)/sign-in`, `forgot-password-email`, `forgot-password-otp`, `set-new-password` (no sign-up: technicians are created by the office, task 05).

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | POST | `/auth/login` | Sign in (reject any role but `TECHNICIAN`) |
| 2 | ☑ | ☐ | POST | `/auth/refresh` | `baseApi` on 401 |
| 3 | ☑ | ☐ | POST | `/auth/logout` | Profile → Log out |
| 4 | ☑ | ☐ | POST | `/auth/forgot-password` | Forgot email; also "Resend" (no separate resend endpoint) |
| 5 | ☑ | ☐ | POST | `/auth/verify-reset-code` | Reset code → `resetToken` |
| 6 | ☑ | ☐ | POST | `/auth/reset-password` | New password |

**Tasks:** the same rules as CA for the forgot flow, passwords and "Remember me". A technician's first password comes from the office invite (setup code valid 7 days, Q-08).

**Device test cases**

| ID | Scenario | Expected |
|---|---|---|
| TA 01-01 | Admin creates a technician (task 05), technician sets the password, signs in on the phone | Home tab opens with that technician's name |
| TA 01-02 | Forgot password flow | As CA 01-04 |
| TA 01-03 | Log out, reopen | Sign-in screen |

### Built 2026-11-30 (CA and TA, `tsc` and `expo lint` pass with 0 errors)

- **CA:** sign-in, sign-up (sends only `{name,email,password,phone}`, stores the returned tokens, then OTP), OTP verify + resend (`{email, code}`, timer restarts when the screen opens), forgot password (3 screens, `resetToken` kept in `forgot.store.ts`), Log out from Profile. After sign-in / verify `routeForUser` decides: OTP → pool wizard (resumes at the first incomplete step) → tabs. Files: `features/auth/{SignInScreen,OtpVerificationScreen,signup.store,forgot.store,routes,session}.ts(x)`.
- **TA:** sign-in (rejects non-technician roles), forgot password (3 screens), Log out. Files: `features/auth/{SignInScreen,forgot.store}`.
- **Remember me** (both apps, off by default as in the design): unticked = tokens in memory only (the session ends when the app is killed); ticked = SecureStore, restored by the splash. CA sign-up always remembers. The backend has no such flag.
- **Open:** [D-13](../need-to-discussion.md#d-13) / [Q-51](../../01-discovery/qa.md): the invite email's 64-character setup token cannot be used in the app (the reset screens accept a 6-digit code only, and the email's "Set password" option does not exist in the design). To be discussed with the backend developer, then built. Workaround for tests and real use: "Forgot password" in the app (the account is approved), or a technician created with a `password` through Postman.

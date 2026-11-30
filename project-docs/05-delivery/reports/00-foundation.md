# Task 00 — Foundation · Report

| Field | Value |
|---|---|
| Task | [tasks/00-foundation.md](../tasks/00-foundation.md) |
| Status | Done. F00-07 deferred to task 02; F00-08 verified when the helpers are first used (as planned) |
| Dates | started 2026-11-23 · finished 2026-11-23 |
| Tested against | backend `http://localhost:5000`, the instance the owner was already running (`node --watch src/server.js`, worker settings from its own `.env`). We did not start or change the backend. |
| Frontend commits | none yet; changes are uncommitted on `main` in both repos, waiting for the owner's go-ahead |
| Test accounts used | ADMIN (from `backend_purepool/.env`, read by the test script, never printed) |
| Test data created | none. Side effect: each test login rotated the admin's refresh token, so any other admin session's *refresh* token is invalid (its access token still works for 15 days). No `/auth/logout` was called. |

## 1. Summary

Both apps now talk to the real backend the way it expects: a `Bearer` header, no credentialed requests, the backend's error messages in toasts, and one silent token refresh shared by parallel requests. The website also refreshes server-side through a new `src/proxy.ts` and finally mounts a `<Toaster />`. All 13 browser checks that can run without a pending customer passed in Chrome against the live backend. Nothing in either app's screens is wired to real data yet; that starts in task 01.

## 2. Done

| Item | App | Files |
|---|---|---|
| API base URLs to `localhost:5000` via git-ignored `.env.local` (old values kept in `.env`: admin → a devtunnel URL + `10.10.10.31:6789` socket; website → `api.beyondstyles.co.uk`) | Both | `.env.local` (new) |
| `Authorization: Bearer`; removed the custom `token` header, the forget-token swaps and `credentials: "include"` | Admin | `src/redux/api/baseApi.ts` |
| Re-auth base query: one shared in-flight `/auth/refresh`, retry, end session → `/sign-in`; rotation-race guard; `authorizedFetch` for non-RTK calls | Admin | `src/redux/api/baseApi.ts` |
| One home for auth cookies (access + new refresh cookie, same attributes everywhere) | Admin | `src/utils/authStorage.ts` (new) |
| Envelope / session / upload types | Admin | `src/types/api.type.ts` (new), `src/types/index.ts` |
| `getMe` session query (`GET /auth/me`) | Admin | `src/redux/features/auth/authApi.ts` |
| `tryCatchWrapper`: errors from `error.message`, success fallback text, returns `code`/`status` | Admin | `src/utils/tryCatchWrapper.ts` |
| `resolveImageUrl` (absolute URLs pass through); logout clears the right cookies | Admin | `src/helpers/config/envConfig.ts`, `src/Components/Shared/nav-user.tsx` |
| `downloadPdf`, `uploadFiles` (max 4), `tablePagination(meta)` | Admin | `src/utils/apiFiles.ts` (new) |
| Server fetch with Bearer + JSON content type | Website | `src/lib/fetchWraper.tsx`, `src/lib/getAuthToken.tsx` |
| Browser fetch with Bearer, single refresh, `/login` on session end, `/onboarding` on `ACCOUNT_PENDING_REVIEW`, no forced JSON header for `FormData` | Website | `src/lib/clientFetch.ts` |
| Shared cookie names/attributes, JWT `exp` reader, refresh call | Website | `src/lib/authSession.ts` (new) |
| Server-side refresh before rendering | Website | `src/proxy.ts` (new) |
| `<Toaster />` mounted in the root layout | Website | `src/app/layout.tsx` |
| `tryCatchWrapper` message mapping; envelope/upload types; `resolveImageUrl`; PDF/upload helpers; logout cookie fix | Website | `src/utils/tryCatchWrapper.ts`, `src/types/api.type.ts` (new), `src/helpers/config/envConfig.ts`, `src/lib/apiFiles.ts` (new), `src/components/shared/nav-user.tsx` |

Static gates after the changes: admin `npm run build` ✔; website `npm run lint` ✔ (0 problems) and `npm run build` ✔ (`.env.local` loaded, Proxy registered).

## 3. Remaining

| Item | Why not done | Next step |
|---|---|---|
| F00-07: pending customer → `/onboarding` redirect | Needs a pending customer account, which only exists after registration (task 01/02) | Run in task 02 (added there) |
| F00-08: PDF and upload helpers in a real flow | Planned: verified when first used | Tasks 02 (uploads) and 07 (PDFs) |
| Route guards (admin `ProtectedRoute`, website `proxy.ts` redirects), login/logout UI wiring | Task 01 scope | Task 01 |
| Cache tags for new endpoints | Added per feature | Each task |

## 4. Problems found and how they were handled

| # | Problem | Where | Cause | Handling | Status |
|---|---|---|---|---|---|
| 1 | Success toasts would be empty | Both `tryCatchWrapper`s | Backend success responses have no `message` | Fall back to the caller's text, then "Done" | Fixed |
| 2 | No toast ever showed on the website | Website root layout | `<Toaster />` was never mounted | Mounted in `app/layout.tsx` | Fixed |
| 3 | Concurrent refreshes could log the user out | Refresh design | The backend stores one refresh hash and rejects reuse | Single in-flight refresh plus a "rotated elsewhere" check; proxy skips prefetches | Fixed, tested (W-07, F00-04) |
| 4 | `redirect()` on the server would be swallowed | Website services | They wrap calls in try/catch and fall back to mocks | Pending-review redirect done in `clientFetch`; server pages decide in task 02 | Design decision |
| 5 | Website baseline build segfaulted once (exit 139) before any change | `next build` (Turbopack) | Native crash, not code | Passed on retry; noted as flaky | Watch |
| 6 | `dev-browser` skill doesn't run on Windows | Test tooling | "Windows is not supported yet" | Used `puppeteer-core` + installed Chrome (scripts kept in the session scratchpad) | Workaround |
| 7 | Ports 3000/5000 already taken | Local env | Another project's server on 3000; owner's backend on 5000 | Owner freed 3000; tests used the owner's running backend | Resolved |

## 5. Test results (browser)

Chrome (headless, puppeteer-core) against `localhost:5000`. Network checks list method, path, status and whether a Bearer header was present. Token values were never logged.

| ID | Scenario | Result | Evidence / notes |
|---|---|---|---|
| F00-01 | Admin login request | Pass | `POST /api/v1/auth/login` 200, role ADMIN, no CORS errors |
| F00-02 | Admin authenticated call | Pass | `GET /auth/me` 200 with Bearer; no `token` header; sent without credentials (otherwise CORS would have blocked it) |
| F00-03 | Admin 4xx → toast | Pass | Toast "Invalid email or password" (backend message), screenshot `F00-03-error-toast.png` |
| F00-04 | Admin corrupt access cookie, 3 parallel calls | Pass | 3× 401 → **1×** `/auth/refresh` 200 → 3× retry 200/304; refresh token rotated |
| F00-05 | Admin corrupt both tokens | Pass | `/auth/refresh` 401 → cookies cleared → `/sign-in` |
| W-01 (F00-06) | Website proxy refresh on navigation | Pass | Bad access + valid refresh → new 15-day access token and rotated refresh token set in the browser |
| W-02 (F00-06) | Website proxy leaves a valid session alone | Pass | Cookies unchanged on the next navigation |
| W-03 (F00-06) | Website proxy, rejected refresh | Pass | Both cookies cleared |
| W-04 | Website `<Toaster />` present | Pass | Notifications region on every page |
| W-05 (F00-06) | Website browser call | Pass | `GET /auth/me` 200 with Bearer from `localhost:3000`, no CORS errors |
| W-06 (F00-06) | Website 4xx → toast | Pass | Toast "Invalid email or password" |
| W-07 (F00-06) | Website corrupt access cookie, 3 parallel calls | Pass | 3× 401 → **1×** refresh 200 → 3× retry 200/304; rotated |
| W-08 (F00-06) | Website corrupt both tokens | Pass | Refresh 401 → cookies cleared → `/login` |
| F00-07 | Pending customer redirect | Deferred | Moved to task 02 (needs a pending customer) |
| F00-08 | PDF / upload helpers | Deferred (planned) | Tasks 02 and 07 |

**Totals:** 13 pass · 0 fail · 2 deferred (of 15). The browser console showed only the expected `401 (Unauthorized)` resource errors produced on purpose by the tests.

The website checks used a temporary page (`src/app/foundation-check`) that exposed `clientFetch` to the test. It was deleted after the run, and lint was re-checked clean.

## 6. Contract deviations

- None. Login, `/auth/me`, refresh and the error shapes matched the Postman examples. `/auth/me` also returns `lastLoginAt`, which is not in the Postman example; it was added as optional.
- The invalid-credentials error code is the generic `ERROR`, so the UI must not rely on a specific code for "wrong password".

## 7. Notes for the next task (01 Authentication)

- Use `setAuthTokens` (admin, `utils/authStorage.ts`) and `setClientAuthTokens` (website, `lib/clientFetch.ts`) after login or register. Never write the cookies by hand.
- The admin session check is `useGetMeQuery()`; admit roles ADMIN, MANAGER and BACK_OFFICE (Q-09).
- The website guard goes into `src/proxy.ts` (redirect when there is no session on protected routes).
- Logout: call `POST /auth/logout`, then clear the cookies. It bumps `tokenVersion`, which ends every session of that user, including other devices.

# Phase 00 — Foundation (cross-cutting)

| Status | Started | Finished | Report |
|---|---|---|---|
| Done (F00-07 deferred to task 02) | 2026-11-23 | 2026-11-23 | `05-delivery/reports/00-foundation.md` (write when done) |

No Postman folder of its own. This is the plumbing every later phase depends on: the base URL, the auth header, the response envelope, errors, token refresh and the shared helpers. Login itself is phase 01, so the browser test of this phase runs together with phase 01's first login.

## Contract facts (from the collection + `backend_purepool/docs/API_IMPLEMENTATION_GUIDE.md`)

- Base: `{{baseUrl}}/api/v1`; locally `http://localhost:5000/api/v1`. Socket.IO runs on the same origin (`http://localhost:5000`).
- Auth: `Authorization: Bearer <accessToken>` (collection-level bearer auth; 11 requests are `noauth`). Login and register return `data.accessToken`, `data.refreshToken` and `data.user` (`id, name, email, role, accountStatus, emailVerified, preferredLocale, …`).
- Refresh: `POST /auth/refresh {refreshToken}` → `{accessToken, refreshToken, tokenType:"Bearer"}`. The refresh token rotates, so always store the new one.
- Success: `{ success: true, data, meta? }`. List `meta`: `{ page, limit, total, counts? }` (`limit` defaults to 20 and is capped at 100 by the backend; `counts` holds the tab totals on lists such as invoices, quotes and incidents).
- Error: `{ success: false, error: { code, message } }`. Codes the UI must handle: `AUTH_REQUIRED` / `AUTH_INVALID` (401 → refresh, then logout), `FORBIDDEN` (403), `ACCOUNT_PENDING_REVIEW` (403, website pending customers), `VISIT_CONFLICT` (409 warning).
- CORS: the backend sends **no** `Access-Control-Allow-Credentials`, so a fetch made with `credentials: "include"` is blocked by the browser. Auth is a header, not cookies, so drop `include`.
- PDFs (`/quotes|contracts|invoices/:id/pdf`) return `application/pdf` and need the Bearer header, so a plain `<a href>` won't work. Use fetch → blob; `?inline=true` opens it in the browser.
- Uploads: `POST /uploads`, multipart field `files` (max 4) and optional `poolId`. Returned URLs are absolute (Cloudinary), so don't prefix them with the image base URL.

## Tasks

### Environment (both apps; `.env` is git-ignored in both repos)
- [x] Admin `.env`: `VITE_PUBLIC_SERVER_URL=http://localhost:5000/api/v1`, `VITE_PUBLIC_IMAGE_URL=http://localhost:5000`, `VITE_PUBLIC_SOCKET_API=http://localhost:5000`. Note the old values in the report.
- [x] Website `.env`: `NEXT_PUBLIC_BASE_API=http://localhost:5000/api/v1`, `NEXT_PUBLIC_SERVER_API=http://localhost:5000`, `NEXT_PUBLIC_SOCKET_API=http://localhost:5000`.
- [x] Image helpers in both apps: pass absolute `http(s)://` URLs through unchanged.

### Admin dashboard (`pure_pool_backoffice_admin_dashboard/src`)
- [x] `redux/api/baseApi.ts`: set `Authorization: Bearer ${token}` from cookie `pure_pool_backoffice_admin_accessToken`; remove the custom `token` header and the forget-token header swaps; remove `credentials: "include"`.
- [x] Re-auth base query (the commented `baseQueryWithRefreshToken` is the starting point): on 401, call `/auth/refresh` once (a single in-flight refresh shared by parallel requests), save both tokens, retry; if refresh fails, clear the cookies and the auth slice and go to login. Store the refresh token in a cookie (e.g. `pure_pool_backoffice_admin_refreshToken`).
- [x] Shared types in `types/` (exported from `types/index.ts`): `IApiResponse<T>`, `IApiError`, `IListMeta`, `IPaginated<T>`.
- [~] ~~Unwrap the envelope consistently~~ Decided against (see Notes) (a `transformResponse` helper or a typed selector) so components get `data` + `meta`.
- [x] `utils/tryCatchWrapper.ts`: read the message from `error.data.error.message` (fallback: generic text). Keep the API and toast behaviour.
- [~] Deferred to each feature task: `redux/tagTypes.ts`: add the tags the new endpoints need (in **both** `tagTypes` and `tagTypesList`). Removing the old-project tags (`owner`, `listing`, …) is optional cleanup.
- [x] Helpers: `downloadPdf(path, {inline})` (Bearer fetch → blob → open/save) and an upload helper (FormData `files`, max 4).
- [x] Pagination: one adapter from `meta {page, limit, total}` to `ReusableTable` pagination props.

### Website (`pure_pool_backoffice_website/src`)
- [x] `lib/fetchWraper.tsx` and `lib/clientFetch.ts`: send `Authorization: Bearer ${token}`.
- [x] Response handling: unwrap `{success, data, meta}`; throw or return `error.message`; on 401 try `/auth/refresh` (client side: `clientFetch` + `js-cookie`; server side: server components can't set cookies, so refresh in a server action/route handler or redirect to login — decide in Planning; read `node_modules/next/dist/docs/` first).
- [x] Store the refresh token in a cookie next to `purepool_website_access_token`.
- [x] `utils/tryCatchWrapper.ts`: same error-message mapping as admin.
- [x] Mount sonner's `<Toaster />` (none is mounted today, so every toast from `tryCatchWrapper` and the modals is silently dropped). The admin mounts one in `Components/Layout/Main.tsx`.
- [x] Handle `403 ACCOUNT_PENDING_REVIEW` centrally (send pending customers to onboarding/status).
- [x] Same PDF and upload helpers as admin.
- [~] Moved to task 01: Route guard: there is no `proxy.ts`/`middleware.ts` yet. Decide in Planning whether to add one now or in phase 01 (Next 16 renamed middleware to proxy; check the bundled docs).

### Not here
- Socket.IO clients: phase 11 (env prepared above).
- Login, logout and role checks: phase 01.

## Browser test cases

| ID | Scenario | Expected |
|---|---|---|
| F00-01 | Admin: submit the login form (phase 01 wiring) | Request goes to `http://localhost:5000/api/v1/auth/login`; no CORS error in the console |
| F00-02 | Admin: any authenticated call after login | Has `Authorization: Bearer …`; no `token` header; not sent with credentials |
| F00-03 | Admin: trigger a 4xx (wrong password) | Toast shows the backend `error.message` |
| F00-04 | Admin: corrupt the access-token cookie, then navigate | One `/auth/refresh` call, the original request retried, the page loads |
| F00-05 | Admin: corrupt both tokens | Redirected to login; cookies and persisted auth cleared |
| F00-06 | Website: same as F00-01…F00-04 on the website | Same results |
| F00-07 | Website: pending customer calls a restricted endpoint | `ACCOUNT_PENDING_REVIEW` handled centrally, no crash |
| F00-08 | Both: PDF and upload helpers | Verified when first used (phases 02/07); note it in their reports |

## Notes / decisions

- **URLs in `.env.local`, not `.env`.** Both apps load `.env.local` over `.env` and it is git-ignored, so the original values stay untouched for deploys. Delete `.env.local` to go back.
- **No global envelope unwrap.** Both `tryCatchWrapper`s check `res.success`; unwrapping to `data` would break every mutation. Endpoints keep the full `{ success, data, meta }` typed as `IApiResponse<T>` / `IApiListResponse<T>`; only the message handling changed (errors from `error.message`, success toast falls back to "Done", and the wrapper now also returns `code`, plus `status` in admin).
- **Refresh concurrency.** The backend keeps one refresh-token hash per user and rejects a reused one (401, no `tokenVersion` bump). So: one in-flight refresh per tab; a 401 from `/auth/refresh` is ignored if the refresh cookie changed meanwhile; network or 5xx errors never clear the session. Public auth endpoints (login, register, reset, …) never trigger a refresh.
- **Website server-side refresh lives in `src/proxy.ts`.** It refreshes only when the access token's `exp` is within 60 s (or unreadable) and only for non-prefetch requests. The new pair goes to the browser (Set-Cookie) and into the forwarded request. On a rejected refresh it clears both cookies. Route guarding is task 01.
- **`ACCOUNT_PENDING_REVIEW`** is handled centrally in the browser (`clientFetch` → `/onboarding`). Server-side calls return the envelope and the page decides (task 02): a `redirect()` inside `fetchWithAuth` would be swallowed by the services' try/catch.
- **Admin `authApi.getMe`** (`GET /auth/me`, `ISessionUser`) was added as the session query for task 01's guard.
- **Logout buttons** (both `nav-user.tsx`) now clear the right cookies; the `POST /auth/logout` call comes in task 01. Never call it from tests: it bumps `tokenVersion` and ends every session of that user.

## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

Two tracks: **CA** = customer app (`purepool_main_app/`), **TA** = technician app (`purepool_technician_app/`). Both came from the same Expo template, so their API layer has the same problems. Do this part once per app before any other app track starts. Sources: the screen-by-screen mapping of 2026-11-30 (read-only reading of `backend_purepool/src`) and `backend_purepool/docs/API_IMPLEMENTATION_GUIDE.md`.

| Track | Status | Started | Finished |
|---|---|---|---|
| CA foundation | Built, device test together with task 01 | 2026-11-30 | — |
| TA foundation | Built, device test together with task 01 | 2026-11-30 | — |

**Built 2026-11-30 (both apps; `npx tsc --noEmit` and `npx expo lint` pass, 0 errors):**

- `src/config/env.ts`: `API_URL` (default `http://localhost:5000/api/v1`) and `ASSET_URL`; `.env.example` explains the LAN IP. A local `.env` (git-ignored) points at the PC's LAN IP for device tests.
- `src/config/app.ts`: refresh on, password rule 10–72. `src/config/roles.ts`: `APP_ROLE` = `CUSTOMER` (CA) / `TECHNICIAN` (TA), `isAllowedRole()`.
- `src/api/endpoints.ts`, `authApi.ts`, `notificationApi.ts`: real paths, methods and body fields (`code`, `{resetToken,newPassword}`, `POST auth/change-password`, `POST auth/me/deletion-request`, `POST notifications/read-all`, `unread=true`); logout sends the Bearer token. New `uploadApi.ts` (`files` field, batches of 4, `uploadImages()` helper) and, CA only, `onboardingApi.ts` (`GET /onboarding`). `pagesApi.ts` and the unused guest-mode `utils/authGuard.ts` deleted.
- `src/api/types.ts`: the backend envelope (`data`, `meta`), `AuthUser` from `/auth/me`, notifications, uploads, `idOf()` for `id` / `_id`.
- `src/api/baseApi.ts`: one shared refresh; a 401 that refresh cannot fix ends the session (`endSession()`); `ACCOUNT_BLOCKED` removed; the reset token is no longer sent as Bearer.
- `src/utils/authStorage.ts`: SecureStore + in-memory copy; `setRememberSession(false)` keeps a session in memory only ("Remember me" off).
- `src/lib/errors.ts`: `getErrorCode()`, `getErrorStatus()`, `isPendingReview()`. `src/lib/asset.ts`: `assetUrl()` for relative `/uploads/...`. `src/components/ui/QueryState.tsx`: loading / error (backend message + "Try again") / empty, from existing components.
- `src/features/auth/session.ts`: `startSession()` (role gate, remember-me) and `resolveStartRoute()`; the splash now restores the session while its 3 s animation runs (CA: no token → Welcome; signed in → OTP / pool wizard / tabs by `GET /onboarding` `nextStep`. TA: no token → Sign in; signed in → tabs).
- Password checks in `features/auth/validators.ts` and `ChangePasswordScreen.tsx`: 10–72 characters (the Flutter uppercase and digit rules stay).
- Static gate fixes: `eslint.config.js` resolves the `@/` alias (before, every import was a lint error); TA got the missing `eslint` / `eslint-config-expo` dev dependencies (same versions as CA); the React-compiler lint errors in the splash and `BeforeAfter.tsx` and a few unused imports were fixed without changing any screen.
- Not done here, by plan: Socket.IO client (Q-40) and screen wiring (tasks 01+). The device cases below need a working sign-in, so they run with task 01's checklist.

### What is wrong today (both apps, `src/`)

| Area | Today (template) | Backend | Fix |
|---|---|---|---|
| Base URL | `EXPO_PUBLIC_API_URL` default `https://api.example.com/api` (`config/env.ts`) | `{host}/api/v1` | `.env`: `EXPO_PUBLIC_API_URL=http://<PC LAN IP>:5000/api/v1` for device tests. Add `EXPO_PUBLIC_ASSET_URL` (server origin, no `/api/v1`) for relative `/uploads/...` URLs |
| Refresh | `appConfig.useRefreshToken: false` (`config/app.ts`) | access token lives 15 min; refresh rotates and is single-use | set `true`; the shared single in-flight refresh in `baseApi.ts` already fits |
| Paths (`api/endpoints.ts`) | `users/me`, `users/me/password` (PATCH), `DELETE users/me`, `auth/resend-otp`, `auth/verify-reset-otp`, `pages/*`, `PATCH notifications/read-all` | `auth/me`, `POST auth/change-password`, `POST auth/me/deletion-request`, `auth/resend-verification`, `auth/verify-reset-code`, (no pages API), `POST notifications/read-all` | correct the paths; delete `pagesApi.ts` (no backend route) |
| Body fields (`api/authApi.ts`) | `otp`; reset sends `{email,password,resetToken}` | `code`; reset is strict `{resetToken,newPassword}` | rename; every body validator is `.strict()`, so an extra key gives 422 |
| Types (`api/types.ts`) | `ApiResponse{success,message?,data}`, `Pagination.totalPages`, `AuthUser.avatar`, notifications `type/message/isRead`, list `pagination/unreadCount` | `{success,data,meta{page,limit,total,counts?,unread?}}`, `avatarUrl`, notifications `kind/body/readAt/resourceType/resourceId`, query `unread=true` | rewrite from the Postman examples and [data-model.md](../../04-architecture/data-model.md); ids may be `_id` or `id` (Q-30) |
| Error codes (`baseApi.ts`) | handles `ACCOUNT_BLOCKED` (never sent) | suspended: 403 "Account not available" on login, 401 "User unavailable" later; pending customer: 403 `ACCOUNT_PENDING_REVIEW`; validation: 422 `VALIDATION_ERROR` "field: msg; …" | drop `ACCOUNT_BLOCKED`; CA shows a "being reviewed" state on `ACCOUNT_PENDING_REVIEW` |
| Logout | marked `public`, sends `{refreshToken}` | needs Bearer, ignores the body, bumps `tokenVersion` | send with the token, then clear SecureStore |
| Password rule | min 8 + uppercase + digit (`auth/validators.ts`, `config/app.ts minPasswordLength: 8`, `ChangePasswordScreen.tsx`) | 10–72 characters, no other rule | 10–72 in every form (register, reset, change) |
| Session restore | splash always routes on (CA → tabs, TA → sign-in) | `GET /auth/me` | splash reads the token, calls `/auth/me`, then routes (CA: by `emailVerified`, `accountStatus` and `GET /onboarding`; TA: tabs or sign-in) |
| Role gate | `roleToRoute: {USER}` (`config/roles.ts`) | roles `CUSTOMER`, `TECHNICIAN`, office roles | CA accepts only `CUSTOMER`, TA only `TECHNICIAN`; any other role → logout + error (the backend does not reject them at login) |

### Shared building blocks to add

- **Upload helper:** `POST /uploads`, multipart field `files` (max 4 per call, 8 MB, jpeg/png/webp/pdf), parts `{uri, name, type}` from `expo-image-picker` (already installed). Returns `data:[{url,mimeType,size}]`. Relative `/uploads/<uuid>.<ext>` (local driver, development only) is prefixed with `EXPO_PUBLIC_ASSET_URL`; Cloudinary URLs are absolute.
- **Image URL helper** for every server image (`avatarUrl`, `pool.photos`, report photos) with the same prefix rule.
- **Loading / empty / error states** built only from existing components (design is locked, ADR-0007 §5). Error text = backend `error.message`.
- **Socket.IO client** (TA chat, optional CA notifications): needs `socket.io-client` (new package, Q-40). `io(origin, {auth:{token}})`; reconnect with the new token after every refresh, because the server drops a socket whose token expired.
- **Device intents** (no package needed): `Linking.openURL("tel:…")`, maps URL, `mailto:`.
- **Delete the mock modules** of each screen in the task that wires it, never earlier.

### Static gates (both apps)

`npx tsc --noEmit` and `npx expo lint`, run inside the app folder.

### Device test cases

| ID | App | Scenario | Expected |
|---|---|---|---|
| CA 00-01 | CA | Phone on the same Wi-Fi as the PC, `.env` points at the PC's LAN IP; open the app in Expo Go | App loads; first API call reaches the local backend (backend console shows the request) |
| CA 00-02 | CA | Kill and reopen the app while signed in | Splash restores the session from SecureStore via `GET /auth/me`, no sign-in screen |
| CA 00-03 | CA | Wait > 15 min, then open any screen | One `POST /auth/refresh`, the call is retried, the screen loads |
| CA 00-04 | CA | Sign in with a technician or admin account | Refused with a clear message; no tokens kept |
| TA 00-01…04 | TA | Same four cases for the technician app (00-04: sign in with a customer account) | Same results |

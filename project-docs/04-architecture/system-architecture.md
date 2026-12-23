# System architecture

Sources: workspace `CLAUDE.md`, `backend_purepool/src/{app.js,server.js,routes/index.js,middleware/auth.js,utils/api-response.js}`, `backend_purepool/docs/{ARCHITECTURE.md,API_IMPLEMENTATION_GUIDE.md}`, both frontends' API layers. Snapshot 2026-11-23. The backend team owns the backend; this page summarizes it read-only, so re-check the source if it changed.

## The pieces

```mermaid
flowchart LR
  subgraph repo["This workspace (not a git repo; each app has its own .git)"]
    ADMIN["Back Office dashboard<br/>pure_pool_backoffice_admin_dashboard<br/>Vite + React 19 + RTK Query<br/>:5173"]
    WEB["Customer website<br/>pure_pool_backoffice_website<br/>Next.js 16 App Router<br/>:3000"]
    API["Backend API<br/>backend_purepool<br/>Express 4 + Socket.IO + worker<br/>:5000"]
  end
  subgraph mobile["Mobile apps in this workspace (Expo / React Native)"]
    CA["Customer app<br/>purepool_main_app"]
    TA["Technician app<br/>purepool_technician_app"]
  end
  DB[("MongoDB Atlas<br/>replica set, transactions")]
  EXT["Cloudinary · Stripe · SMTP · OpenAI"]
  ADMIN -- "REST /api/v1 + Bearer JWT" --> API
  WEB -- "REST /api/v1 + Bearer JWT" --> API
  CA -- "REST /api/v1 + Bearer JWT (planned, ADR-0007)" --> API
  TA -- "REST + Socket.IO (planned, ADR-0007)" --> API
  ADMIN -. "Socket.IO (phase 11)" .-> API
  WEB -. "Socket.IO (phase 11)" .-> API
  API --> DB
  API --> EXT
```

| Piece | Owner | Stack | Our relationship |
|---|---|---|---|
| Backend `backend_purepool/` | Backend team | Node ≥20, Express 4, Mongoose 8, Socket.IO, plain ESM JS | **Read-only.** Never edited ([ADR-0001](adr/0001-backend-is-read-only.md)) |
| Back Office `pure_pool_backoffice_admin_dashboard/` | Us | Vite, React 19, TS, Tailwind v4, Redux Toolkit/RTK Query, react-router v7 | Integrating |
| Website `pure_pool_backoffice_website/` | Us | Next.js 16 App Router, React 19.2, Tailwind v4, shadcn base-nova | Integrating |
| Customer app `purepool_main_app/` | Us | Expo SDK 57, Expo Router, RTK Query, twrnc; 1:1 port of the Flutter design | Integration planned, track CA ([ADR-0007](adr/0007-mobile-apps-join-the-integration.md)) |
| Technician app `purepool_technician_app/` | Us | Same stack as the customer app | Integration planned, track TA; the only app that wires the `TECH` endpoints ([ADR-0004](adr/0004-technician-app-out-of-scope.md), [ADR-0007](adr/0007-mobile-apps-join-the-integration.md)) |

## The contract

- **Source of truth:** the root `Pure Pool API.postman_collection.json` ([ADR-0002](adr/0002-postman-collection-is-the-contract.md)). Generated views: [api-spec.yaml](api-spec.yaml) (OpenAPI 3.0, examples only) and [../05-delivery/endpoints.md](../05-delivery/endpoints.md) (with the consumer per endpoint). 159 requests in 12 folders. Regenerate both with `python project-docs/scripts/gen_contract.py`.
- **Base URL:** `{API_HOST}/api/v1`; health check at `GET /health`.
- **Envelope:** success `{ success: true, data, meta? }`; error `{ success: false, error: { code, message } }`. List `meta = { page, limit, total, counts? }` (`limit` defaults to 20, max 100; `counts` holds tab totals).
- **PDFs:** `/quotes|contracts|invoices/:id/pdf` return `application/pdf` and need the Bearer header (`?inline=true` to view). **Uploads:** `POST /uploads`, multipart `files` (max 4); they return absolute Cloudinary URLs.
- **Data shapes:** [data-model.md](data-model.md) summarizes the Mongoose models. When it disagrees with the Postman example responses, the examples win.

## Authentication and authorization

- `POST /auth/login` (and `/auth/register`) return `accessToken` (HS256 JWT, issuer `pure-pool`, audience `pure-pool-api`), `refreshToken` and `user`. Every protected call sends **`Authorization: Bearer <accessToken>`**; nothing else is accepted ([ADR-0003](adr/0003-bearer-auth-without-cookies.md)).
- `POST /auth/refresh {refreshToken}` rotates both tokens. Tokens are revoked server-side through `tokenVersion`; `SUSPENDED` and `REJECTED` accounts are refused.
- Route order in `routes/index.js` is the auth boundary: the public routers come first, then `authenticate` and `restrictPendingCustomers`, then the protected routers. Role groups (`config/roles.js`): `office` = ADMIN, MANAGER, BACK_OFFICE; `field` = office + TECHNICIAN; `customerOrOffice`. Details: [../02-product/roles.md](../02-product/roles.md).
- CORS: an allow-list from `CORS_ORIGINS`, with **`credentials: false`**, so frontends must not send credentialed requests. Rate limits: `/public` 10 per 15 min, `/auth` 40 per 15 min, `/conversations` 100 per min, `/quote-links` (public shared quotes) 60 per 15 min.

## Frontend API layers (current state → target)

| | Back Office | Website |
|---|---|---|
| Client | One RTK Query `baseApi` (`src/redux/api/baseApi.ts`) + per-feature `injectEndpoints` files with cache tags (`src/redux/tagTypes.ts`) | Plain async service functions `src/service/<Feature>Service/*ServiceApi.ts` calling `fetchWithAuth` (server, `src/lib/fetchWraper.tsx`) or `clientFetch` (browser, `src/lib/clientFetch.ts`) |
| Token storage | Cookie `pure_pool_backoffice_admin_accessToken` | Cookie `purepool_website_access_token` |
| Today | Custom `token` header, `credentials: "include"`, old `/admin/...` paths, no refresh | Raw `Authorization` (no `Bearer`), mostly mock data |
| Target (task 00) | Bearer header, no credentials, envelope unwrap, refresh-on-401 | Bearer header, envelope unwrap, refresh, central `ACCOUNT_PENDING_REVIEW` handling |
| Mutations | `tryCatchWrapper` → toast with `error.message` | Same util |
| Route guard | `ProtectedRoute`/`AuthRedirect` exist but are disabled (task 01) | None yet; Next 16 `proxy.ts` (task 00/01 decision) |
| Env | `VITE_PUBLIC_SERVER_URL`, `VITE_PUBLIC_IMAGE_URL`, `VITE_PUBLIC_SOCKET_API` | `NEXT_PUBLIC_BASE_API`, `NEXT_PUBLIC_SERVER_API`, `NEXT_PUBLIC_SOCKET_API` |

## Real-time

Socket.IO on the API origin. Connect with `auth: { token: accessToken }`. Every user joins `user:<id>`, and office users also join `office`. Events: `notification:new`, `office:alert` `{kind,title,body,resourceType,resourceId}`, `message:new` (after `conversation:join`), `conversation:updated`, `conversation:read`. The admin `SocketProvider` exists but is commented out; wiring happens in [task 11](../05-delivery/tasks/11-support-ai.md).

## Backend internals (for reading, not editing)

- MVC + services, one trio per feature (`routes` → `controllers` → `services`). Services return `{data, created?, meta?}`; errors are `AppError` with a `code`.
- Shared transactional workflows: `activation.service.js` (sign-up/contract activation), `scheduling.service.js`, `settlement.service.js`. Commercial policies are runtime settings (`GET /settings/policies`), with defaults in `services/shared/policy.js`.
- **The background worker runs inside the API process** (at startup and every 60 s, with DB leases): visit generation, technician auto-assignment, hourly housekeeping (quote/contract expiry, renewal reminders, overdue invoices). Toggles: `AUTO_ASSIGN_CRON_ENABLED`, `AUTO_VISIT_GENERATION_ENABLED`, `AUTO_HOUSEKEEPING_ENABLED`. All are on in the current backend env, so a local backend acts on the shared Atlas DB (see [Q&A](../01-discovery/qa.md)).
- Integrations: Cloudinary uploads (`STORAGE_DRIVER=cloudinary`), Stripe payment intents + webhook `POST /api/v1/webhooks/stripe` (raw body, mounted before `express.json`), SMTP email, OpenAI support chat.

## Environments

| Env | Backend | Admin | Website |
|---|---|---|---|
| Local | `http://localhost:5000` | `http://localhost:5173` | `http://localhost:3000` |
| Deployed | not recorded in the repo (see Q&A) | `https://pure-pool-dashboard.netlify.app` | `https://pure-pool-backoffice-website.vercel.app` |

Both deployed origins are in the backend `CORS_ORIGINS`.

## Architecture decisions

See [adr/](adr/README.md).

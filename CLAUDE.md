# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

This folder is **not** a git repo itself. It holds three independent apps, each with its own `.git`, `package.json`, `node_modules` and `.env`. Run all commands from inside the relevant app folder. The two frontends are consumers of the third (`backend_purepool/`); the root also has `Pure Pool API.postman_collection.json` (**the integration contract**; same 159 endpoints as `backend_purepool/postman/`, only the formatting differs), `project-docs/` (the shared docs folder: product, design, architecture, delivery; see below) and `graphify-out/` (generated knowledge graph of the two frontends — `GRAPH_REPORT.md`, `graph.json`, `graph.html`; do not hand-edit).

| Folder | What it is | Stack |
|---|---|---|
| `pure_pool_backoffice_admin_dashboard/` | Staff/admin back-office for a pool-maintenance company (schedule, emergencies, quotes, requests, customers, technicians, visit reports, invoices, contracts, messages, staff, pricing) | Vite + React 19 SPA, TypeScript, Tailwind v4, Redux Toolkit/RTK Query, react-router-dom v7 |
| `pure_pool_backoffice_website/` | Customer-facing site/portal (my pool, quotes, invoices, billing, service requests/history, documents, help center, chatbot) | Next.js 16 App Router, React 19.2, Tailwind v4, shadcn (`base-nova`), GSAP/Lenis |
| `backend_purepool/` | REST + Socket.IO API serving the website, the back office and a technician app (~159 endpoints, background scheduling worker) | Node ≥20, Express 4, MongoDB/Mongoose 8, plain ESM JavaScript (no TypeScript) |
| `purepool_main_app/`, `purepool_technician_app/` | Customer and technician mobile apps: 1:1 ports of the client's Flutter designs (`purepool_flutter/`, `purepool_technician_flutter/`, never edited). Connected to the backend since 30 Nov 2026 (tracks CA / TA in `project-docs/`, ADR-0007); device tests are run by the owner. Read each app's `AGENTS.md` and `docs/CONVERSION.md` first | Expo SDK 57, Expo Router, twrnc, RTK Query; static gates `npx tsc --noEmit`, `npx expo lint` |

The two frontends both use the `@/*` → `src/*` path alias, Tailwind v4 with no `tailwind.config` (tokens live in the CSS file: `src/index.css` / `src/app/globals.css`), shadcn/ui, react-hook-form + Zod, sonner toasts, and a shared `tryCatchWrapper` util.

## Commands

The two frontends have no test runner or test script (the backend does — see below).

Admin dashboard (`pure_pool_backoffice_admin_dashboard/`):
```bash
npm run dev       # vite dev server
npm run build     # tsc -b && vite build  (type-check is the only static gate)
npm run preview
```
`npm run lint` is defined but there is **no ESLint config file** in this app, so it will not work until one is added. The `build` script uses Windows `set "..."` syntax.

Website (`pure_pool_backoffice_website/`):
```bash
npm run dev       # next dev --turbopack
npm run build     # cross-env GENERATE_SOURCEMAP=false next build
npm run start
npm run lint      # eslint (eslint.config.mjs, eslint-config-next)
```

Backend (`backend_purepool/`):
```bash
npm run dev                          # node --watch src/server.js; `predev` runs scripts/setup.js first
npm test                             # node --test tests/*.test.js (in-memory MongoDB replica set)
node --test tests/time.test.js       # single test file
node --test --test-name-pattern="<regex>" tests/design-flows.test.js   # single test by name
npm run check                        # syntax check; npm run format / format:check (Prettier)
npm run doctor                       # env + integration status; `smoke` = read-only checks against the configured DB
```
`dev`/`start` auto-run `setup` (validates env, creates the admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD`, seeds plans/catalog; never overwrites existing data). MongoDB **must** be a replica set or Atlas (transactions are required). Copy `.env.example` → `.env`; `CORS_ORIGINS` must list every frontend origin.

## graphify — keep the graph current

`graphify-out/` is the knowledge graph of this folder. Query it before answering questions about the codebase (`/graphify query "..."`).

- **Auto-update:** `.claude/settings.json` has a PostToolUse hook (Edit/Write/MultiEdit/NotebookEdit) that runs `.claude/hooks/graphify-update.sh`, which runs `graphify update .` in the background. That command is AST-only and needs no LLM; the hook takes about 5 seconds and logs to `graphify-out/.hook-update.log`.
- **Manual update:** after files change outside Claude's edit tools (shell commands, git, the user's editor), run it by hand:
  ```bash
  "$(cat graphify-out/.graphify_python)" -m graphify update .
  ```
- **Docs:** for changes to docs, images or PDFs (semantic content), run `/graphify . --update`.

## Project docs — read `project-docs/00-INDEX.md` first

`project-docs/` is the single docs folder every agent reads: discovery (notes, Q&A, glossary), product (PRD, journeys, roles), design (design system, screens), architecture (system architecture, data model, generated `api-spec.yaml`, ADRs) and delivery (implementation plan + status board, `tasks/NN-*.md`, `reports/`, blockers, test plan, changelog). The integration of both frontends with the backend (started 2026-11-23) is tracked there. Hard rules (details in the ADRs):

- **Never edit anything under `backend_purepool/`** (ADR-0001). Running it is fine; its `.env` changes only with the owner's approval. Backend problems go in `project-docs/05-delivery/blockers.md`. **Exception:** on 2026-12-01 the owner allowed specific backend changes (listed in the changelog of that date); edit the backend again only when the owner says so.
- The root `Pure Pool API.postman_collection.json` is the contract (ADR-0002); regenerate its views with `python project-docs/scripts/gen_contract.py`, never hand-edit them.
- Work one task at a time (`project-docs/05-delivery/tasks/NN-*.md`, in dependency order). A task is done only after its browser tests pass against the local backend **and** its report is written (ADR-0005). **Testing (changed 2026-12-03):** the owner asked Claude to test with the owner's own browser (Chrome tools) and Android Studio emulator, plus HTTP API checks against the local backend. Claude ticks the "Claude" column of `project-docs/05-delivery/test-tracker.md` only for what it actually ran; the "Owner manual" column is ticked only from what the owner reports. Before 2026-12-03 the owner ran all browser tests by hand. Run only the static gates (`tsc`, lint, admin build), give the owner a short checklist (URL, steps, expected result, the API call to watch), and record a case as Pass only from what the owner reports. Use real data only and never fake a missing endpoint (ADR-0006). **Once a screen is wired it has no fallback or dummy data, ever:** if the server returns nothing or an error, show a loading, empty or error state (with the backend `error.message`), never sample values; delete the mock module and constants in the same task.

## Frontend ↔ backend contract (read before wiring any endpoint)

- Base path is `/api/v1`. Success envelope: `{ success: true, data, meta? }`; error: `{ success: false, error: { code, message } }`. Roles: `ADMIN`, `MANAGER`, `BACK_OFFICE`, `TECHNICIAN`, plus customers.
- **Auth mismatch to resolve:** the backend only accepts `Authorization: Bearer <accessToken>` (HS256 JWT, refresh token separate, `tokenVersion` revocation, `SUSPENDED`/`REJECTED` accounts blocked). The admin app currently sends the token in a custom `token` header and the website sends a raw `Authorization` with no `Bearer` prefix — both will 401 against this backend until changed in `baseApi.ts` / `fetchWraper.tsx` + `clientFetch.ts`. Socket.IO auth is `socket.handshake.auth.token` (access JWT).
- Frontend RTK endpoints and website services are largely mock/placeholder, so don't assume their paths exist; check the real route in `backend_purepool/src/routes/*.routes.js` (or `docs/API_IMPLEMENTATION_GUIDE.md`, which maps each screen to its endpoints) rather than guessing paths.

## Backend architecture (`backend_purepool/`)

- MVC + services, one trio per feature: `routes/<f>.routes.js` → `controllers/<f>.controller.js` → `services/<f>.service.js`. Features: auth, customers, pools, catalog, sales (quotes/contracts), billing, visits, requests, support, admin. Services take plain context data (never `req`/`res`) and return `{ data, created?, meta? }`; controllers are thin adapters (`utils/controller.js`, `utils/api-response.js`); business errors are `AppError` (`errors/app-error.js`).
- `routes/index.js` mounts public routers first, then `authenticate` + `restrictPendingCustomers`, then protected routers — ordering is the auth boundary (a test pins it). Role groups live in `config/roles.js`. The Stripe webhook is mounted in `app.js` *before* `express.json` because it needs the raw body.
- Models are grouped 3–4 per file in `models/*.model.js` and re-exported from `models/index.js`. Transactional workflows shared across features: `activation.service.js`, `scheduling.service.js`, `settlement.service.js`. Commercial rules (extra-visit allowance, expiry terms) are runtime-editable settings with defaults in `services/shared/policy.js`, not constants.
- A background worker runs **inside the API process** (startup + every 60 s, coordinated via DB leases): visit generation, technician auto-assignment, housekeeping (quote/contract expiry, renewal and overdue-invoice notices). Toggle with `AUTO_*_ENABLED` env vars. Integrations (Cloudinary, Stripe, SMTP, OpenAI) are env-gated; without SMTP in development, codes print to the console.
- Tests include structural guards (`import-graph.test.js`, `mvc.test.js`, `syntax-and-routes.test.js`) that fail if layering is broken or a Postman-inventoried route goes missing (relevant only to backend work, which is off-limits during the integration).
- Deeper references: `docs/ARCHITECTURE.md`, `docs/BUSINESS_RULES.md`, `docs/API_IMPLEMENTATION_GUIDE.md`.

## Stale docs — read with caution

- Admin `AGENTS.md` and `PROJECT_GUIDE.md` were written for a **previous project** (beauty/salon marketplace: "pro users", "stylists", promo codes, categories, `/admin/pro-users` endpoints). Those pages, endpoints and the `src/pages/ProUsers` etc. folders do **not** exist here. The still-valid parts are the *conventions*: reusable-component rules, `tryCatchWrapper`, `I`-prefixed types exported from `src/types/index.ts`, RTK `injectEndpoints` pattern, "design-only" workflow (§2.8: write the real integration, verify, comment it out, fall back to a static array — suspended while the integration runs, see above). Trust the source tree over the page/endpoint lists.
- Website `project_structure.md` describes an unrelated "eKayzone" app (TanStack Query, Zustand, reels engine) — not applicable. `code_example_figma.md` is just a Figma-export reference snippet.
- Website `AGENTS.md` (pulled in by its `CLAUDE.md`): this Next.js version has breaking changes; read the relevant guide under `pure_pool_backoffice_website/node_modules/next/dist/docs/` before writing Next-specific code.

## Admin dashboard architecture

- **Routing is config-driven.** `src/Routes/admin.route.tsx` exports `adminRoutes` (grouped nav sections with `title`, `url`, `icon`, `element`, optional `badge`); `src/utils/routesGenerator.ts` turns it into `RouteObject[]`, and the same array drives the sidebar. `src/Routes/Routes.tsx` adds the `/admin/*` detail routes (`customers/:id`, `quotes/:id`, `invoices/:id`, …) by hand plus many legacy top-level redirects (`/customers` → `/admin/customers`). New list page ⇒ add to `adminRoutes`; new detail view ⇒ add to `Routes.tsx` children.
- **Auth guards are currently disabled.** `ProtectedRoute` and `AuthRedirect` have their checks commented out (everything redirects to `/admin/overview`). The intended check is `useUserData()` (JWT from cookie) with `role === "admin"`.
- **API layer:** one `baseApi` (`src/redux/api/baseApi.ts`, RTK Query `fetchBaseQuery`, `credentials: "include"`). Each feature has `src/redux/features/<feature>/<feature>Api.ts` using `baseApi.injectEndpoints`, with cache tags from `src/redux/tagTypes.ts` — a new tag must be added to **both** `tagTypes` and `tagTypesList`. The auth token is sent in a custom **`token` header** (not `Authorization: Bearer`), read from cookie `pure_pool_backoffice_admin_accessToken`; the forgot-password flow swaps in `..._forgetToken` / `..._forgetOtpMatchToken`. Tag types still include leftovers from the old project (`owner`, `listing`, `advertisement`, …).
- **Store:** `src/redux/store.ts` persists nothing (redux-persist was removed). **No auth data in localStorage/sessionStorage in either app:** tokens and the "remember me" flag are cookies, forgot-password email/reset token are 15-minute cookies, and the signed-in user is re-read from `GET /auth/me` (admin: `useUserData` reads that query; website: in-memory cache in `useSessionUser`).
- **Env (`.env`, Vite):** `VITE_PUBLIC_SERVER_URL` (API base, includes `/api/v1`), `VITE_PUBLIC_IMAGE_URL` (prefix for server-stored image paths), `VITE_PUBLIC_SOCKET_API`. Access through `src/helpers/config/envConfig.ts`.
- **Mutations** go through `src/utils/tryCatchWrapper.ts` (`tryCatchWrapper(trigger, { body, params }, { toastLoadingMessage })` → `{ success, ... }`), never raw `.unwrap()`/try-catch. Note RTK triggers receive either `body` directly or `{ body, params }` depending on the endpoint — match the endpoint's `query` signature.
- **List endpoints** take `page`, `limit`, status/filter keys named after the filter, and a search key. Current Contracts/Invoices pages send the search text as `searchParams` (types also allow `searchTerm`); check the specific endpoint/type before choosing.
- **Real-time:** `SocketProvider` exists (`src/context`) but is commented out in `Components/Layout/Main.tsx`; Messages UI is not socket-backed.
- `src/utils/dateFormet.ts` is intentionally misspelled — do not rename. The `promoCodeApi.ts` file mentioned in old docs (zero-width-space filename) belongs to the old project and may not exist.
- Shared UI building blocks live in `src/Components/ui/CustomUi/` (`ReusableTable`, `ReusableModal`, `ConfirmModal`, `PageWraper`, `ReuseTag`, `SpinLoader`, form fields under `ReuseForm/`); prefer them over new components. Tailwind color tokens (`text-base-color`, `bg-secondary-color`, …) are defined in `src/index.css`.

## Website architecture

- **App Router route groups:** `(auth)` (login, register, signup, forgot/reset-password, onboarding), `(mainLayout)` (Navbar + Footer + `ChatBot`; customer pages like `my-pool`, `quotes`, `invoices`, `billing`, `service-request`, `service-history`, `documents`, `pool-settings`, `help-center`, `about-us`). There is no `/dashboard` (the placeholder and its sidebar shell were removed); the customer's home is `/my-pool`. Layout `LayoutProps<"/">` typed helpers are used in the root layout.
- **Data layer = `src/service/<Feature>Service/<Feature>ServiceApi.ts`**, not RTK/TanStack. These are plain async functions (some marked `"use server"`) that call `fetchWithAuth` (server-side, `src/lib/fetchWraper.tsx`, reads the token via `next/headers` cookies in `getAuthToken.tsx`) or `clientFetch` (browser, `src/lib/clientFetch.ts`, `js-cookie`). **Most services currently return hard-coded mock data**, with the real `fetchWithAuth(...)` call left in a "When backend API is live" comment block — swap the mock for that block when wiring an endpoint, keeping the exported payload/response types.
- **Auth token:** cookie `purepool_website_access_token`, sent as a raw `Authorization` header (no `Bearer` prefix). There is no `middleware.ts`/`proxy.ts` yet, so routes are not server-guarded.
- **Env (`.env`):** `NEXT_PUBLIC_BASE_API` (API base, used by `getBaseUrl()`), `NEXT_PUBLIC_SERVER_API` (asset/server origin), `NEXT_PUBLIC_SOCKET_API`; optional `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GOOGLE_MAP_API_KEY`. `getSiteUrl()` falls back to a placeholder domain (`beyondstyles.co.uk`) — set it before deploying. `src/lib/site-config.ts` drives metadata, `app/sitemap.ts` and `app/robots.ts`.
- `next.config.ts` sets `allowedDevOrigins` to a LAN IP for device testing; update it if your IP differs.
- `src/components/ui/CustomUi/` mirrors the admin app's reusable components (`PageWraper`, `ReuseableTable`, `ReuseableModal`, `ReuseTag`, `SpinLoader`, …); `src/components/shared/` contains both marketing chrome (Navbar/Footer) and a copied shadcn admin-sidebar set (`app-sidebar`, `nav-group`, `sidebar-data`, …) used by the dashboard layout. Fonts: Onest (`next/font`).
- Designs are implemented from Figma; match the supplied screenshot/mockup exactly (spacing, colors, which elements appear) and verify visually in the running dev server.

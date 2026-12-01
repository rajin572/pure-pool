# Test plan

How every task's browser tests are run and recorded. The test cases themselves live in each task file under "Browser test cases". Results go into the task's report (`reports/NN-*.md`).

## Approach

- **Who runs it (from task 02, owner's decision 2026-11-23):** the **owner tests by hand** in their own browser. Claude does not run browser tests. After building a task, Claude runs the static gates and sends a manual checklist for that task: the page to open, the steps, the expected result, and the request to watch in the Network tab (method, path, status, `Authorization: Bearer`). The owner replies with Pass or Fail per case (and what they saw for a Fail); the report records each as "owner, manual". The rest of this page describes what a case checks. The puppeteer scripts mentioned below were used for tasks 00 and 01 and can still be run by the owner.
- **Where:** a real browser against the **local backend**. The dev-browser skill doesn't support Windows, so tests drive the installed Chrome with puppeteer-core scripts in [../scripts/browser-tests/](../scripts/browser-tests/README.md), which also lists the rules (no secrets in output, never call logout). Screenshots are taken for key states.
- **What each test checks:** the UI result (and that it persists after a reload), plus the network call: correct method and path, `Authorization: Bearer …` header, payload matching the Postman request, 2xx status. No CORS errors in the console.
- **Coverage per task:**
  - **Flow tests (`F NN-xx`):** end-to-end user stories across screens and roles.
  - **Per-endpoint tests (`E NN-xx`):** one per in-scope endpoint, plus one invalid input and one wrong-role or logged-out call where they apply.
  - Empty, loading and error states on every wired screen.
- **Business flows** that span tasks follow [../02-product/journeys.md](../02-product/journeys.md): onboarding → installation → maintenance → service request → repair. Tasks 07–10 run them end to end.
- **Static gates before browser testing:** admin `npm run build`; website `npm run lint` and `npm run build`.
- **Result values:** Pass / Fail / Blocked. A Blocked result must link to [blockers.md](blockers.md).

## Local test environment

| Piece | Command (run inside the folder) | URL |
|---|---|---|
| Backend | `cd backend_purepool && npm run dev` | `http://localhost:5000` (health: `/health`) |
| Admin dashboard | `cd pure_pool_backoffice_admin_dashboard && npm run dev` | `http://localhost:5173` |
| Website | `cd pure_pool_backoffice_website && npm run dev` | `http://localhost:3000` |

- The backend `CORS_ORIGINS` allows `localhost:3000` and `localhost:5173` (plus the Netlify and Vercel deployments). Use exactly these ports, and don't change CORS without asking.
- `npm run dev` in the backend runs `scripts/setup.js` first. It validates the env, creates the admin if missing and seeds plans and catalog defaults, and it may write generated secrets into `backend_purepool/.env`. That is the backend's own tooling and is expected.
- Both frontend `.env` files currently point at old or unrelated servers. [Task 00](tasks/00-foundation.md) repoints them to `http://localhost:5000`.
- **Postman as a test-data tool:** import the root collection plus `backend_purepool/postman/Pure_Pool_Local.postman_environment.json`. Its scripts store ids (`customerId`, `poolId`, `quoteId` …) as you go. Use it to create data that only the technician app would create (reports, incidents, repair quotes, pool corrections).

## Data safety (read before every test session)

- **Shared database.** The backend's MongoDB is an Atlas cluster, not a throwaway local DB, so every test creates real shared data. Prefix test records (`ZZ Test …`) and list what you created in the report.
- **Real emails.** SMTP is configured (checked 2026-11-23), so verification codes, invites and quote/invoice notices are really sent. Use inboxes you control (e.g. Gmail plus-addresses `you+pp-customer1@gmail.com`), never made-up addresses.
- **Background worker.** The local backend runs auto-assignment, visit generation and housekeeping (expiry, renewal and overdue-invoice emails) against that database. Whether to disable it locally is an open question: [Q&A](../01-discovery/qa.md) Q-01.
- **Payments.** Card payment needs the Stripe publishable key (`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` in the website `.env.local`, `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` in the customer app `.env`, then restart both) and a public tunnel set as the Stripe webhook URL (`<tunnel>/api/v1/webhooks/stripe`, events `payment_intent.succeeded` and `payment_intent.payment_failed`). Without them use "Mark as paid".
- Never paste passwords, tokens or `.env` values into docs, reports or screenshots.

## Test accounts

| Role | How to get one |
|---|---|
| ADMIN | `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend_purepool/.env` (created by setup). Never write the password anywhere. |
| MANAGER / BACK_OFFICE | Admin invites via `POST /staff/invite`. The invitee accepts with the token from the invite email (`POST /staff/accept-invite`). |
| TECHNICIAN | Admin creates via `POST /technicians` (invite email to set the password). Only its data appears in our apps. |
| CUSTOMER (pending) | Website register (with an inbox you control) → verify the email code → onboarding `POST /onboarding/pool` with `submit:true`. Until approved, only `/auth/*`, `/onboarding*`, `/uploads`, `/notifications*`, `/properties*`, `/pools*`, `/plans`, `/conversations*` work; everything else returns `403 ACCOUNT_PENDING_REVIEW`. |
| CUSTOMER (approved) | Admin approves the sign-up (`POST /signups/:id/review {approve:true}`). This also creates an INSTALLATION quote in "Quotes to price". |

Role capabilities: [../02-product/roles.md](../02-product/roles.md).

## Test-case index

| Task | Flow tests | Per-endpoint tests |
|---|---|---|
| [00 Foundation](tasks/00-foundation.md) | F00-01…08 | — |
| [01 Authentication](tasks/01-authentication.md) … [12 Administration](tasks/12-administration.md) | `F NN-xx` in each task | `E NN-xx`, one per in-scope endpoint |
| Mobile apps ([ADR-0007](../04-architecture/adr/0007-mobile-apps-join-the-integration.md)) | `CA NN-xx` (customer app) and `TA NN-xx` (technician app) in each task's "Mobile apps" section | covered by the CA / TA cases (no separate E-cases) |

<a id="mobile-apps"></a>
## Mobile apps

How the customer app (`purepool_main_app/`) and the technician app (`purepool_technician_app/`) are tested. Everything above (data safety, test accounts, owner runs the tests) applies too.

- **Who runs it:** the owner, by hand, on a phone. Claude runs only `npx tsc --noEmit` and `npx expo lint` and hands over a checklist (screen, steps, expected result, and the request to look for in the backend console).
- **Setup:**
  1. Backend: `cd backend_purepool && npm run dev`. It listens on all network interfaces, so the phone can reach it at `http://<PC LAN IP>:5000`. The PC firewall must allow port 5000 on the private network.
  2. App `.env` (never committed): `EXPO_PUBLIC_API_URL=http://<PC LAN IP>:5000/api/v1` and `EXPO_PUBLIC_ASSET_URL=http://<PC LAN IP>:5000`.
  3. `npx expo start` inside the app folder; open it in **Expo Go** (same Wi-Fi) with the QR code or `exp://<PC LAN IP>:<port>`. If Metro runs out of memory, set `NODE_OPTIONS=--max-old-space-size=8192` first.
  4. CORS does not apply to the native apps (they send no `Origin`). Do not change `CORS_ORIGINS` for them.
- **What to check:** the screen result (and that it survives pull-to-refresh and an app restart) and the request in the backend console (method, path, status). For a closer look, open React Native DevTools from the Expo terminal (`j`) and use its Network tab.
- **Expo Go limits:** Stripe card payment (Q-37) runs in Expo Go; only Apple Pay and Google Pay need a development build (`npx expo run:android`). Everything else in the plan runs in Expo Go.
- **Accounts:** CA uses the CUSTOMER accounts above (pending and approved). TA needs a TECHNICIAN account (admin › Technicians › create; the technician sets the password from the invite) and visits assigned to it in the admin Schedule.
- **Cross-app flows to run once both apps are wired:** (1) customer signs up and submits the wizard on the phone → office approves on the web → quote and contract on the website → installation visit on the technician app → maintenance visits appear in the technician's Schedule; (2) technician submits a visit report → office approves → the customer sees it in History; (3) customer sends a service request → office assigns → technician does the visit; (4) technician reports a critical incident → office dispatches.

<a id="website-extra-pages"></a>
## Website extra pages (Q-13)

Owner runs these by hand with an approved customer (`npm run dev` in the website, backend running). No fake data: every page must show loading, empty or the backend `error.message`.

| Page | Steps | Expected | Request to watch |
|---|---|---|---|
| `/notifications` (also the bell's "View all notifications") | Open the page; click an unread item; click "Mark all as read"; "Load more" if there are more than 20 | Unread items have a dot; clicking marks one read; mark all clears the unread count; empty account shows "No notifications yet." | `GET /notifications?page=&limit=20`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` |
| `/contracts`, `/contracts/:id` | Open a contract awaiting signature, tick agree, enter a name, sign; download the PDF | Redirects to `/invoices` with the new invoice; signed contract shows "Signed on ..."; PDF downloads | `GET /contracts`, `GET /contracts/:id`, `POST /contracts/:id/sign`, `GET /contracts/:id/pdf` |
| `/contracts-renewals` | Open with a contract ending soon and a RENEWAL contract awaiting signature (office creates it with `POST /contracts/renewals`) | "Awaiting your signature" lists the renewal and links to its sign page; "Ending soon" shows days left; sections show their empty text otherwise | `GET /contracts` |
| `/equipment-manuals-warranties` | Open with a pool that has equipment and a MANUAL/WARRANTY document linked to it (office adds via `POST /documents` with `equipmentId`) | One card per equipment with warranty badge, dates, condition and manual/warranty links; empty text if no equipment | `GET /pools`, `GET /pools/:id/equipment`, `GET /documents?poolId=` |
| `/messages` | Click "Message the office", send a text; reply from the admin Messages page; reload | Conversation appears in the list with last message; reply shows live (socket) or on tab refocus; unread badge clears when opened | `GET /conversations?kind=DIRECT,CUSTOMER_SUPPORT`, `POST /conversations`, `GET/POST /conversations/:id/messages`, `POST /conversations/:id/read` |
| `/contact`, footer "Contact us" | Submit the form logged out and logged in | Success message; a lead appears in the admin Leads list | `POST /public/leads` (`kind: CONTACT`) |
| Server guard | Logged out, open `/contracts`, `/notifications`, `/messages`, `/contracts-renewals`, `/equipment-manuals-warranties` | Redirect to `/login?next=...`; `/contact` stays public | none |

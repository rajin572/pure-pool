# Screens

Source: `pure_pool_backoffice_admin_dashboard/src/Routes/admin.route.tsx`, `pure_pool_backoffice_admin_dashboard/src/Routes/Routes.tsx`, `pure_pool_backoffice_admin_dashboard/src/pages/**`, `pure_pool_backoffice_admin_dashboard/src/Components/**/data.ts`, `pure_pool_backoffice_website/src/app/**/page.tsx`, `pure_pool_backoffice_website/src/service/**`, `backend_purepool/docs/API_IMPLEMENTATION_GUIDE.md` (tables "Back Office dashboard" and "Client website and client app"). Snapshot 2026-11-23. Code is the source of truth; re-check routes and data sources if they changed.

Figma pages: Back Office Dashboard; Web Design – Client; App Design – Client (guide line 7). Figma link: see `01-discovery/qa.md`. Tokens and components are in [design-system.md](design-system.md).

The two mobile apps (customer app and technician app, added 2026-11-30) are in [section 5](#5-mobile-apps).

**How to read the tables**

- **Backend endpoints** is a short pointer to the guide row, not the full list. Each task file holds the full list.
- **Integration phase** links to the integration task file. When a row spans two phases, the primary one comes first.
- **Current data state:**
  - **static**: the page renders a local `DUMMY_*`, `INITIAL_*` or `Components/<Feature>/data.ts` array. In admin pages the real RTK hook sits in a `/* … */` block under `// TODO: wire to use<X>Query…`.
  - **mock**: a website service function returns a `MOCK_*` constant or hard-coded data, with the real `fetchWithAuth` call kept in a comment.
  - **live**: an uncommented real API call.
  - **not built**: the guide describes the screen but there is no UI for it.

Phase files: [00](../05-delivery/tasks/00-foundation.md) foundation · [01](../05-delivery/tasks/01-authentication.md) authentication · [02](../05-delivery/tasks/02-user.md) user · [03](../05-delivery/tasks/03-catalog.md) catalog · [04](../05-delivery/tasks/04-customers.md) customers · [05](../05-delivery/tasks/05-team.md) team · [06](../05-delivery/tasks/06-pools.md) pools · [07](../05-delivery/tasks/07-sales.md) sales · [08](../05-delivery/tasks/08-billing.md) billing · [09](../05-delivery/tasks/09-field-operations.md) field operations · [10](../05-delivery/tasks/10-service-requests.md) service requests · [11](../05-delivery/tasks/11-support-ai.md) support/AI · [12](../05-delivery/tasks/12-administration.md) administration.

---

## 1. Back-office admin dashboard (`pure_pool_backoffice_admin_dashboard`)

- **Routing:**
  - List pages are generated from `adminRoutes` under `/admin/<url>`, and the same array drives the sidebar.
  - Detail routes and auth routes are added by hand in `Routes.tsx`.
  - Legacy top-level paths (`/customers`, `/quotes/:id`, `/staff`, `/prices`, …) redirect to `/admin/...`.
  - `/`, `/dashboard`, `/admin`, `/admin/dashboard` and `/overview` all redirect to `/admin/overview`.
  - Auth guards are disabled.
- **Page paths:** relative to `pure_pool_backoffice_admin_dashboard/src/`.
- **Data state:** every page below is **static**. The only uncommented API hook in the app is `useGetAvailableTechniciansQuery` in `Components/Overview/AssignModal.tsx`, which calls `/admin/technicians/available`. That path is not in the guide.
- **Path mismatch (cross-cutting, [00](../05-delivery/tasks/00-foundation.md)):** the existing RTK endpoints in `src/redux/features/*/*Api.ts` target `/admin/*`, `/problems` and `/requests` (for example `/admin/settings/plans` and `/admin/invoices/:id/mark-as-paid`). The guide uses `/incidents`, `/service-requests`, `/plans`, `/catalog`, `/settings/*`, `/dashboard/*` and `/invoices/:id/manual-payment`. Uncommenting the hooks will not integrate anything; every endpoint has to be rewritten against the guide.

| Screen | Route | Page / entry file | Backend endpoints (guide) | Integration phase | Current data state |
|---|---|---|---|---|---|
| Sign in | `/sign-in` | `pages/Auth/SignIn.tsx` | `POST /auth/login` (the Back Office table has no login row; the endpoint comes from the client table) | [01](../05-delivery/tasks/01-authentication.md) | static: `useLoginMutation` commented out; guards off |
| Forgot password (email) | `/forgot-password` | `pages/Auth/ForgetPassword.tsx` | `POST /auth/forgot-password` | [01](../05-delivery/tasks/01-authentication.md) | static (hook commented out) |
| Forgot password: OTP | `/forgot-password/otp-verify` | `pages/Auth/OtpPage.tsx` | `POST /auth/verify-reset-code` | [01](../05-delivery/tasks/01-authentication.md) | static (hook commented out) |
| Update password | `/update-password` | `pages/Auth/UpdatePassword.tsx` | `POST /auth/reset-password` | [01](../05-delivery/tasks/01-authentication.md) | static (hook commented out) |
| Sidebar badges | component: `badge` fields in `Routes/admin.route.tsx` | — | `GET /dashboard/navigation-counts` | [12](../05-delivery/tasks/12-administration.md) | static: hard-coded strings ("1", "7", "5", "6", "12", "9", "3", "5") |
| Emergency banner | component: `Components/ui/CustomUi/EmergencyBanner.tsx`, used on several pages | — | `GET /incidents?tab=emergencies` | [12](../05-delivery/tasks/12-administration.md) + [10](../05-delivery/tasks/10-service-requests.md) | static (default message prop) |
| Header search | component: Search icon button in `Components/Layout/Topbar.tsx` | — | `GET /search?q=` | [04](../05-delivery/tasks/04-customers.md) | not wired (icon only) |
| Overview (KPI cards, Needs your attention, Today's team) | `/admin/overview` | `pages/Overview/OverviewPage.tsx` | `GET /dashboard/overview` | [12](../05-delivery/tasks/12-administration.md) | static: `DUMMY_OVERVIEW_DATA`. `AssignModal` makes a live call to a non-guide path |
| Emergency list | `/admin/emergency` | `pages/TodaysWorks/Emergency/EmergencyPage.tsx` | `GET /incidents` (tabs, `meta.counts`) | [10](../05-delivery/tasks/10-service-requests.md) | static: `DUMMY_PROBLEMS` (commented hook targets `/problems`) |
| Emergency detail (Send technician / Mark as sorted) | `/admin/emergency/:id` | `pages/TodaysWorks/Emergency/ProblemDetailView.tsx` | `GET /incidents/:id`, dispatch, `PATCH /incidents/:id` | [10](../05-delivery/tasks/10-service-requests.md) | static: `DUMMY_PROBLEMS` |
| Schedule (day view, Auto-assign, Full calendar, + New job, Assign) | `/admin/schedule` | `pages/TodaysWorks/Schedule/SchedulePage.tsx` (modals in `Components/Schedule/`) | `GET /schedule/board`, `POST /visits/auto-assign`, `GET /schedule/calendar`, `POST /visits`, technician-suggestions, `/visits/:id/assign` | [09](../05-delivery/tasks/09-field-operations.md) | static: `Components/Schedule/ScheduleData.ts` |
| Visit detail (visit drawer: Reassign / Change time / Cancel / Undo) | `/admin/schedule/:id` | `pages/TodaysWorks/Schedule/ScheduleDetailView.tsx` | `/visits/:id/assign`, `/reschedule`, `/status`, `/restore` | [09](../05-delivery/tasks/09-field-operations.md) | static: `ScheduleData.ts`. The guide describes a drawer; the app uses a route |
| Requests list | `/admin/requests` | `pages/TodaysWorks/Requests/RequestsPage.tsx` | `GET /service-requests` (tabs, `meta.counts`) | [10](../05-delivery/tasks/10-service-requests.md) | static: `Components/Requests/data.ts` |
| Request detail (Assign / Cancel assignment) | `/admin/requests/:id` | `pages/TodaysWorks/Requests/RequestDetailView.tsx` | `GET /service-requests/:id`, assign, unassign | [10](../05-delivery/tasks/10-service-requests.md) | static: `DUMMY_REQUESTS` |
| Quotes list | `/admin/quotes` | `pages/TodaysWorks/Quotes/QuotesPage.tsx` | `GET /quotes` (`meta.counts`) | [07](../05-delivery/tasks/07-sales.md) | static: `Components/Quotes/data.ts` |
| Quote pricing / sent quote | `/admin/quotes/:id` | `pages/TodaysWorks/Quotes/QuoteDetailView.tsx` (`Components/Quotes/QuotePricingView.tsx`, `SentQuoteView.tsx`) | `GET /quotes/:id`, `PATCH /quotes/:id/price`, send, remind, revise, cancel | [07](../05-delivery/tasks/07-sales.md) | static: `Components/Quotes/data.ts` |
| Sign-ups list | `/admin/signups` | `pages/NewCustomers/Signups/SignupsPage.tsx` | `GET /signups` | [04](../05-delivery/tasks/04-customers.md) | static: `Components/Signups/data.ts` |
| Sign-up review (Approve / Turn down, edit pool) | `/admin/signups/:id` | `pages/NewCustomers/Signups/SignupDetailView.tsx` | `GET /signups/:id`, `POST /signups/:id/review`, `PATCH /pools/:id` | [04](../05-delivery/tasks/04-customers.md) + [06](../05-delivery/tasks/06-pools.md) | static: `Components/Signups/data.ts` |
| Customers list | `/admin/customers` | `pages/Customers/CustomersPage.tsx` | `GET /customers` | [04](../05-delivery/tasks/04-customers.md) | static: `DUMMY_CUSTOMERS` |
| Customer page (tabs Overview / Pools / Visits / Money / Contracts, notes, block, Set up schedule, Message) | `/admin/customers/:id` | `pages/Customers/CustomerDetailView.tsx` (`Components/Customers/*Tab.tsx`, `SetupScheduleModal.tsx`) | `GET /customers/:id`, notes, status, `POST /schedules`, `POST /conversations` | [04](../05-delivery/tasks/04-customers.md) + [06](../05-delivery/tasks/06-pools.md), [09](../05-delivery/tasks/09-field-operations.md), [11](../05-delivery/tasks/11-support-ai.md) | static: `DUMMY_MIRAMAR_HOTEL` |
| Visit reports list | `/admin/visit-reports` | `pages/VisitReports/VisitReportsPage.tsx` | `GET /visit-reports?status=TO_CHECK` | [09](../05-delivery/tasks/09-field-operations.md) | static: `DUMMY_VISIT_REPORTS` |
| Visit report review (Approve / Send back, Create report) | `/admin/visit-reports/:id` | `pages/VisitReports/VisitReportDetailView.tsx` | `GET /visit-reports/:id`, review, `POST /visit-reports` | [09](../05-delivery/tasks/09-field-operations.md) | static: `DUMMY_VISIT_REPORTS` |
| Technicians list (+ invite) | `/admin/technicians` | `pages/Technicians/TechniciansPage.tsx` | `GET /technicians`, `POST /technicians` | [05](../05-delivery/tasks/05-team.md) | static: `DUMMY_TECHNICIANS` |
| Technician page (edit, Not available, remove) | `/admin/technicians/:id` | `pages/Technicians/TechnicianDetailView.tsx` | `GET` / `PATCH /technicians/:id`, availability-impact, unavailability, remove | [05](../05-delivery/tasks/05-team.md) | static: `DUMMY_CARLOS_MARTINEZ` |
| Invoices list (+ summary, create) | `/admin/invoices` | `pages/Invoices/InvoicesPage.tsx` | `GET /invoices`, `/invoices/summary`, `/invoices/next-number`, `POST /invoices` | [08](../05-delivery/tasks/08-billing.md) | static: `DUMMY_INVOICES`, `DUMMY_INVOICE_STATS` |
| Invoice detail (Mark as paid, remind, PDF) | `/admin/invoices/:id` | `pages/Invoices/InvoiceDetailView.tsx` | `GET /invoices/:id`, manual-payment, remind, pdf | [08](../05-delivery/tasks/08-billing.md) | static: `DUMMY_INVOICES` |
| Contracts list (+ New contract) | `/admin/contracts` | `pages/Contracts/ContractsPage.tsx` | `GET /contracts`, `POST /contracts`, renewals | [07](../05-delivery/tasks/07-sales.md) | static: `DUMMY_CONTRACTS` |
| Contract detail | `/admin/contracts/:id` | `pages/Contracts/ContractDetailView.tsx` | `GET` / `PATCH /contracts/:id`, pdf | [07](../05-delivery/tasks/07-sales.md) | static: `DUMMY_CONTRACTS` |
| Messages (technicians / groups / customer chats) | `/admin/messages` | `pages/Messages/MessagesPage.tsx` | `GET /conversations`, messages, read, groups | [11](../05-delivery/tasks/11-support-ai.md) | static: `Components/Messages/data.ts`. No socket (`SocketProvider` commented out) |
| Settings › Staff | `/admin/settings-staff` | `pages/Staff/StaffPage.tsx` | `GET /staff`, invite, `PATCH /staff/:id` | [05](../05-delivery/tasks/05-team.md) | static: `INITIAL_STAFF_MEMBERS` |
| Settings › Prices and services (Plans, Labour & parts, Equipment, Chemicals, Water ranges, Visit checklist) | `/admin/settings-prices` | `pages/PricesServices/PricesServicesPage.tsx` (`Components/PricesServices/*Tab.tsx`) | `/plans`, `PUT /settings/labourRate`, `/catalog?kind=`, `PUT /catalog/order` | [03](../05-delivery/tasks/03-catalog.md) | static: `Components/PricesServices/data.ts` (`INITIAL_*`) |
| My profile (details, password) | `/admin/profile` | `pages/Profile/ProfilePage.tsx` (`Components/Profile/ProfileDetailsTab.tsx`, `ProfilePasswordTab.tsx`) | `GET` / `PATCH /auth/me`, `POST /auth/change-password` | [02](../05-delivery/tasks/02-user.md) | static: `INITIAL_USER_PROFILE` |
| 404 | `*` | `Components/ui/CustomUi/NotFound/NotFound.tsx` | — | — | static |

---

## 2. Customer website (`pure_pool_backoffice_website`)

- **Route groups:** `(auth)` (no chrome), `(mainLayout)` (Navbar, Footer, ChatBot). The old `(dashboardLayout)` sidebar shell was removed on 2026-11-23 (Q-12).
- **Page paths:** relative to `pure_pool_backoffice_website/src/`.
- **Data:** comes from `service/<Feature>Service/<Feature>ServiceApi.ts`.
- **Path mismatch (cross-cutting, [00](../05-delivery/tasks/00-foundation.md)):** several commented "real" calls use paths outside the guide:
  - `/api/support/contact` and `/api/support/faqs` in HelpCenter, and `/api/chat/message` in Chat. These could double the `/api` prefix if the base URL already ends in `/api/v1`.
  - The live MyPool paths below.

  Rewrite these against the guide rather than just uncommenting them.

| Screen | Route | Page / entry file | Backend endpoints (guide) | Integration phase | Current data state |
|---|---|---|---|---|---|
| Home (incl. pricing, Get a free quote) | `/` | `app/(mainLayout)/page.tsx` (`components/homepage/MaintenancePlansSection.tsx`, `QuoteRequestModal.tsx`) | `GET /public/plans`; `POST /public/leads` | [03](../05-delivery/tasks/03-catalog.md) + [04](../05-delivery/tasks/04-customers.md) | static: `PLANS` array in `MaintenancePlansSection`. The quote modal's API call is commented out; it only shows a success toast |
| About us | `/about-us` | `app/(mainLayout)/about-us/page.tsx` | — | — | static marketing |
| Log in | `/login` | `app/(auth)/login/page.tsx` → `components/auth/LoginClient.tsx` | `POST /auth/login` | [01](../05-delivery/tasks/01-authentication.md) | mock (`AuthService` makes no live calls) |
| Sign up | `/register` and `/signup` (both render `RegisterClient`) | `app/(auth)/register/page.tsx`, `app/(auth)/signup/page.tsx` | `POST /auth/register` | [01](../05-delivery/tasks/01-authentication.md) | mock |
| Verify code (sign-up) | `/register/verify` | `app/(auth)/register/verify/page.tsx` (`components/auth/OtpVerificationCard.tsx`) | `POST /auth/verify-email`, `POST /auth/resend-verification` | [01](../05-delivery/tasks/01-authentication.md) | mock (`setTimeout`, then push to `/onboarding?step=1`) |
| Forgot password (email) | `/forgot-password` | `app/(auth)/forgot-password/page.tsx` → `ForgotPasswordClient` | `POST /auth/forgot-password` | [01](../05-delivery/tasks/01-authentication.md) | mock |
| Forgot password: email sent | `/forgot-password/email-sent` | `app/(auth)/forgot-password/email-sent/page.tsx` → `ForgotEmailSentClient` | — | [01](../05-delivery/tasks/01-authentication.md) | static |
| Forgot password: code | `/forgot-password/verify` | `app/(auth)/forgot-password/verify/page.tsx` → `ForgotVerifyClient` | `POST /auth/verify-reset-code` | [01](../05-delivery/tasks/01-authentication.md) | mock |
| Reset password / success | `/reset-password`, `/reset-password/success` | `app/(auth)/reset-password/page.tsx` → `ResetPasswordClient`; `.../success/page.tsx` → `ResetSuccessClient` | `POST /auth/reset-password` | [01](../05-delivery/tasks/01-authentication.md) | mock / static |
| Registration steps 1–5 + Review + Success | `/onboarding` | `app/(auth)/onboarding/page.tsx` → `components/onboarding/OnboardingClient.tsx` (`Step1Location` … `Step5Equipment`, `StepReview`) | `POST /uploads`, `POST /onboarding/pool`, `GET /onboarding` | [02](../05-delivery/tasks/02-user.md) | mock (`initialOnboardingData`) |
| My Pool (Overview / Water condition / Equipment / Service visit, Request service) | `/my-pool` | `app/(mainLayout)/my-pool/page.tsx` → `components/mypool/MyPoolClientWrapper.tsx` | `GET /pools`, `/pools/:id`, `/pools/:id/water`, `/pools/:poolId/equipment`, `/visit-reports?poolId=` | [06](../05-delivery/tasks/06-pools.md) + [09](../05-delivery/tasks/09-field-operations.md) | **live attempt with mock fallback**: the only service with uncommented `fetchWithAuth`, but its paths do not match the guide (`/pools/:id/overview`, `/water-condition`, `/service-visits`, `/pools/service-request`, `/specifications`). Errors fall back to mock data |
| Service history | `/service-history` | `app/(mainLayout)/service-history/page.tsx` → `ServiceHistoryClient` | `GET /visit-reports`, `/visit-reports/:id` | [09](../05-delivery/tasks/09-field-operations.md) | mock: `MOCK_SERVICE_HISTORY_RECORDS` |
| Billing | `/billing` | `app/(mainLayout)/billing/page.tsx` → `components/invoices/InvoicesClient` | `GET /invoices?tab&sort`, `/invoices/:id`, `payment-intent`, pdf | [08](../05-delivery/tasks/08-billing.md) | mock: `MOCK_INVOICE_RECORDS` (also used as the fallback when the result is empty) |
| Invoices | `/invoices` | `app/(mainLayout)/invoices/page.tsx` → `InvoicesClient` (same component as `/billing`) | same as Billing | [08](../05-delivery/tasks/08-billing.md) | mock: `MOCK_INVOICE_RECORDS` |
| Quotes & proposals | `/quotes` | `app/(mainLayout)/quotes/page.tsx` → `QuotesClient` | `GET /quotes?tab`, respond, reopen, pdf | [07](../05-delivery/tasks/07-sales.md) | mock: `MOCK_QUOTE_RECORDS` |
| Quote detail (Accept / Decline, repair signature) | `/quotes/[id]` | `app/(mainLayout)/quotes/[id]/page.tsx` → `components/quotes/details/QuoteDetailsView` | `GET /quotes/:id`, `/respond`, `/repair-sign`, pdf | [07](../05-delivery/tasks/07-sales.md) | mock: `MOCK_QUOTE_RECORDS` |
| Service requests | `/service-request` | `app/(mainLayout)/service-request/page.tsx` → `ServiceRequestClient` | `GET /service-requests?tab`, `POST /service-requests`, cancel | [10](../05-delivery/tasks/10-service-requests.md) | mock: `MOCK_SERVICE_REQUESTS` |
| Documents | `/documents` | `app/(mainLayout)/documents/page.tsx` → `DocumentsClient` | `GET /documents?kind&sort` | [06](../05-delivery/tasks/06-pools.md) | mock: `MOCK_DOCUMENTS` |
| Pool settings | `/pool-settings` | `app/(mainLayout)/pool-settings/page.tsx` → `components/pool-settings/PoolSettingsView.tsx` | `PATCH /pools/:id`, `PATCH /properties/:id` | [06](../05-delivery/tasks/06-pools.md) + [04](../05-delivery/tasks/04-customers.md) | mock: `MOCK_POOL_SETTINGS` |
| Help center | `/help-center` | `app/(mainLayout)/help-center/page.tsx` → `HelpCenterClient` | no guide row (the commented calls point at `/api/support/contact` and `/api/support/faqs`) | [11](../05-delivery/tasks/11-support-ai.md)? (unconfirmed) | mock: `MOCK_HELP_FAQS` |
| Profile menu (edit profile, language, password, log out) | component: `components/profile/ProfileDropdown.tsx` and modals, in `Navbar` | — | `PATCH /auth/me`, `POST /auth/change-password`, `POST /auth/logout` | [02](../05-delivery/tasks/02-user.md) + [01](../05-delivery/tasks/01-authentication.md) | mock: `MOCK_USER_PROFILE` |
| Notifications | component: bell button in `components/shared/Navbar.tsx` | — | `GET /notifications`, unread-count, read, read-all | [02](../05-delivery/tasks/02-user.md) | not built (button only; no service) |
| Chat bot / support | component: `components/chatbot/ChatBot.tsx`, mounted in `app/(mainLayout)/layout.tsx` | — | `POST /conversations {kind:"AI_SUPPORT"}`, `ai-reply`, `handoff` | [11](../05-delivery/tasks/11-support-ai.md) | mock: `ChatService.sendChatMessage` returns `PREDEFINED_REPLIES` |
| 404 | not-found | `app/not-found.tsx` | — | — | static |

---

## 3. Guide screens with no page yet

**Back Office dashboard**

| Guide screen | Endpoints | Phase | Notes |
|---|---|---|---|
| Pending charges (extra visits, excess chemicals) | `GET /pending-charges`, review, invoice | [08](../05-delivery/tasks/08-billing.md) | No page, component or route |
| Pool details to check | `GET /pool-corrections?status=REVIEW_REQUIRED`, review | [06](../05-delivery/tasks/06-pools.md) | Appears only as an item in the Overview "Needs your attention" dummy data |
| Pool drawer (Overview / Equipment / Readings / Visit history) | `GET /pools/:id`, equipment, water | [06](../05-delivery/tasks/06-pools.md) | No drawer. The closest UI is the Customer › Pools tab (`Components/Customers/CustomerPoolsTab.tsx`) |
| Business policies | `GET /settings/policies`, `PUT /settings/:key` | [12](../05-delivery/tasks/12-administration.md) | No Settings › Policies page; only Staff and Prices and services exist |
| Header search | `GET /search?q=` | [04](../05-delivery/tasks/04-customers.md) | Only a Topbar icon exists |

**Client website**

| Guide screen | Endpoints | Phase | Notes |
|---|---|---|---|
| Contract signing / My plans | `GET /contracts`, `/contracts/:id`, `POST /contracts/:id/sign`, pdf | [07](../05-delivery/tasks/07-sales.md) | No page |
| Notifications list | `/notifications*` | [02](../05-delivery/tasks/02-user.md) | Navbar bell only |
| Human support / Message your technician | `POST /conversations {kind:"CUSTOMER_SUPPORT"}` / `{participants:[technicianId]}` | [11](../05-delivery/tasks/11-support-ai.md) | No UI found apart from the AI chatbot |
| Pay invoice (Stripe) | `POST /invoices/:id/payment-intent` | [08](../05-delivery/tasks/08-billing.md) | Partly there: `components/invoices/InvoiceViewModal.tsx` has a mocked Pay button (the `payInvoice` call is commented out). A separate `components/billing/PayInvoiceModal.tsx` exists, but only the unused `BillingClient` renders it. There is no Stripe UI |

## 4. Pages with no guide screen

| App | Route | Notes |
|---|---|---|
| Admin | `/sign-in`, `/forgot-password`, `/forgot-password/otp-verify`, `/update-password` | The Back Office table has no auth row. They are mapped to 01 using the client auth endpoints |
| Admin | `/admin/schedule/:id` | The guide describes a visit **drawer**; the app has a full detail route |
| Website | `/about-us` | Marketing page, no data |
| Website | `/help-center` | FAQ and contact form. The guide has no endpoint for it |
| Website | `/signup` | Duplicate of `/register` |
| Website | `/invoices` | Duplicate of `/billing` (same `InvoicesClient`) |
| Website | `/forgot-password/email-sent`, `/reset-password/success` | Confirmation screens with no API call |

## 5. Mobile apps

Both apps are 1:1 ports of the client's Flutter designs (routes and Flutter names in each app's `docs/CONVERSION.md`). Every screen is **static** today (dummy data in `src/features/**/data.ts` and stores). The endpoint detail per screen is in the "Mobile apps" section of the task named in the last column ([ADR-0007](../04-architecture/adr/0007-mobile-apps-join-the-integration.md)).

### 5.1 Customer app (`purepool_main_app`, track CA)

| Screen (route) | Backend | Task |
|---|---|---|
| Splash, Welcome, Sign in, Sign up, OTP, Forgot password (3) | `/auth/*` | [01](../05-delivery/tasks/01-authentication.md) |
| Pool registration wizard (`pool-location` … `all-set`) | `/onboarding`, `/onboarding/pool`, `/uploads` | [02](../05-delivery/tasks/02-user.md) |
| Profile, Edit profile, Password & security, Change password, Language, Notification settings (empty in design) | `/auth/me`, `/auth/change-password`, `/auth/me/deletion-request` | [02](../05-delivery/tasks/02-user.md) |
| Home (pool card, water, next maintenance, balance, recent activity, quick actions) | `/pools`, `/pools/:id`, `/invoices`, `/visit-reports` | [06](../05-delivery/tasks/06-pools.md), [08](../05-delivery/tasks/08-billing.md), [09](../05-delivery/tasks/09-field-operations.md) |
| Pool detail, My pools, My pool detail, Documents | `/pools*`, `/documents` | [06](../05-delivery/tasks/06-pools.md) |
| My plans, Contracts (both empty in design), Quotes (no screen) | `/contracts`, `/quotes` | [07](../05-delivery/tasks/07-sales.md), D-09 |
| Payments tab, Invoice details, Invoices | `/invoices*` | [08](../05-delivery/tasks/08-billing.md) |
| History tab, History details | `/visit-reports*` | [09](../05-delivery/tasks/09-field-operations.md) |
| Service request form, sheet, submitted dialog, My requests | `/service-requests*` | [10](../05-delivery/tasks/10-service-requests.md) |
| Chat button (no screen), Contact us, FAQ, Terms, Privacy | none yet (D-09, Q-43) | [11](../05-delivery/tasks/11-support-ai.md), [12](../05-delivery/tasks/12-administration.md) |

### 5.2 Technician app (`purepool_technician_app`, track TA)

| Screen (route) | Backend | Task |
|---|---|---|
| Splash, Sign in, Forgot password (3) | `/auth/*` | [01](../05-delivery/tasks/01-authentication.md) |
| Profile, Edit profile, Password & security, Change password, Language, Notification settings (empty in design), FAQ, Terms, Privacy | `/auth/me*` | [02](../05-delivery/tasks/02-user.md) |
| Home tab | `/technician/home` | [05](../05-delivery/tasks/05-team.md) |
| Schedule tab, My works, Service details, Service visit (7 steps), Add chemical / part / equipment sheets, Submitted dialog | `/schedule/calendar`, `/routes/:id`, `/visits*`, `/catalog/field`, `/uploads` | [09](../05-delivery/tasks/09-field-operations.md), [03](../05-delivery/tasks/03-catalog.md), [06](../05-delivery/tasks/06-pools.md) |
| Pool data verification (not reachable in the design) | `/pools/:poolId/corrections` | [06](../05-delivery/tasks/06-pools.md), D-11 |
| Quick action sheet → Request quote | `/pools?search=`, `POST /quotes` | [07](../05-delivery/tasks/07-sales.md) |
| Quick action sheet → Report incident (Emergency) | `POST /incidents` | [10](../05-delivery/tasks/10-service-requests.md) |
| Chat tab, Chat details | `/conversations*`, Socket.IO | [11](../05-delivery/tasks/11-support-ai.md) |

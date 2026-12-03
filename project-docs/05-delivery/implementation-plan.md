# Implementation plan: frontend ↔ backend integration

Started 2026-11-23. Goal: both web apps (Back Office dashboard and customer website) run entirely on the real backend, with every screen wired to the endpoints in the [Postman contract](../04-architecture/adr/0002-postman-collection-is-the-contract.md), with no mock data and no fake actions. The backend itself is never edited ([ADR-0001](../04-architecture/adr/0001-backend-is-read-only.md)).

## How the work is split

One task per Postman folder, plus task 00 for the cross-cutting foundation ([ADR-0005](../04-architecture/adr/0005-one-task-per-postman-folder.md)). The tasks run in **dependency order, not Postman order**, because later tasks need data created by earlier ones (a customer must exist before a pool, a contract before an invoice, and so on).

```mermaid
flowchart LR
  T00[00 Foundation] --> T01[01 Authentication] --> T02[02 User]
  T01 --> T03[03 Catalog]
  T02 --> T04[04 Customers]
  T01 --> T05[05 Team]
  T04 --> T06[06 Pools]
  T03 --> T07[07 Sales]
  T04 --> T07
  T06 --> T07
  T07 --> T08[08 Billing]
  T05 --> T09[09 Field Operations]
  T06 --> T09
  T08 --> T09
  T09 --> T10[10 Service Requests]
  T05 --> T11[11 Support & AI]
  T04 --> T11
  T10 --> T12[12 Administration]
  T11 --> T12
```

## Status board

| Task | Postman folder | Endpoints (in scope / total) | Status | Report |
|---|---|---|---|---|
| [00](tasks/00-foundation.md) | — (cross-cutting foundation) | — | Done 2026-11-23 (F00-07 → task 02) | [report](reports/00-foundation.md) |
| [01](tasks/01-authentication.md) | Authentication | 10 / 10 | Done 2026-11-23 (15/15 pass; the email-code and logout flows were verified by the owner by hand) | [report](reports/01-authentication.md) |
| [02](tasks/02-user.md) | User | 12 / 12 | Done 2026-11-23 with known gaps (15/17 pass by the owner's manual run; F02-00 and F02-02 move to tasks 04–08) | [report](reports/02-user.md) |
| [03](tasks/03-catalog.md) | Catalog | 9 / 10 | Done 2026-11-23 (12/12 pass by the owner's manual run) | [report](reports/03-catalog.md) |
| [04](tasks/04-customers.md) | Customers | 13 / 15 wired (Leads added 2026-11-24; 2 properties endpoints in [need-to-discussion.md](need-to-discussion.md)) | Testing (built 2026-11-23, awaiting owner's browser run) | — |
| [05](tasks/05-team.md) | Team | 12 / 14 | Testing (built 2026-11-23, awaiting owner's browser run) | — |
| [06](tasks/06-pools.md) | Pools | 11 / 12 wired (1 parked: D-01 extra pool; `POST /documents` wired 2026-11-29) | Testing (built 2026-11-23, awaiting owner's browser run) | — |
| [07](tasks/07-sales.md) | Sales | 18 / 19 wired (`/repair-balance` wired 2026-11-29; `/send` closed, Q-25) | Testing (built 2026-11-23, awaiting owner's browser run) | — |
| [08](tasks/08-billing.md) | Billing | 16 / 16 wired (`/complimentary-entitlement` 2026-11-29, card payment 2026-12-01; test payment left, B-01) | Testing (built 2026-11-24, awaiting owner's browser run) | — |
| [09](tasks/09-field-operations.md) | Field Operations | 18 / 18 wired (4 technician-app out of scope) | Testing (built 2026-11-24, awaiting owner's browser run) | — |
| [10](tasks/10-service-requests.md) | Service Requests | 11 / 12 | Testing (built 2026-11-24, awaiting owner's browser run) | — |
| [11](tasks/11-support-ai.md) | Support & AI | 8 / 8 | Testing (built 2026-11-24, awaiting owner's browser run) | — |
| [12](tasks/12-administration.md) | Administration | 6 / 6 | Testing (built 2026-11-24, awaiting owner's browser run) | — |

Status values: `Not started` → `Planning` → `In progress` → `Testing` → `Done` (report written), or `Blocked` (linked to an entry in [blockers.md](blockers.md)). The 11 `TECH` endpoints in [endpoints.md](endpoints.md) are never wired in the web apps ([ADR-0004](../04-architecture/adr/0004-technician-app-out-of-scope.md)); since 2026-11-30 they are wired in the technician app (below).

## Mobile apps (added 2026-11-30)

The customer app (**CA**, `purepool_main_app/`) and the technician app (**TA**, `purepool_technician_app/`) join the integration ([ADR-0007](../04-architecture/adr/0007-mobile-apps-join-the-integration.md)). Both are 1:1 ports of the client's Flutter designs with dummy data, and the design stays locked. Each task file has a **"Mobile apps"** section with one track per app (screens, endpoint checklist, tasks, device test cases). The web status above is not affected by the app tracks. The **App** column of [endpoints.md](endpoints.md) says which app uses each endpoint (`?` = backend supports it but the app has no screen for it yet).

### App status board

| Task | CA — customer app | TA — technician app |
|---|---|---|
| [00](tasks/00-foundation.md) App foundation (API layer, env, uploads, states, session restore, role gate) | Built 2026-11-30 (device test with task 01) | Built 2026-11-30 (device test with task 01) |
| [01](tasks/01-authentication.md) Authentication | Testing (9 endpoints, built 2026-11-30) | Testing (6, built 2026-11-30; first password: D-13) |
| [02](tasks/02-user.md) User (profile, language, password, delete request, onboarding wizard) | Testing (built 2026-11-30, incl. notifications list + settings) | Testing (built 2026-11-30, incl. notifications list + settings) |
| [03](tasks/03-catalog.md) Catalog | Testing (My plans lists `/plans`; current plan with task 07) | Testing (`/catalog/field` + Add Part / Equipment sheets; rest in task 09) |
| [04](tasks/04-customers.md) Customers | Waits for D-01 (add / edit pool screens); nothing else here | — |
| [05](tasks/05-team.md) Team | — | Testing (Home built 2026-11-30; location heartbeat waits for Q-39) |
| [06](tasks/06-pools.md) Pools | Testing (5, built 2026-11-30) | Testing (4 of 5 rows + visit context + pool picker, built 2026-11-30; equipment writes need an IN_PROGRESS visit) |
| [07](tasks/07-sales.md) Sales | Testing (8 of 10 rows: contracts, quotes, plan line; PDF waits for Q-38) | Testing (1: `POST /quotes`, built 2026-11-30) |
| [08](tasks/08-billing.md) Billing | Testing (3 of 4: list, details, card payment (needs the publishable key); PDF Q-38) | — |
| [09](tasks/09-field-operations.md) Field Operations | Testing (2 of 2: History and Recent activity) | Testing (8 of 8: schedule, visit flow, report, installation) |
| [10](tasks/10-service-requests.md) Service Requests | Testing (4 of 4 incl. new Request detail and Cancel) | Testing (1 of 1: `POST /incidents`) |
| [11](tasks/11-support-ai.md) Support & AI | Testing (new support chat, polling instead of socket Q-40) | Testing (4 of 4, polling instead of socket Q-40) |
| [12](tasks/12-administration.md) Administration | — (nothing to build) | — (nothing to build) |

`—` = the folder has nothing for that app. **Owner decision 2026-11-30:** every customer or technician feature the backend supports gets an app screen; missing or empty Flutter screens are built in the app's exact existing design (ADR-0007 amendment, [need-to-discussion.md](need-to-discussion.md) D-09 to D-12 answers).

### App order

```mermaid
flowchart LR
  subgraph CA[Customer app]
    C00[00 foundation] --> C01[01 auth] --> C02[02 profile + onboarding wizard] --> C06[06 pools + documents]
    C06 --> C08[08 payments] & C09[09 history] & C10[10 requests] & C07[07 plan line]
  end
  subgraph TA[Technician app]
    T00[00 foundation] --> T01[01 auth] --> T02[02 profile] --> T05[05 home] --> T03[03 field catalog] --> T09[09 schedule + visit flow]
    T09 --> T06[06 equipment + corrections] --> T07[07 request quote] --> T10[10 incident]
    T02 --> T11[11 chat]
  end
```

**Owner decision 2026-11-30:** every task is done for both apps together (CA and TA tracks in the same step, one combined device checklist), and only the React Native apps are changed; the Flutter projects (`purepool_flutter/`, `purepool_technician_flutter/`) are the design reference and are never edited. Test data comes from the web apps (an approved customer, a technician, visits booked in the admin Schedule). Running TA 09 first gives the web tasks 06–10 real reports, incidents, repair quotes and pool corrections instead of Postman ones.

### Workflow for one app track

Same five steps as below, with these differences:

- **Build** in `purepool_main_app/src` or `purepool_technician_app/src`: RTK Query endpoints in `src/api/*Api.ts` with `baseApi.injectEndpoints` (task 00 fixes the base layer), types from the Postman examples. Screens keep their design; only loading, empty and error states are added, from existing components. Delete each screen's mock data in the same task.
- **Check:** `npx tsc --noEmit` and `npx expo lint` inside the app folder.
- **Device test (owner, by hand):** Expo Go on a phone on the same Wi-Fi as the PC running the backend (or an Android emulator); see [test-plan.md](test-plan.md#mobile-apps). Claude hands over a checklist; a case is Pass only when the owner says so.
- **Report:** `reports/NN-<folder>-ca.md` or `reports/NN-<folder>-ta.md`, from the same template; update the app status board and [changelog.md](changelog.md).
- **New native packages** (Stripe, location, socket client, file download/share, barcode) are added only after the owner answers the matching question in [qa.md](../01-discovery/qa.md) (Q-37 to Q-40).

## Workflow for one task

1. **Plan.** Open `tasks/NN-*.md`. Confirm the endpoint checklist, settle any `?` consumers and the "no matching endpoint" notes (with the owner if a UI action would be removed), read each request's body and example response in Postman or [api-spec.yaml](../04-architecture/api-spec.yaml), and refine the task list. Set status `Planning`, then `In progress`, here and in the task file.
2. **Build.** Admin: `src/redux/features/<feature>/<feature>Api.ts` (`injectEndpoints`, cache tags, `tryCatchWrapper` for mutations). Website: `src/service/<Feature>Service/*ServiceApi.ts` (swap the mock for the live block and keep the exported types). Write types from the example responses and [data-model.md](../04-architecture/data-model.md). Follow [the design system](../03-design/design-system.md) and the screens map in [screens.md](../03-design/screens.md). Tick **Wired** per endpoint.
3. **Check.** Admin `npm run build` (the type-check gate). Website `npm run lint` and `npm run build`.
4. **Browser test (owner, by hand).** Claude hands over a short checklist built from the task's flow and per-endpoint cases ([test-plan.md](test-plan.md)); the owner runs it and reports Pass or Fail per case. Tick **Tested** only for cases the owner confirmed.
5. **Report.** Copy [reports/_TEMPLATE.md](reports/_TEMPLATE.md) to `reports/NN-<folder>.md` and fill it in. Log backend problems in [blockers.md](blockers.md) and new questions in [../01-discovery/qa.md](../01-discovery/qa.md). Update the status board here and add a line to [changelog.md](changelog.md).

## Definition of done (per task)

- [ ] Every in-scope endpoint is **Wired** and **Tested**, or Blocked with a blocker link.
- [ ] No dummy/mock data is left for the task's screens, and no UI action fakes a missing endpoint ([ADR-0006](../04-architecture/adr/0006-real-data-no-fake-actions.md)). No fallback either: on a server error or empty answer the screen shows a loading, empty or error state, never sample values. The mock module and constants are deleted.
- [ ] Builds and lint pass.
- [ ] Report written, status board and changelog updated.

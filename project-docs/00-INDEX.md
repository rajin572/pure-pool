# Pure Pool — project docs (start here)

This is the single docs folder that every agent and teammate reads before working on Pure Pool. If something you need isn't here, it goes into the right folder below; don't create ad-hoc doc folders elsewhere. Started 2026-11-23.

**Project in one line:** a pool-maintenance company's platform. A backend (owned by another team) serves our two web apps: the **Back Office dashboard** for office staff and the **customer website**. Two Expo / React Native apps, ported 1:1 from the client's Flutter designs, also use it: the **customer app** (`purepool_main_app/`) and the **technician app** (`purepool_technician_app/`). **Current work: integrating both web apps with the real backend**, one Postman folder at a time; since 2026-11-30 the two mobile apps follow the same tasks as tracks CA and TA ([ADR-0007](04-architecture/adr/0007-mobile-apps-join-the-integration.md)).

## Hard rules

1. **Never edit `backend_purepool/`.** Read and run it only. Backend problems go to [05-delivery/blockers.md](05-delivery/blockers.md). → [ADR-0001](04-architecture/adr/0001-backend-is-read-only.md)
2. **The root `Pure Pool API.postman_collection.json` is the contract.** Its generated views are never hand-edited; regenerate them with `python project-docs/scripts/gen_contract.py`. → [ADR-0002](04-architecture/adr/0002-postman-collection-is-the-contract.md)
3. **Bearer auth, no credentialed requests.** → [ADR-0003](04-architecture/adr/0003-bearer-auth-without-cookies.md)
4. **Technician-app (`TECH`) endpoints are not wired in the web apps**; they are wired in the technician app. → [ADR-0004](04-architecture/adr/0004-technician-app-out-of-scope.md), [ADR-0007](04-architecture/adr/0007-mobile-apps-join-the-integration.md)
8. **The mobile apps' design is locked** to the Flutter screens; integration adds only loading, empty and error states, and new native packages need the owner's yes. → [ADR-0007](04-architecture/adr/0007-mobile-apps-join-the-integration.md)
5. **One task per Postman folder.** A task is done only when its browser tests pass and its report is written. → [ADR-0005](04-architecture/adr/0005-one-task-per-postman-folder.md)
6. **Real data only, no fake actions.** → [ADR-0006](04-architecture/adr/0006-real-data-no-fake-actions.md)
7. **Never guess.** Unknowns go to [01-discovery/qa.md](01-discovery/qa.md). Never copy `.env` values, passwords or tokens into these docs.

## Folders

| Folder | Purpose | Files |
|---|---|---|
| **01-discovery/** | Raw input: what the client said and decided, open questions, vocabulary | [notes.md](01-discovery/notes.md) (client decisions, dated) · [raw/](01-discovery/raw/) (drop client and backend notes, screenshots and chats here, then summarize them in notes.md) · [qa.md](01-discovery/qa.md) (open questions with IDs Q-NN) · [glossary.md](01-discovery/glossary.md) |
| **02-product/** | What is being built and for whom | [prd.md](02-product/prd.md) · [journeys.md](02-product/journeys.md) (end-to-end flows) · [roles.md](02-product/roles.md) (roles, permissions, pending-customer limits) |
| **03-design/** | How it looks and which screens exist | [design-system.md](03-design/design-system.md) (tokens and components, per app) · [screens.md](03-design/screens.md) (screen → route → task → data state) · [client-documents/](03-design/client-documents/) (the client's example quote and invoice PDFs: the model for our PDFs) |
| **04-architecture/** | The contracts all three apps share | [system-architecture.md](04-architecture/system-architecture.md) · [data-model.md](04-architecture/data-model.md) · [api-spec.yaml](04-architecture/api-spec.yaml) (generated) · [adr/](04-architecture/adr/README.md) |
| **05-delivery/** | Tasks, status, blockers, tests | [implementation-plan.md](05-delivery/implementation-plan.md) (**status board**, workflow, **app status board**) · [tasks/](05-delivery/tasks/) (00–12, each with a "Mobile apps" section) · [reports/](05-delivery/reports/_TEMPLATE.md) · [blockers.md](05-delivery/blockers.md) · [need-to-discussion.md](05-delivery/need-to-discussion.md) (endpoints with no screen, for the backend and UI teams) · [remaining-work.md](05-delivery/remaining-work.md) (everything else still open: code gaps, untested tasks, blockers, open questions) · [test-plan.md](05-delivery/test-plan.md) · [changelog.md](05-delivery/changelog.md) · [endpoints.md](05-delivery/endpoints.md) (generated) |
| scripts/ | Generators | `gen_contract.py` writes `api-spec.yaml` and `endpoints.md` from the collection |

`05-delivery/reports/` isn't in the original template. It holds one report per finished task (done / remaining / problems / test results), as the owner asked.

## What to read for a given job

| You are about to… | Read |
|---|---|
| Start or continue an integration task | [implementation-plan.md](05-delivery/implementation-plan.md) → the task file → [test-plan.md](05-delivery/test-plan.md) → [blockers.md](05-delivery/blockers.md) |
| Work on a mobile app (CA / TA track) | [ADR-0007](04-architecture/adr/0007-mobile-apps-join-the-integration.md) → [implementation-plan.md › Mobile apps](05-delivery/implementation-plan.md#mobile-apps-added-2026-11-30) → the task file's "Mobile apps" section → [test-plan.md › Mobile apps](05-delivery/test-plan.md#mobile-apps) → the app's own `docs/CONVERSION.md` and `AGENTS.md` |
| Wire an endpoint / write types | [api-spec.yaml](04-architecture/api-spec.yaml) or Postman (examples) → [data-model.md](04-architecture/data-model.md) → [system-architecture.md](04-architecture/system-architecture.md) (auth, envelope) |
| Build or change a screen | [screens.md](03-design/screens.md) → [design-system.md](03-design/design-system.md) → [journeys.md](02-product/journeys.md) |
| Understand a business rule or term | [glossary.md](01-discovery/glossary.md) → [notes.md](01-discovery/notes.md) → [prd.md](02-product/prd.md) |
| Check who may do what | [roles.md](02-product/roles.md) |
| Hit something unclear | Add it to [qa.md](01-discovery/qa.md); if it blocks you, add it to [blockers.md](05-delivery/blockers.md); if an endpoint has no screen and needs a backend or UI decision, add it to [need-to-discussion.md](05-delivery/need-to-discussion.md) |

## Freshness

- **Generated** (never edit): `04-architecture/api-spec.yaml`, `05-delivery/endpoints.md`.
- **Summaries of backend material** (`data-model`, `roles`, `notes`, `glossary`, `prd`, `journeys`, `system-architecture`) carry their sources and a snapshot date. The backend team owns the originals, so re-check the source if it changed.
- **Ours to maintain:** everything in `05-delivery/`, `qa.md`, the ADRs, and the two design docs (code is the source of truth for tokens).
- The workspace root is **not a git repo**, so these docs have no version history; [changelog.md](05-delivery/changelog.md) is the record.

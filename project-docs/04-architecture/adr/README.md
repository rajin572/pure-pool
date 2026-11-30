# Architecture decision records

One file per decision. Format: Status · Date · Context · Decision · Consequences. A decision still waiting on the owner stays in [../../01-discovery/qa.md](../../01-discovery/qa.md) until it is answered, and becomes an ADR after that. To change a decision, add a new ADR that supersedes the old one; don't edit the old one.

| # | Decision | Status |
|---|---|---|
| [0001](0001-backend-is-read-only.md) | The backend is read-only for the frontend team | Accepted 2026-11-23 |
| [0002](0002-postman-collection-is-the-contract.md) | The root Postman collection is the integration contract | Accepted 2026-11-23 |
| [0003](0003-bearer-auth-without-cookies.md) | Bearer-token auth, no credentialed requests | Accepted 2026-11-23 |
| [0004](0004-technician-app-out-of-scope.md) | Technician-app endpoints are not wired | Superseded for the technician app by 0007 (2026-11-30); still holds for the web apps |
| [0005](0005-one-task-per-postman-folder.md) | One delivery task per Postman folder, gated by browser tests and a report | Accepted 2026-11-23 |
| [0006](0006-real-data-no-fake-actions.md) | Real data only; no mock fallbacks or fake actions | Accepted 2026-11-23 |
| [0007](0007-mobile-apps-join-the-integration.md) | The customer app and technician app join the integration (tracks CA / TA in every task) | Accepted 2026-11-30 |

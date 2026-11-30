# ADR-0001: The backend is read-only for the frontend team

- **Status:** Accepted
- **Date:** 2026-11-23 (decided by the project owner)

**Context.** `backend_purepool/` is built and maintained by another team and has its own git repo, tests and docs. We integrate the two web frontends with it.

**Decision.** Nothing under `backend_purepool/` is edited by us: no source, routes, models, tests, scripts, Postman files or docs. Reading it and running it (`npm run dev`) are fine. Its `.env` is changed only with the owner's explicit approval.

**Consequences.**
- Backend bugs, gaps and contract mismatches are logged in [../../05-delivery/blockers.md](../../05-delivery/blockers.md) with a reproducible request/response. The frontend works around them or marks the item blocked.
- Frontend code must adapt to the backend as it is (auth header, envelope, paths); see [0003](0003-bearer-auth-without-cookies.md).
- Docs in `project-docs/` that summarize backend material name their sources and snapshot date, because the backend can change under us.

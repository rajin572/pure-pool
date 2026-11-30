# ADR-0004: Technician-app endpoints are not wired

- **Status:** Superseded for the technician app by [ADR-0007](0007-mobile-apps-join-the-integration.md) (2026-11-30). Still holds for the two web apps.
- **Date:** 2026-11-23

**Context.** The backend also serves a technician mobile app that is not in this workspace. Some endpoints exist only for it (technician home, location heartbeat, field catalog, report drafts and submission, complete installation, technician route, incident and quote requests, equipment replace, pool corrections).

**Decision.** Endpoints tagged `TECH` in [../../05-delivery/endpoints.md](../../05-delivery/endpoints.md) (11 on 2026-11-23) are not wired into either web app. The tags come from the backend's screen guide and were cross-checked against each route's `authorize(...)` guard. Where office roles may also call an endpoint and an admin screen could use it, it is tagged `ADMIN?` instead and decided inside its task.

**Consequences.**
- Data those endpoints create (visit reports, incidents, repair quote requests, pool corrections) still shows in our screens. Testers create it through the Postman requests named in each task file.
- If the owner later wants an admin-side version of a TECH action, re-tag the endpoint and re-run the generator.

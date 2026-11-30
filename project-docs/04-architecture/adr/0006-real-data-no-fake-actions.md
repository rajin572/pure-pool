# ADR-0006: Real data only; no mock fallbacks or fake actions

- **Status:** Accepted
- **Date:** 2026-11-23

**Context.** The admin app's old convention (AGENTS.md §2.8, "design-only") was to write the real call, comment it out and fall back to a static array. Website services return hard-coded mocks, with the live call left in a comment. Some UI actions (deletes, exports, edits) have no backend endpoint at all.

**Decision.**
- While integrating, every wired screen uses live data. The §2.8 fallback is suspended. In the website, the mock return is replaced by its "When backend API is live" block and the exported types are kept. Dummy data (`data.ts`, `DUMMY_*`, `MOCK_*`) is deleted once its screen is wired.
- A UI action with no endpoint is never left looking functional. It is mapped to the nearest real endpoint, removed from the UI (after the owner confirms), or logged as a backend gap in the blockers file. Each task lists these actions under "Notes / decisions".

- **Amendment, 2026-11-23 (owner): no fallback data once a screen is integrated.** After a screen is wired, it never shows dummy, sample, cached-sample or "placeholder" values, not even when the server is down, slow, returns an error or returns nothing. In those cases the user (or admin) sees only an honest state: a loading state, an empty state ("No invoices yet"), or an error message built from the backend `error.message` with a retry. Concretely:
  - No `catch { return MOCK_… }`, no `data ?? SAMPLE_…`, no default user/pool/amount in props, no hard-coded names, dates, prices or ids in a wired screen.
  - Form fields start empty (placeholders only) and never pre-fill with invented values.
  - A failed request is shown as a failure, never as an empty or successful-looking screen.
  - Delete the mock module, the mock constants and the commented-out "live call" block as part of the task. A task is not Done while any remain for its screens.

**Consequences.** Some screens lose actions the static designs had (e.g. delete customer). Those removals are recorded in the task report and confirmed with the owner.

# ADR-0005: One delivery task per Postman folder, gated by browser tests and a report

- **Status:** Accepted
- **Date:** 2026-11-23 (decided by the project owner)

**Context.** The integration covers 159 endpoints across two apps. The owner wants it done in traceable steps: each Postman folder planned separately, properly tested in a browser, and documented: what was done, what is left, what problems came up, and the test cases.

**Decision.**
- Each Postman folder is one task in [../../05-delivery/tasks/](../../05-delivery/tasks/), numbered in dependency order. Task 00 (foundation) comes first because it covers cross-cutting work.
- A task is **Done** only when its browser test cases pass against the local backend (dev-browser skill, with network calls checked) **and** its report `05-delivery/reports/NN-*.md` is written from the template.
- The status board in [../../05-delivery/implementation-plan.md](../../05-delivery/implementation-plan.md) is updated in the same step.
- **Amendment, 2026-11-23 (owner):** from task 02 on, the **owner runs the browser tests by hand** (Claude's browser runs cost too many tokens). Claude runs only the static gates and hands over a manual checklist; the report records each case as "owner, manual" and a case is Pass only when the owner says so. Task 00 and 01 were tested with puppeteer scripts plus the owner's manual runs; those scripts stay in `scripts/browser-tests/`.

**Consequences.** Later tasks reuse data created by earlier ones, so the order matters. A task that can't finish is marked Blocked with a link to the blocker; it is not left half-done.

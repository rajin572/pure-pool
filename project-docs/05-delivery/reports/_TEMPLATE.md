# Phase NN — <Postman folder> · Report

| Field | Value |
|---|---|
| Plan | [tasks/NN-<folder>.md](../tasks/NN-<folder>.md) |
| Status | Done / Done with known gaps / Blocked |
| Dates | started YYYY-MM-DD · finished YYYY-MM-DD |
| Tested against | backend `http://localhost:5000` (commit/branch of `backend_purepool`: …) |
| Frontend commits | admin: … · website: … |
| Test accounts used | roles + emails only (never passwords) |
| Test data created | records left in the shared Atlas DB (ids/names), so they can be cleaned up |

## 1. Summary

Two or three sentences: what works end to end now, and what doesn't.

## 2. Done

| Endpoint / feature | App | Files changed | Notes |
|---|---|---|---|
| `METHOD /path` — Postman request | Admin / Website | `src/...` | |

## 3. Remaining

| Item | Why not done | Next step / owner |
|---|---|---|
| | out of scope / blocked by blockers.md #… / needs decision | |

## 4. Problems found and how they were handled

| # | Problem | Where | Cause | Handling (frontend fix / workaround / logged in ../blockers.md #…) | Status |
|---|---|---|---|---|---|
| 1 | | | | | Fixed / Workaround / Open |

## 5. Test results (browser)

Run with the dev-browser skill against the local backend. Evidence: screenshot path, or a short network note (method, path, status).

| ID | Scenario | Result | Evidence / notes |
|---|---|---|---|
| F NN-01 | | Pass / Fail / Blocked | |
| E NN-01 | | Pass / Fail / Blocked | |

**Totals:** X pass · Y fail · Z blocked (of N).

## 6. Contract deviations

Places where the backend's real response differs from the Postman example (field names, types, status codes). Each one is also logged in [../blockers.md](../blockers.md) if it needs the backend team.

## 7. Notes for the next phase

Dependencies, data created that the next phase can reuse, decisions made.

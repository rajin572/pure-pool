# Blockers and backend issues

We never fix backend problems ourselves ([ADR-0001](../04-architecture/adr/0001-backend-is-read-only.md)). Anything that stops a task, or that is wrong or missing on the backend side, is logged here: blockers in section 1, reproducible backend defects for the backend team in section 2. Open questions live in [../01-discovery/qa.md](../01-discovery/qa.md) and are linked by ID, not repeated.

## 1. Active blockers

| ID | Blocks | What | Waiting on | Workaround | Status |
|---|---|---|---|---|---|
| B-01 | Task 08: testing card payments | Card payment is built (2026-12-01), the webhook secret is set, and the test publishable key (same Stripe account as the backend) is in the website `.env.local` and the customer app `.env`. The owner has already opened the public tunnel to the local backend and connected Stripe (2026-12-01). Left: the owner's test payment. Paying the installation invoice is what activates the contract and books the installation job. | Q-03 | Admin "Mark as paid" (`POST /invoices/:id/manual-payment`) drives the same activation | Closed 2026-12-06: the owner reported Flow 8 fully working, including 8.7 (card payments on Web and CA) |
| B-02 | Task 05: staff accept-invite | The invite email carries a raw token, not a link, and no page exists to use it. | Q-08 | Accept through Postman `Accept Staff Invitation` for testing | Closed 2026-12-01: not needed, only admins use the dashboard (Q-08, Q-09) |
| B-03 | All testing | The local backend's worker acts on the shared Atlas DB (auto-assignment, expiry and overdue emails). | Q-01 | Prefix test data, use inboxes we control, keep sessions short | Closed 2026-12-01: development data only (Q-01) |
| B-04 | UI fidelity checks | There is no Figma link to compare screens against. | Q-05 | Use the existing static UI as the reference | Closed 2026-12-01: Figma link received (Q-05) |

## 2. Backend issue log (for the backend team)

Add a row whenever live behaviour differs from the Postman contract or is clearly a bug. Include enough to reproduce it.

| ID | Found in task | Endpoint | Problem (expected vs actual) | Reproduce (request + response, no secrets) | Frontend workaround | Severity | Status |
|---|---|---|---|---|---|---|---|
| — | | | | | | blocker / major / minor | Open / Sent / Fixed by backend |
| BI-01 | Owner flow test 3 (2026-12-05) | `POST /signups/:id/review` (approve) | Expected: approve sets the sign-up and user to APPROVED, the pools to APPROVED and creates one INSTALLATION quote per pool. Actual (once, customer "wepowo2011"): sign-up and user APPROVED, pool still `PENDING_VERIFICATION / PENDING_REVIEW`, no quote, no audit row. The steps in `reviewSignup` (`customers.service.js`) are separate writes with no transaction, so a request that dies midway (a network drop to Atlas happened that morning) leaves a half-approved customer, and the sign-up can no longer be approved again (409 "Already reviewed"). | Read-only DB check: signup `reviewedAt` 08:03:58Z, pool `updatedAt` 05:43Z (earlier), no `SIGNUP_REVIEW` audit for that sign-up. | Owner deleted the account and signed up again; the second approve worked. Proposed fix (needs owner approval): run the review in one transaction. | minor | Open |

## 3. Known backend limitations (from the backend's own docs, 2026-11-23)

These are not our blockers, but they bound what the UI can promise. Source: `backend_purepool/docs/VALIDATION_AND_GAPS.md` ("Remaining work / decisions", 18 Nov).

- **Rotate credentials.** A previous `.env.example` contained the MongoDB password, Stripe test key, OpenAI key and Gmail app password. They were removed but should be rotated. Flag this to the owner/backend team; it is not ours to do.
- **No push notifications** to mobile devices (in-app, Socket.IO and email only).
- **E-signature** is consent metadata (name, title, time, IP), not a qualified e-signature provider.
- **PDFs** are a plain A4 layout with no branded template.
- **Route optimisation** is nearest-neighbour, and distances need `Property.location` lat/lng sent from an address picker (see Q-19).
- The website pages `/contact`, `/contracts-renewals`, `/equipment-manuals-warranties` are not built, though their APIs exist. That is frontend work, tracked as Q-13.
- Older "history" items in that file (durable outbox, malware scanning, refunds/partial payments, broader concurrency tests) may still be open.

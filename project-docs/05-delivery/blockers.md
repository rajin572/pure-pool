# Blockers and backend issues

We never fix backend problems ourselves ([ADR-0001](../04-architecture/adr/0001-backend-is-read-only.md)). Anything that stops a task, or that is wrong or missing on the backend side, is logged here: blockers in section 1, reproducible backend defects for the backend team in section 2. Open questions live in [../01-discovery/qa.md](../01-discovery/qa.md) and are linked by ID, not repeated.

## 1. Active blockers

| ID | Blocks | What | Waiting on | Workaround | Status |
|---|---|---|---|---|---|
| B-01 | Task 08: card payments | `STRIPE_WEBHOOK_SECRET` is empty, and there is no Stripe publishable key for the website, so a card payment is never confirmed. Paying the installation invoice is what activates the contract and books the installation job. | Q-03 | Admin "Mark as paid" (`POST /invoices/:id/manual-payment`) drives the same activation | Open |
| B-02 | Task 05: staff accept-invite | The invite email carries a raw token, not a link, and no page exists to use it. | Q-08 | Accept through Postman `Accept Staff Invitation` for testing | Open |
| B-03 | All testing | The local backend's worker acts on the shared Atlas DB (auto-assignment, expiry and overdue emails). | Q-01 | Prefix test data, use inboxes we control, keep sessions short | Open |
| B-04 | UI fidelity checks | There is no Figma link to compare screens against. | Q-05 | Use the existing static UI as the reference | Open |

## 2. Backend issue log (for the backend team)

Add a row whenever live behaviour differs from the Postman contract or is clearly a bug. Include enough to reproduce it.

| ID | Found in task | Endpoint | Problem (expected vs actual) | Reproduce (request + response, no secrets) | Frontend workaround | Severity | Status |
|---|---|---|---|---|---|---|---|
| — | | | | | | blocker / major / minor | Open / Sent / Fixed by backend |

## 3. Known backend limitations (from the backend's own docs, 2026-11-23)

These are not our blockers, but they bound what the UI can promise. Source: `backend_purepool/docs/VALIDATION_AND_GAPS.md` ("Remaining work / decisions", 18 Nov).

- **Rotate credentials.** A previous `.env.example` contained the MongoDB password, Stripe test key, OpenAI key and Gmail app password. They were removed but should be rotated. Flag this to the owner/backend team; it is not ours to do.
- **No push notifications** to mobile devices (in-app, Socket.IO and email only).
- **E-signature** is consent metadata (name, title, time, IP), not a qualified e-signature provider.
- **PDFs** are a plain A4 layout with no branded template.
- **Route optimisation** is nearest-neighbour, and distances need `Property.location` lat/lng sent from an address picker (see Q-19).
- The website pages `/contact`, `/contracts-renewals`, `/equipment-manuals-warranties` are not built, though their APIs exist. That is frontend work, tracked as Q-13.
- Older "history" items in that file (durable outbox, malware scanning, refunds/partial payments, broader concurrency tests) may still be open.

# Figma vs the project: mismatches and issues

Companion to [figma-flow-analysis.md](figma-flow-analysis.md). Analysed 2026-12-01.

- **"Project" means:** the backend as implemented (`backend_purepool/docs/BUSINESS_RULES.md`, `CLIENT_DECISIONS_AND_CHANGELOG.md`, models and services), the journeys in [journeys.md](../02-product/journeys.md), the client decisions of 19 Nov 2026, and the code of the four apps.
- **"Figma" means:** the four design pages, read from the frame text. Pixel details were not checked.
- **Status column:** `Tracked` = already in `01-discovery/qa.md` (Q-xx) or `05-delivery/need-to-discussion.md` (D-xx). `NEW` = not recorded anywhere yet. `Code bug` = the built code is wrong against a client decision.
- Backend rule used as the tiebreaker: `BUSINESS_RULES.md` says the client's final decisions come first and "demo names and prices in the designs are sample data".

## A. Business-process mismatches (the design assumes a different process)

### A1. The installation-first lifecycle does not exist in Figma — NEW (partly tracked as D-09, Q-13)
- **Figma:** Sign Up → pool steps → "All set, your account is being reviewed" → (office approves) → Log In → Home with water condition, scheduled maintenance and balance. Admin Sign-ups says "Account approved, … can now log in". No installation, no contract, no signature, no first payment anywhere in the customer or technician designs. Customer-side Quotes only show repair quotes; Contracts is an empty frame.
- **Project:** every customer follows the installation process (decision #6). Approval creates an **INSTALLATION quote** in "Quotes to price" → office prices it (plan, start date, preferred time) and sends → customer accepts → contract created with a locked price → **customer signs** → one invoice (installation + year 1) → payment activates the contract and fixes the 12-month term → installation job booked → technician completes installation (`complete-installation`) → pool ACTIVE → weekly/fortnightly visits are generated. Maintenance does not start until then.
- **Effect:** a newly approved customer lands on a Home screen designed for an active customer (visits, readings, balance). Real state: no visits, no readings, an installation quote waiting. Without Quotes and Contracts screens in the app, accepting and signing is website-only.
- **Needs:** designed (or owner-approved) states for "approved, quote waiting", "contract to sign", "pay installation invoice", "installation scheduled", and the app Quotes/Contracts screens (D-09 decided: build them in the app's existing style).

### A2. Repair payment: Figma/website copy says "invoice after the job"; the rule is 50 % deposit + signature — Code bug (NEW)
- **Figma (website quote detail, step 3):** "Work completed — We invoice only after the job is done." Accepted state: "work is scheduled for…", "Download receipt".
- **Project (client decision #5):** every repair is **accept → customer signature (mandatory) → 50 % deposit invoice → customer/office pays → repair job booked → report approved → 50 % balance invoice automatically**.
- **In code:** the website component `pure_pool_backoffice_website/src/components/quotes/details/QuoteNextStepsCard.tsx` still prints "We invoice only after the job is done." The app and website do call `repair-sign`, so the flow works, but the copy promises the customer something the system will not do.
- **Needs:** change the three-step copy to the real sequence (accept and sign → pay 50 % deposit → work → pay 50 % balance) and decide with the client whether the designer must update the Figma.

### A3. Billing cadence and plan names — Tracked partly (Q-14, Q-32), NEW for the app plan name
- **Figma customer side:** "Monthly Pool Maintenance (4 visits) €70.25 + VAT = €85.00", "Monthly service €245" in Invoices, "May 2026 Maintenance Package", Pay Now €85.00. Customer app Profile says **"Premium plan"** and Pool Details "Premium Maintenance Plan 2026".
- **Figma admin and website pricing:** annual plans **Essential €880 / Pro €2,640 / Elite €4,400**, invoice types "Yearly plan / Repair / Extra work", customer billing "First year — until 12/03/2027".
- **Project:** contracts are `ONE_TIME` (year 1 inside the installation invoice) or `ANNUAL` (renewal). There are no monthly maintenance invoices, and no plan called "Premium".
- **Effect:** the customer designs show a billing model the backend never produces. Sample data, but it is the part customers see most.

### A4. What "approved" means, and the states around it — Tracked partly (Q-52), NEW for the error states
- **Figma:** after sign-up the customer is told to wait and later "can log in".
- **Project:** the customer can already log in while `PENDING_REVIEW`, but only onboarding routes work; everything else returns `403 ACCOUNT_PENDING_REVIEW`. A **turned-down** account becomes `REJECTED` and its tokens stop working (401). **Suspended** (the admin "Show blocked only") is blocked too. Approval needs a verified email (409 otherwise).
- **Figma has no screen for:** pending-review lock inside the app, rejected (with the reason the office typed), suspended/blocked, or "email not verified". The Flutter "Got It" button returns to sign-in although the customer is already signed in (Q-52).

### A5. Customer emergencies — NEW
- **Figma:** admin Emergency is "Issues your technicians have reported" (Reported by Carlos Martínez…). The customer's "Emergency maintenance" is just one of five request categories.
- **Project:** a customer request of kind EMERGENCY, or urgency URGENT/EMERGENCY, **also opens an incident (EM-…)**, alerts the office and lights the red banner. Customers cannot call `POST /incidents` directly. "Send technician" creates an EMERGENCY job.
- **Effect:** the Emergency list will contain customer-originated incidents. Figma shows no "reported by customer" variant, no link between the incident and the SR request, and no customer-side wording about what happens next.

### A6. Extra visits and chemical charges are invisible to the customer — NEW (admin side tracked as D-04, Q-06, Q-22)
- **Project:** one **free extra visit per pool per contract year**, applied when the visit report is approved; later extra visits create a **pending charge** for the office to approve (approval issues an invoice at once). Chemicals above the allowance need a technician's reason and also create a pending charge.
- **Figma:** the customer service request form never says "included" or "may be charged". The technician Work Done screen has no reason field for extra chemicals (D-11.3). The admin has no Pending charges screen.
- **Effect:** a customer can receive an "Extra work" invoice with no warning at request time.

### A7. Contract signing and renewal — Tracked (D-09, Q-13), the admin half is NEW
- **Project:** customer signs (name, title, agree) both the first contract and each renewal. Renewal is **created by hand by the office** (V1), with a 30-day reminder; "Ending soon" defaults to 60 days.
- **Figma:** Customer Contracts is empty. Admin Contracts is read-only (signature status, key dates, Download PDF). There is **no "New contract / Create renewal" action** on the admin Contracts list or detail, although renewal is a manual office task. The code has `CreateContractModal` and `CreateRenewalModal` with no Figma counterpart.

### A8. Admin Quotes only covers repairs — NEW
- **Figma:** the page subtitle is "Repairs waiting to be priced and sent", and the pricing form is the repair form (part, labour, lines).
- **Project:** quotes have four kinds (INSTALLATION, REPAIR, EXTRA, OTHER). The installation quote arrives automatically on sign-up approval and is priced with a **plan, a start date and a preferred time**, not part lines. Accepting an EXTRA/OTHER quote issues an invoice.
- **Needs:** a design (or approved reuse) for pricing an installation quote and for the other kinds' tabs and labels.

### A9. Pool data changes and review — Tracked (client decision #4), design side NEW
- **Project:** pool type, shape, size, volume, water type, surface and address changes (from technicians or customers) **wait for office approval**; the office may attach a **price adjustment**, which becomes a quote invoiced on acceptance. Access, location and equipment notes and photos apply directly.
- **Figma:** website Pool Settings has one "Save changes" bar and "can't be edited? Contact support". There is no "pending approval" state, no distinction between direct and reviewed fields, and no price-adjustment quote. The technician's "Approve With Corrections" has no follow-up. The admin has no Pool corrections screen.

### A10. Staff and technician onboarding — Tracked (Q-08, Q-51, D-13)
- Staff invite: Figma "Add staff member" has Full name, Email, Phone and no **Role** field, while the backend requires a role (ADMIN may invite BACK_OFFICE or MANAGER; MANAGER only BACK_OFFICE). The invited person receives a 48-hour token and sets a password of at least 12 characters, but there is **no accept-invite screen** in Figma.
- Technician create: Figma has Name, Email, Phone, Speciality, Employee number, Area, Start date. The scheduler's hard checks use **shift start/end, working days, daily capacity and base location**, none of which the Figma form captures, so auto-assignment has no basis for new technicians unless defaults apply. First password: the owner decided on 1 Dec that the office sets it.

## B. Rules, values and vocabulary that disagree

| # | Topic | Figma | Project | Status |
|---|---|---|---|---|
| B1 | Password rule | Website "Create new password" checklist: at least 8 characters, uppercase, number, symbol | **12–72 characters** on register, reset, change and accept-invite | NEW (the apps already use 12; the design copy is outdated) |
| B2 | Code expiry | Website forgot-password: "expires in 10 minutes" | **15 minutes** (`CODE_TTL_MINUTES`) | NEW |
| B3 | Minimum photos | Admin flag: "Only 1 photo — usually 4 or more". Customer pool photos "up to 4". Technician Photo Evidence shows no minimum | Visit report flag `FEW_PHOTOS` when before **or** after photos are fewer than **2**; technician **quote needs at least 2 photos** (the app enforces it) | NEW |
| B4 | Chlorine unit and ranges | mg/L; ranges drawn as fixed bars (pH 6.6–8.0, etc.) | Default unit ppm; ranges are **editable settings** | Tracked (Q-45) |
| B5 | Incident status | Open / Being handled / Sorted | OPEN, ACKNOWLEDGED, ASSIGNED, IN_PROGRESS, RESOLVED | Tracked (Q-31 for severity) |
| B6 | Incident severity | Technician "Severity" (Caution / Critical) | Caution is stored as HIGH, Critical as CRITICAL, model also has LOW/MEDIUM | Tracked (Q-31) |
| B7 | Request status | Admin New / Assigned / In progress / Done; customer list Submitted / Scheduled / In progress / Completed | NEW, ASSIGNED, IN_PROGRESS, DONE, CANCELLED | Tracked (Q-59) |
| B8 | Urgency | Three different sets: customer form dropdown; admin Urgent/Normal/Low; technician quote "Urgency Level" | Request: LOW/NORMAL/HIGH/URGENT/EMERGENCY. Visit: NORMAL/URGENT/EMERGENCY. Quote: CAN_WAIT/DO_SOON/DOING_NOW | Tracked (Q-24) |
| B9 | Customer request categories | App: Equipment breakdown, Water quality issue, Cleaning request, Emergency maintenance, General technical assistance. **Website modal uses different wording and a different set:** "Special cleaning / pre-event", "Emergency leak or flood", "General inquiry / inspection" | Kinds: EQUIPMENT, WATER_QUALITY, CLEANING, EMERGENCY, INSPECTION, OTHER. "General technical assistance" is sent as INSPECTION | Tracked (Q-50); the app/website wording difference is NEW |
| B10 | Admin "New job" types | Maintenance, Chemical treatment, Equipment repair, Algae treatment, Inspection | Visit types: INSTALLATION, MAINTENANCE, REPAIR, EXTRA, EMERGENCY, INSPECTION. The admin code sends a `category` for the two treatment labels | NEW (confirm the mapping with the backend) |
| B11 | Invoice status | Paid / Waiting / Overdue | DRAFT, ISSUED, PAID, VOID. Overdue is derived. Figma has no Void and no Issue step for a draft | NEW |
| B12 | Visit status buttons | Technician only has "Start Service" | SCHEDULED → ASSIGNED → **EN_ROUTE** → IN_PROGRESS → SUBMITTED → COMPLETED; EN_ROUTE notifies the customer | Tracked (Q-41) |
| B13 | Delete account | Password & Security → Delete Account, designed as immediate | Backend only **records a deletion request**; the office handles it and the session stays valid | Tracked (Q-49, Q-17) |
| B14 | Language | App: English, Spanish, German, French, Dutch. Website adds Català | Language only stores `preferredLocale`; no translations exist | Tracked (Q-42); the Català difference is NEW |
| B15 | Pool equipment enums | Technician pool verification offers "Bromine" | Backend water types do not include bromine | Tracked (D-11.2, Q-47) |

## C. Missing screens, dead buttons and missing states

1. **Empty frames:** customer Contracts, My Plan, Notifications; technician Notifications; Notification settings (toggles). Tracked (D-09, D-11.5).
2. **Dead controls in the design:** Home "Quotes", the floating chat button, tapping a request in My Requests, "+ Add Pool". Tracked (D-09, D-01, Q-53). Backend cannot approve an extra pool of an approved customer today (D-01).
3. **Technician flow gaps:** pool picker for Request Quote and Emergency (the design asks for a free-text customer name; the backend needs a pool id), nothing opens Pool Data Verification, no reason field for extra chemicals, no **Complete installation** step, no "sent back" indicator for rejected reports. Tracked (D-11).
4. **Customer actions with no screen:** cancel a request, reopen a declined quote, quote and contract PDF, report PDF. Tracked (D-09, D-10, Q-44).
5. **Chat:** presence dots (no presence in the backend), no "new chat" for technicians, image-only messages (backend needs text), AI answers drawn as rich cards (backend returns text), "Talk to a human" handoff has no pending state. Tracked (D-12, Q-46, Q-55, Q-56).
6. **Admin screens built from the backend with no Figma:** Leads, Pool corrections, Pending charges, Administration (audit log, business policies), Void invoice, "Auto-assign all", free-extra-visit apply, add document to a customer, open a request for a customer. Tracked (Q-04, D-04 to D-08); the Figma side is simply missing.
7. **No loading, empty or error states anywhere** in the four pages. The project rule (ADR-0006) requires loading, empty and error states with the backend `error.message`, so all of them are being invented by the developers.
8. **Contradictions inside Figma itself** (see [figma-flow-analysis.md §7](figma-flow-analysis.md)): "Step 1 of 6" vs "Five short steps"; Home vs "Home|" frames; Billing vs Invoices lists; Quick actions "Quotes" vs "Contact Us"; placeholder data (unrelated warranties, lorem FAQ copy mentioning another product); prototype links that go to the wrong frame.

## D. Suggested order to resolve

1. **Fix now (code, no design needed):** A2 website copy; B1/B2 any remaining 8-character or 10-minute text; the "Premium plan" line in the customer app (A3).
2. **Decide with the client (one meeting):** A1 states and screens for installation, A5 customer emergencies, A6 warning about extra charges, A7 admin renewal action, A8 installation quote pricing form, B3 photo rule, B10 job type mapping.
3. **Ask the designer:** states for pending, rejected and blocked accounts (A4), the pool-correction pending state (A9), the accept-invite and role field (A10), technician shift/capacity/base-location fields (A10), loading/empty/error states (C7).
4. **Record in `qa.md`:** every row marked NEW above, so none of them is lost.

## E. Confidence and limits

- Backend facts (rules, enums, password length, code expiry, photo threshold, deletion request) were read from the backend docs, models and routes. The website copy bug (A2) and the technician photo minimum were read from the app code.
- The Figma side comes from the text inside every frame, not from visual inspection of each one, so a small label can differ in the pixels.
- I did not run any app or call any endpoint.

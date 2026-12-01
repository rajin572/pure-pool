# Figma flow analysis (all four design pages)

Source: Figma file "Pure Pool", pages **App Design – Client**, **App Design – Technician**, **Web Design – Client**, **Back Office Dashboard**. Analysed 2026-12-01.

## How this was derived (read this first)

- The Figma prototype is **not** a reliable flow source. Back Office has **zero** prototype links. The client app has ~40 links, several wrong or empty (e.g. Home "Pay Now" → OTP 1, Contact Us "Call/Chat/Send" → OTP 1) and many with no destination. The technician app has ~42, mostly profile menu links with no destination. The website has ~63, mostly hover states and pool-selector links.
- The flow below is therefore **inferred** from frame names, frame order on the canvas, the text inside every frame (buttons, statuses, tabs, modals) and the section markers. Frames are screens/states, not links.
- Everything marked **OPEN** is something the design does not show or contradicts. Per `00-INDEX.md` rule 7 these are questions for the client, not guesses; copy the ones you agree with into `01-discovery/qa.md`.
- Not verified: pixel fidelity, and Figma frames that were only identified by text (Back Office frames are all named "Pure Pool Backoffice").

## 1. Actors and surfaces

| Actor | Surface | Figma page |
|---|---|---|
| Customer (pool owner / business) | Mobile app, website portal | App Design – Client, Web Design – Client |
| Technician | Mobile app | App Design – Technician |
| Office staff (Back Office, Manager) | Web dashboard | Back Office Dashboard |
| App assistant (chatbot) | Website widget (and "app assistant" in Messages) | Web Design – Client |

The office sits in the middle of every flow: nothing a technician or customer submits reaches the other side without the office approving, assigning or pricing it. A line on the About Us page states it: "Every visit reviewed by our office before you see it."

## 2. End-to-end lifecycle (the spine)

```
Customer signs up ─► registers pool ─► "Account being reviewed"
        │
Office approves (Sign-ups; can correct/fill pool fields) ─► customer can log in
        │
Office sets up the visit schedule (Customers ▸ Set up schedule)  ─► visits appear in Schedule
        │
Technician does the visit (7-step wizard) ─► "Service submitted for review"
        │
Office checks it (Visit reports: To check ▸ Approved | Sent back) ─► customer sees it in History
        │
Money: invoices (plan, repair, extra work) ─► customer pays / office marks paid ─► contracts renew
```

Side branches that feed the same spine: **customer service request**, **technician quote request**, **technician emergency report**, **chat**.

## 3. Customer flows (app + website, same logic)

### 3.1 Registration and approval
1. App: Welcome → Sign Up (name, email, phone, password, confirm, accept Terms) → OTP 1 → pool registration (Pool location → Pool specifications → Pool Shape → Pool photos → Equipment notes → Confirmation "Does this look right?" with Edit links) → **All Set** ("account is being reviewed, we'll email you") → Log In.
2. Website: Sign Up (step 1 of 6, side panel "what happens next") → Verify Code modal → onboarding steps 1–5 (Location, Specifications, Shape, Photos, Equipment) → Review Registration → Success (same "all set" message) → Login.
3. Pool data captured: address, city, postal code, access instructions (gate code etc.), type (Residential/Commercial/I don't know), volume, L×W×D, water treatment (Saltwater/Chlorine/Other), surface finish (Tile/Liner/Polyester), shape (10 shapes), up to 4 photos (optional, 5 MB), equipment notes (optional).
4. Office side: Sign-ups tab Waiting/Approved/Turned down → detail shows what the customer wrote, "N fields missing" with **Edit / Correct or fill in** → **Approve account** (customer notified, can log in) or **Turn down** (reason is shown to the customer).
5. Login: email + password + Remember me; Forgot password → email → OTP (6 digits, 45 s resend, 10 min expiry) → Create new password → back to Log In (website adds "you'll be signed out on other devices" and a success page with a 5 s redirect).

### 3.2 Home (app) / My Pool overview (website)
- App Home: greeting, **My Pool** card (photo, name, address, **+ Add Pool**), Water Condition (pH, chlorine, alkalinity, temperature), Scheduled Maintenance (date, window, technician), Balance (amount due + **Pay Now**), Recent Activity (→ History), Quick Actions (Request Service, Quotes, Documents, My Request) and a floating support-chat button. Bottom tabs: Home, History, Payments, Profile.
- Website: top nav Home, About Us, My Pool, Service History, Billing, Quotes, Service Request; profile dropdown (Edit profile, Update password, Language, Log out — each a modal). My Pool has 4 tabs: Overview (pool specs, next maintenance), Water Condition (per-parameter range bars + history), Equipment (cards with S/N, brand, install date, warranty, manual), Service Visit (table). A pool selector switches between pools. **Chatbot** launcher on every page.
- Pool Details (app): current status, per-parameter ranges, chemistry history, specifications, installed equipment, maintenance contract and renewal, and **"Something incorrect? Contact us"** (customer reports a wrong pool detail → this is the origin of the admin **Pool corrections** queue).

### 3.3 Service requests (customer → office)
- New service request: choose category: **Equipment breakdown, Water quality issue, Cleaning request, Emergency maintenance, General technical assistance** → form (pool, urgency, description, photos; photos required only for Equipment breakdown) → **Request submitted**, reference `SR-2026-xxxx`, "sent to the Back Office".
- Website: same via "Request Service or Report an Issue" modal ("a specialist within 2 hours"); My Requests list is the Service Request page.
- Office: Requests tab New → **Assign** (modal "Who should go?": Suggested = closest with room today, then everyone else with area and load; unavailable shown) → Assigned (Reassign, Cancel assignment → back to New) → In progress (read-only "visit in progress") → Done (visit summary + "See full visit report").
- History Details has **"Request this service"** to re-request a past visit's recommended action ("Heat pump inspection recommended…").

### 3.4 Quotes
- Customer: Quotes list → Quote detail (QT-…, line items, VAT 21%, total, technician photos and note, validity) with three states: **Awaiting your decision** (Accept quote / Decline / Download PDF / Ask a question / Message technician), **Accepted** ("work is scheduled for…", View scheduled visit, Download receipt), **Declined** ("Changed your mind? …"). Decline opens a reason modal (Too expensive, Getting another quote, Not needed now, Discuss first, Other + free text).
- Page copy defines the sequence: **1 You accept → 2 We schedule → 3 Work completed; "We invoice only after the job."**

### 3.5 Visits, payments, documents
- History / Service History: visit list → detail (technician, arrival/departure, readings vs ranges, work performed, chemicals added with reasons, technician observations, recommended actions, before/after photos).
- Payments: amount due, next due date, invoice list → Invoice details (line items, VAT, total) → **Pay** (website: Pay Invoice modal). Invoices (website second list) = paginated view/download list.
- Documents: warranties/manuals/certificates, search + filter + preview.
- Contracts, My Plan, Notifications (app Profile entries) have **empty frames** in Figma.

### 3.6 Profile and settings
Edit Profile (name, email, phone), Password & Security (Change Password, **Delete Account**), My Pools (list → My Pool details/edit; website Pool Settings with "These details go to your technician", unsaved-changes bar and "can't be edited? Contact support"), Language, Notifications, FAQ, Contact Us (24/7 hotline, customer service, WhatsApp, email, hours, office), Privacy, Terms, Log out. Website adds Help Center (same contact content + "Send us a message" form).

### 3.7 Chat
- App: "Pure Pool Support Message" chat. Website chatbot: quick prompts (When's my next visit?, Water readings, Pay an invoice, **Talk to a human**), answers with cards (e.g. next visit + Add to calendar).
- Back Office Messages shows **Customer chats** including conversations "started by the app's automated assistant" and handed to staff, so "Talk to a human" is the handoff.

## 4. Technician flows (mobile app)

1. Log In → Home (today, **In progress** visit card, **Up next**, completed) with tabs Home, Schedule, Chat, Profile and a centre **+ Quick Action**.
2. Schedule: month calendar + day list. Open a job → **Details** (customer, address, pool spec, last visit readings, installed equipment, internal office note) → **Start Service**.
3. Visit wizard (progress bar, timer shown after step 1):
   1. **Confirm Pool** ("Check the pool details and start the visit") → **Pool Data Verification** (address, type, volume, dimensions, water type, surface). Fields can be corrected and the primary action becomes **Approve With Corrections** (Figma frame "Step 8 extra"). Corrections go to the office (admin **Pool corrections**).
   2. **Before Photos**.
   3. **Water Readings**: pH, chlorine, alkalinity, temperature, each showing last 3 readings, a range bar and a status from the office-configured ranges.
   4. **Work Done**: tasks checklist (from the office checklist), chemicals (name, amount, unit; "reason for extra chemicals"), parts (from parts list or common parts, quantity), equipment section; sheets **Add Chemicals / Add a part / Add New Equipment** (brand, model, barcode scan, serial, warranty period).
   5. **After Photos** (side-by-side before/after).
   6. **Notes** (Customer Note, Office Notes).
   7. **Review & Complete** (time on site, readings, tasks/chemicals/parts, side-by-side, Edit links per section) → **Service Submitted for Review** ("sent to the Back Office").
4. Completed visit view: Service Details – Completed (arrival/departure, chemistry, side-by-side, tasks).
5. **Quick Action ▸ Request a Quote** (reason: Equipment failure, Worn part, Leak, Structural damage, Upgrade recommended, Other) → Information (customer, affected equipment, replacement part, quantity, est. labour hours, urgency) → Photo evidence → Note (customer note + office notes) → **Quote Sent Successfully** ("sent to the Back Office for review").
6. **Quick Action ▸ Report Incident (Emergency)**: customer, severity, emergency type, description, photo evidence → **Emergency Request Submitted**.
7. Chat (office/groups) → Message thread. Profile: Edit Profile, Password & Security, **My Works**, Language, Notifications, FAQ, Privacy, Terms.

## 5. Back Office flows (office staff)

Sidebar: Overview · OPERATIONS (Emergency, Schedule, Requests, Quotes) · NEW CUSTOMERS (Sign-ups) · CUSTOMERS (Customers, Visit reports) · TEAM (Technicians) · MONEY (Invoices, Contracts) · Messages · SETTINGS (Staff, Prices and services) · Profile. A red **live emergency banner** is shown in the top bar on every page.

| Section | List | Detail / actions | State machine (as drawn) |
|---|---|---|---|
| Overview | KPI tiles (visits today, open problems, quotes to price, new sign-ups, unpaid invoices), "Needs your attention" with action buttons (Price it, Review, Assign), today's team | links into the sections | n/a |
| Emergency | tabs Open / Being handled / Sorted, severity, search | **Send technician** (assign modal, suggested = closest with room) or **Mark as sorted?** (confirm) | Open → Being handled → Sorted |
| Schedule | Day view: unassigned jobs panel + a column per technician; month calendar | **+ New job** wizard: Who is this for → What is needed (Maintenance, Chemical treatment, Equipment repair, Algae treatment, Inspection) → Assign technician → Job created. Visit detail panel with approve state, "what the customer sees", change time / cancel / reassign | Scheduled → In progress → Done → Approved |
| Requests | tabs New / Assigned / In progress / Done, urgency Urgent/Normal/Low | Assign, Reassign, Cancel assignment (→ New), visit summary | New → Assigned → In progress → Done |
| Quotes | tabs To price / Sent to customer / Accepted / Turned down | To price: part needed, qty, time, urgency, photos, note to office, **what the technician told the customer** → build lines (labour from rate, parts from list, + add line), VAT 21%, **valid for 14 days**, "Can start on" → send. Sent: viewed-by-customer, **Send a reminder / Change and resend / Cancel** | To price → Sent → Accepted \| Turned down |
| Sign-ups | tabs Waiting / Approved / Turned down | Approve account / Turn down (reason) / Correct or fill in pool details | Waiting → Approved \| Turned down |
| Customers | search, "Show blocked only", plan, payment status | Tabs **Pools** (equipment, readings, visit history per pool), **Visits**, **Money** (plan, invoices), **Contracts**; **Visit Schedule ▸ Set up schedule**; Notes; Message customer | Active / blocked |
| Visit reports | tabs To check / Approved / Sent back | Auto flags (low chlorine, "only 1 photo, usually 4+", very short visit), readings vs should-be vs last visit, before/after photos → **Approve** or **Send back** (reason) | To check → Approved \| Sent back |
| Technicians | team with today's jobs, area, speciality | Detail tabs Today / This week / Recent visits / Quotes raised / Details; **Send a message, Mark as not available (from/until + reason), Edit details, Remove from team** (warns about booked visits being reassigned); **+ New technician** (invite email) | Working / Not available |
| Invoices | KPIs (total owed, >30 days, collected this month, payment rate), tabs All / Paid / Waiting / Overdue, **New invoice** | Detail with payment history timeline (sent, viewed, reminder, paid), **Mark as paid, Send reminder, Download PDF** | Waiting → Paid \| Overdue |
| Contracts | tabs Active / Ending soon / Expired | Included services, signature status ("Signed by …, date"), key dates, Download PDF | Active → Ending soon → Expired |
| Messages | Direct (technicians), Groups (New group), Customer chats (incl. app-assistant handoff) | threads | n/a |
| Staff | list with role | **Add staff member (Send invite)**, Change role, Remove | n/a |
| Prices and services | tabs: **Plans** (Essential €880 / Pro €2,640 / Elite €4,400 per year), **Labour and parts**, **Equipment** (types, brands), **Chemicals** (unit, usual amount), **Water ranges** (with live preview), **Visit checklist** | inline add/edit rows, Save changes | n/a |
| Profile | Details / Password | change photo, personal details, change password | n/a |

### Settings drive the other apps (important dependency)
- **Visit checklist** → technician "Tasks Selection".
- **Chemicals** (name, unit, usual amount) → technician "Add Chemical".
- **Labour and parts** → technician parts picker and quote line prefill.
- **Equipment types/brands** → technician "Add New Equipment" dropdowns.
- **Water ranges** → green/warning status in technician readings, admin visit-report flags, customer range bars.
- **Plans** → website pricing section, customer plan, contract values.

## 6. Cross-app event map (who triggers what)

| Trigger | Produces | Seen by |
|---|---|---|
| Customer registers | Sign-up (Waiting) | Office |
| Office approves | Customer can log in + email | Customer |
| Office sets up schedule / creates job / assigns request | Visit assigned | Technician (Schedule/Home), Customer (Scheduled Maintenance) |
| Technician submits visit | Visit report "To check" | Office |
| Office approves visit | Visit visible in history | Customer |
| Office sends back visit | Visit returns to technician | Technician |
| Technician "Approve With Corrections" | Pool correction | Office (Pool corrections) |
| Customer "Something incorrect? Contact us" | Pool correction / message | Office |
| Technician requests quote | Quote "To price" | Office |
| Office sends quote | Quote with 14-day validity | Customer |
| Customer accepts quote | Repair work to schedule, invoice after completion | Office, Technician |
| Technician reports incident | Emergency (Open), live banner | Office |
| Customer submits service request | Request "New" | Office |
| Invoice created / overdue | Invoice, reminder | Customer, Office |
| Customer taps "Talk to a human" | Customer chat | Office |

## 7. OPEN questions and design inconsistencies

Design gaps (no screen, or an empty frame):
1. **Contracts, My Plan, Notifications** (customer app) and **Notifications** (technician app) are empty frames. How does a customer view or sign a contract? Admin shows "Signed by María González (Director)" but no signing flow exists.
2. **Customer emergency**: "Emergency maintenance" request type exists, but admin Emergency is described as "issues your technicians have reported". Does a customer emergency go to Requests (Urgent) or to Emergency, and does it trigger the live banner?
3. **Home "+ Add Pool"**: no flow is drawn (only a pool list and edit).
4. **Delete Account** appears in both apps; no confirmation or admin-side handling is drawn.
5. **Online payment**: Pay Now / Pay Invoice shows only a summary; no card or checkout step is drawn. Admin has "Mark as paid" (bank transfer) as the alternative.
6. **Quote acceptance → scheduling**: copy says "We schedule", but the admin has no explicit "schedule accepted quote" step; "Issue repair balance" and "Pending charges" exist in code but not in Figma.
7. **Leads** and **Administration (audit log, business policies)** exist in the dashboard code but have no Figma frames; the marketing site "Contact Us" is the likely lead source.
8. **Customer reschedule/cancel a visit**: admin has "Change visit time"/"Cancel visit", customers ask by chat ("Can I change the visit time?"); there is no self-service screen.
9. **Technician quote request has no "customer" selection shown on Success**; "Search Customer Name" suggests the technician can raise it for any customer, not only today's job. Confirm.
10. **Technician "Approve With Corrections"** has no drawn follow-up (is the visit blocked until the office accepts the correction?).

Contradictions and placeholder content:
11. Website sign-up says **"Step 1 of 6"** but the side panel says **"Five short steps"**.
12. Language options differ: app = English, Spanish, German, French, Dutch; website = those plus **Català**.
13. Customer app Home quick actions are "Request Service, **Quotes**, Documents, My Request", but the "New service request" frame shows "Request Service, **Contact Us**, Documents, My Request".
14. Two frames named "Home" and "Home|" (tall variant) and two "Contact Us" and two "Invoices" (website Billing table with Pay vs paginated View/Download list) in the same file: confirm which is final.
15. Placeholder data left in Figma: Documents list contains unrelated items (SolarMax inverter, SmartHome thermostat, humidifier, air conditioner); FAQ text is lorem ipsum and mentions another product ("Muvi Companion app", "venue entrance"); "July 16 · 1 slot left" status-bar text appears on many screens; Primary_text/Secondary_text placeholders remain.
16. Prototype links are wrong or missing (see "How this was derived"); do not use them as a navigation spec.

## 8. What this means for implementation

- All screens in the four pages have a counterpart in the code at route level (see the coverage check from 2026-12-01); the gaps above are **design gaps**, not missing screens.
- The Back Office Settings pages are a prerequisite for the technician wizard, so settings endpoints must be wired before the technician visit flow is integrated.
- Anything under **OPEN** that the backend already implements (Pool corrections, Pending charges, Leads, Administration) should be documented in `screens.md` as "backend-driven, no Figma" rather than invented visually.

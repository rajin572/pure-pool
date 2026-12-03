# Open question ar discussion: answer sheet

Toiri: 1 Dec 2026. Source: [qa.md](../01-discovery/qa.md), [need-to-discussion.md](need-to-discussion.md), [blockers.md](blockers.md), [remaining-work.md](remaining-work.md).

**Kivabe likhben:** prottek proshner niche **Uttor:** line e likhun. Amar poramorsho te raji hole shudhu `OK` likhlei hobe. Na jante parle `Pore` likhun. Bracket er ID (Q-.. / D-..) mul file er.

🔴 = kono kaj atke ache ba go-live er age lagbe. Baki gulo te ekhon ekta default cholche.

> **Update 3 Dec 2026.** Prai shob proshner uttor [qa.md](../01-discovery/qa.md) e likha hoyeche (owner er 1 Dec uttor, backend developer er `QA_ANSWERS_BN.md` ar 3 Dec er PDF). Ei sheet ta ekhon shudhu ittihas. **Ekhono sotti baki:**
> - **2** Live backend URL (Q-07): deploy er por apni dibben.
> - **3** Website domain (placeholder `beyondstyles.co.uk` bodlate hobe).
> - **21, 22** Asol contact info, FAQ, Terms, Privacy (Q-43): apatoto dummy text rakhar decision, go-live er age client theke nite hobe.
> - **26** Emergency visit e free extra visit hobe kina (Q-22): client er decision, ekhon shudhu Extra.
> - **40** Lead assignee soranor jonno backend e `null` allow korbo kina (D-08): apnar yes lagbe.
> - **41** Exposed credential (MongoDB, Stripe, OpenAI, Gmail) bodlano, deploy er age.
> - Water range value (Q-36): client confirm kore ni, seed default cholche.
> Baki sob (1, 4 theke 20, 23 theke 25, 27 theke 39, 42 theke 56) uttor pawa gechhe, qa.md te dekhun.

| Part | Ke uttor dibe | Proshno |
|---|---|---|
| A | Apni (owner) | 1 – 20 |
| B | Client | 21 – 27 |
| C | Designer (na thakle apni) | 28 – 35 |
| D | Backend developer | 36 – 56 |

---

## A. Apnar decision

### Testing ar deploy

**1. 🔴 Test er shomoy local backend er background job bondho korbo? (Q-01, B-03)**
Local backend er `.env` er database ta ki live backend er o database? Job gulo test er shomoy technician assign, quote expire ar overdue email pathate pare.
Poramorsho: database shared hole bondho kora (backend `.env` change, apnar onumoti lagbe).
Uttor:

**2. 🔴 Live admin ar website kon backend URL use korbe? (Q-07)**
Uttor:

**3. 🔴 Website er domain ki?** Code e ekhon onno project er placeholder domain (`beyondstyles.co.uk`) ache.
Uttor:

### Payment ar notun package

**4. 🔴 Website e card payment ekhon banabo? (D-02, Q-03)**
Webhook secret set hoye geche. Lagbe: (a) `@stripe/stripe-js` ar `@stripe/react-stripe-js` install er onumoti, (b) Stripe publishable key (`pk_test_...`), (c) Stripe webhook e public tunnel URL thik ache kina.
Poramorsho: haa, banano.
Uttor:

**5. Customer app e payment kivabe hobe? (Q-37, apni apatoto skip korechen)**
Options: (a) Stripe card app er bhitore, (b) website e pathano, (c) RevenueCat.
Poramorsho: (a). Real-world service er invoice e store sadharonoto card payment allow kore, ar RevenueCat je kono onker invoice er sathe mane na. Client er likhito confirm nin (proshno 27).
Uttor:

**6. App e PDF download (quote, contract, invoice) er jonno `expo-file-system` ar `expo-sharing` add korbo? (Q-38)**
Poramorsho: haa.
Uttor:

**7. Technician er location pathabo? (Q-39)** `expo-location` ar permission lagbe. Office er "Today's team" ar distance e kaje lage.
Poramorsho: haa, shudhu app khola ar visit cholakalin.
Uttor:

### App er behaviour

**8. Technician visit e "Start Service" chaple "En route" (customer notification pay), ar "Confirm Arrival" chaple "In progress". Thik ache? (Q-41)**
Poramorsho: haa (eta-i ekhon banano).
Uttor:

**9. App er Language screen shudhu choice save kore, translation nai. Translation scope e ache? Ke translation dibe? (Q-42)**
Uttor:

**10. Delete account request er por user signed in thakbe, naki sign out? (Q-49)**
Poramorsho: signed in thakbe, "request sent" dekhabe (backend shudhu request record kore).
Uttor:

**11. Website e "Delete my account" thakbe? (Q-17)** Banano ache, final confirm din.
Poramorsho: thakbe.
Uttor:

**12. Service request er "General technical assistance" backend e `INSPECTION` naki `OTHER`? (Q-50)**
Poramorsho: `OTHER`.
Uttor:

**13. Technician app e shudhu chhobi pathale "Photo" lekha jay. Rakhbo, naki text likhte badhyo korbo? (Q-55)**
Poramorsho: rakha.
Uttor:

**14. Customer app support chat e "AI assistant" ar "Support team" duita alada thread. Duitai rakhbo? (Q-56)**
Poramorsho: shudhu AI assistant + "Talk to a human", tahole office er sathe duita thread hobe na. (Ekhon duitai ache.)
Uttor:

### Web

**15. Jei button gulor backend endpoint nai (delete customer, delete chat, export history etc.), shegulo soriye diyechi. Confirm? (Q-02)**
Poramorsho: confirm.
Uttor:

**16. Back office e kon role dhukte parbe? (Q-09)**
Poramorsho: ADMIN, MANAGER, BACK_OFFICE (ekhon eta-i).
Uttor:

**17. Duplicate page: `/signup` = `/register`, `/billing` = `/invoices`. Duitai rakhbo? (Q-10)**
Poramorsho: ekta rekhe onnota redirect.
Uttor:

**18. `/contact`, `/contracts-renewals`, `/equipment-manuals-warranties` page lagbe? (Q-13)**
Poramorsho: lagbe na. Help Center, `/contracts` ar `/documents` same kaj kore.
Uttor:

**19. Help Center er contact form: logged in hole support chat, logged out hole lead. Ar FAQ static. Thik ache? (Q-11)**
Poramorsho: haa (eta-i ekhon ache).
Uttor:

**20. Lead er "Converted" status ki shudhu hate boshano label? (D-08)** Customer picker banano hoye geche.
Poramorsho: haa, ar chaile picker diye customer link kora.
Uttor:

---

## B. Client er kach theke

**21. 🔴 Real contact info: hotline, customer service, WhatsApp, email, address, opening hours. (Q-11, Q-43)**
Website ar duita app e ekhon banano/sample number ache.
Uttor:

**22. 🔴 Real FAQ, Terms ar Privacy text. (Q-43)** Website er FAQ te "60 – 90 minute e technician", "2 – 5 year warranty" er moto onishchit protisruti ache.
Poramorsho: real text na pele FAQ lukiye rakha.
Uttor:

**23. Chemical allowance er formula thik? `usual amount × max(1, m³/50) × 1.5` (Q-06)**
Uttor:

**24. Figma link (back office ar website). (Q-05, B-04)**
Uttor:

**25. Installation pending thakle maintenance er mash ki koma shuru hoy? Term contract start/payment date theke shuru, eta jana. (Q-21)**
Uttor:

**26. Free extra visit shudhu EXTRA visit e, naki EMERGENCY teo? (Q-22)**
Uttor:

**27. App payment e client RevenueCat chan. Real-world service e card payment cholbe, eta client ke janiye likhito decision nin. (Q-37)**
Uttor:

---

## C. Design (designer na thakle apni)

**28. Dark mode lagbe? (Q-15)** Poramorsho: na.
Uttor:

**29. Admin er default button ar focus ring er rong ekhon dark purple (`#170c28`). Brand blue (`#1668d6`) korbo? (Q-16)** Poramorsho: blue.
Uttor:

**30. Address form e map picker? (Q-19)** Na thakle technician er distance ar route suggestion shimito.
Poramorsho: client chaile pore, ekhon na.
Uttor:

**31. Admin schedule e visit detail: pasher drawer (ekhon ache) naki alada page? (Q-18)** Poramorsho: drawer.
Uttor:

**32. Technician app er Profile e "Premium plan · Since 2026" (customer er line) lukabo? (Q-48)** Poramorsho: lukano.
Uttor:

**33. Customer app er All Set screen e "Got It": tabs khulbe (ekhon), naki Flutter er moto sign-in? Ar duita app er toggle er style alada, ek korbo? (Q-52)**
Poramorsho: tabs; toggle alada-i thakuk (nij nij design).
Uttor:

**34. Customer app e ekadhik pool: switcher kothay? (Q-53)** Eta proshno 36 er upor nirbhor kore.
Uttor:

**35. Choto UI confirm (default ja banano ache):**
- a. Technician equipment checklist er checkbox er mane ki, status control lagbe? (Q-54)
- b. History te kharap reading e "Water Needs Watching / Attention" lekha, ar max 100 report. (Q-57)
- c. Technician schedule calendar e visit er dine dot. (Q-58)
- d. Request detail e "Scheduled" badge, cancel reason er field nai. (Q-59)
- e. Admin e "Add document" button pool er Documents tab e. (D-05)
- f. Admin e office customer er hoye "New request" khulte pare. (D-06)

Poramorsho: b – f jemon ache. a er uttor lagbe.
Uttor:

---

## D. Backend developer ke jiggesh korte hobe

### Jegulo kaj atkacche

**36. 🔴 Approved customer er second pool office kivabe dekhbe ar approve korbe? (D-01)** Ekhon notun pool `PENDING_VERIFICATION` e atke thake. Alada installation quote hobe? Property er `contacts` (`VIEW`/`MANAGE`) kiser jonno?
Uttor:

**37. 🔴 Notun technician prothom password kivabe dibe? (D-13, Q-51)** Email e 64 character er token ar "choose Set password" lekha, app e emon option nai. 6 digit code ba link deya jabe? Naki "Forgot password" use korte bolbo?
Uttor:

**38. 🔴 Staff invite email e token er bodole link deya jabe? Password e 12 character, onno jaygay 10, icche kore? (Q-08, Q-35)**
Uttor:

**39. Customer er visit report e technician er chhobi, asha-jawar shomoy, chemical description, "Recommendation" ar report PDF deya jabe? (Q-44, D-10)**
Uttor:

**40. Lead e assignee `null` kora (shorano) ar `GET /leads` e status wise `counts` deya jabe? (D-08)**
Uttor:

**41. Deploy er age exposed credential (MongoDB, Stripe, OpenAI, Gmail) bodlano hoyeche?**
Uttor:

### Technical clarification (ekhon safe default cholche)

**42.** Visit complete: office `PATCH /visits/:id/status` diye, naki shob shomoy report approve kore? (Q-20)
Uttor:

**43.** Pool er `status` ar `onboardingStatus` er somporko ki? `ARCHIVED`, `QUOTED`, `APPROVED_FOR_QUOTE` use hoy? (Q-23)
Uttor:

**44.** Request, Visit ar Quote er urgency value kivabe map hoy? (Q-24)
Uttor:

**45.** Quote er `TO_PRICE` ar `DRAFT` er parthokko? Price deya quote draft thake, alada send lage emon case ache? (Q-25, D-07)
Uttor:

**46.** Address correction kivabe store ar apply hoy? (Q-26)
Uttor:

**47.** Pool dimension er unit ki? UI litre naki m³ dekhabe? (Q-27)
Uttor:

**48.** Free string field gulor fixed value list (notification kind, report flag, invoice event, incident type, pool type/shape/water type, contact permission, audit action)? (Q-28)
Uttor:

**49.** `HH:mm` time ki company local time? Weekday 0 = Sunday naki Monday? (Q-29)
Uttor:

**50.** Response e `_id` ar `id` mix, kontar upor bhorosha korbo? (Q-30)
Uttor:

**51.** Incident e `CAUTION` pathale `HIGH` save hoy, UI kon label dekhabe? (Q-31)
Uttor:

**52.** Invoice e `MONTHLY` billing ache kintu contract e nai; invoice e `taxRate` nai, VAT kivabe dekhabo? (Q-32)
Uttor:

**53.** `INSPECTION` visit type ki use hoy? (Q-33)
Uttor:

**54.** Water range gulo edit kora jabe, naki read-only? (Q-36)
Uttor:

**55.** Chlorine er unit `mg/L` naki `ppm`? App design er range backend default er theke alada, backend ta-i dekhabo? (Q-45) Ar technician pool correction e `poolType`, `waterType`, `surfaceType` er kon value (design e "Bromine" ache)? (Q-47)
Uttor:

**56.** Technician chat ki shudhu office shuru korbe? Presence (online/busy) ar `conversation:updated` event asbe? (Q-46, D-12)
Uttor:

---

## Onno kono kotha

Uporer list er baire kichu thakle ekhane likhun:


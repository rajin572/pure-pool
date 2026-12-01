# Frontend Q&A: উত্তর ও সিদ্ধান্ত

ফ্রন্টএন্ড টিমের প্রশ্নগুলোর উত্তর। প্রতিটার সাথে লেবেল আছে:

- **[কোড]**: ব্যাকএন্ডের কোড দেখে নিশ্চিত করা তথ্য।
- **[সিদ্ধান্ত]**: এটা ব্যবসা বা ডিজাইনের সিদ্ধান্ত। এখানে ডিফল্ট সুপারিশ দেওয়া আছে, যাতে কাজ আটকে না থাকে। ক্লায়েন্ট পরে বদলালে ছোট পরিবর্তন লাগবে।
- **[অনিশ্চিত]**: আমি যাচাই করিনি। কে নিশ্চিত করবে লেখা আছে।

---

## A. Owner

**Q-01: Atlas DB কি deployed backend-এরও? Test-এর সময় worker বন্ধ করব?**
- `.env`-এর `MONGODB_URI` শুধু যে মেশিনে চলছে সেই ব্যাকএন্ডের কথা বলে। Deployed ব্যাকএন্ড একই DB ব্যবহার করছে কি না, তা ওর নিজের hosting env দেখে বলতে হবে। [অনিশ্চিত: যিনি deploy করেছেন]
- সুপারিশ: test ও production-এর জন্য **আলাদা database নাম** রাখুন (যেমন `pure_pool_test`)। না হলে test data আসল data-র সাথে মিশে যাবে।
- Worker বন্ধ করতে `.env`-এ `AUTO_HOUSEKEEPING_ENABLED=false` দিন। এতে quote/contract expiry, reminder ও overdue invoice-এর স্বয়ংক্রিয় কাজ বন্ধ থাকবে। [কোড]
- Visit তৈরি ও auto-assign-এর worker আলাদা। সেটার জন্য শুধু এই flag যথেষ্ট কি না, deploy করা ব্যক্তি নিশ্চিত করুন। [অনিশ্চিত]

**Q-02: যে button-এর endpoint নেই (delete customer/contract/chat/message/schedule/report, history export) UI থেকে সরানো ঠিক?**
- হ্যাঁ, ঠিক। ব্যাকএন্ডে এগুলোর কোনো delete/export endpoint নেই। [কোড]
- ইচ্ছাকৃত: ব্যবসার তথ্য (contract, invoice, report) মুছতে দেওয়া হয় না। বদলে `void`, `cancel`, `archive`, blocking আছে।
- Customer-কে block করা যায় (`accountStatus: SUSPENDED`), মোছা যায় না।

**Q-03: Stripe test key ও webhook কীভাবে test হবে?**
- আপনি বলেছেন দুটোই set। বাকি আছে test payment।
- Test card: `4242 4242 4242 4242`, যেকোনো ভবিষ্যৎ তারিখ ও CVC।
- ফ্লো: `POST /invoices/:id/payment-intent` থেকে `clientSecret` নিন, Stripe SDK দিয়ে confirm করুন। Invoice-টা paid হয় **webhook এলে**, ফ্রন্টএন্ড success পেলেই নয়। [কোড]
- Local-এ webhook পেতে `stripe listen --forward-to localhost:5000/api/v1/webhooks/stripe` চালান। যে secret দেবে সেটা `STRIPE_WEBHOOK_SECRET`-এ বসান।
- Payment-এর পর UI-তে invoice আবার fetch করে status দেখাবেন। কয়েক সেকেন্ড দেরি হতে পারে।

**Q-04: Leads আর Audit log-এর admin screen বানানো হবে?** উত্তর হ্যাঁ। এন্ডপয়েন্ট: `GET /leads`, `PATCH /leads/:id`, `GET /audit-logs`। [কোড]

**Q-05: Figma link।** এটা আপনার (owner-এর) কাছে আছে। ডেভেলপারকে সরাসরি দিন। আমার দেওয়ার মতো কিছু নেই।

**Q-06: Chemical allowance formula (`usual amount × max(1, m³/50) × 1.5`) কি ঠিক?**
- এটা আমরা ডিফল্ট ধরেছি, ক্লায়েন্ট এখনও নিশ্চিত করেনি (`allowanceFormulaConfirmed: false`)। [সিদ্ধান্ত: ক্লায়েন্ট]
- ডেভেলপারের করণীয় কিছু নেই। সীমা ব্যাকএন্ড হিসাব করে, ফ্রন্টএন্ড শুধু `chemicals` ফলাফল ও pending charge দেখায়।
- Formula বদলালে ব্যাকএন্ডে ছোট পরিবর্তন, UI অপরিবর্তিত থাকবে।

**Q-07: Deployed admin (Netlify) আর website (Vercel) কোন backend URL ব্যবহার করে?** এটা তাদের build env-এ (যেমন `VITE_API_URL`) আছে। [অনিশ্চিত: ফ্রন্টএন্ড]
- নিশ্চিত থাকুন ব্যাকএন্ডের `CORS_ORIGINS`-এ দুটো domain-ই আছে। না থাকলে browser request আটকাবে। [কোড]

**Q-08: Staff invite-এ link যায় না, শুধু token। Admin-এ "set password" page হবে, নাকি backend link পাঠাবে?**
- সুপারিশ: **ফ্রন্টএন্ডে একটা "Accept invite" page বানান।** [সিদ্ধান্ত]
- Page-এ token ও নতুন password (সর্বনিম্ন ১২ অক্ষর) নিয়ে `POST /staff/accept-invite` `{token, password}` করুন। [কোড]
- Token ৪৮ ঘণ্টা বৈধ।
- আপনি চাইলে আমি email-এ সরাসরি লিংক (`https://<admin-url>/accept-invite?token=...`) পাঠানোর ব্যবস্থা করে দেব। তখন page শুধু query থেকে token পড়বে। শুধু admin-এর URL একটা env-তে দিতে হবে।

**Q-09: Dashboard-এ কোন role ঢুকবে?** Admin, Manager, Back Office। এটাই সঠিক। [কোড: `office` = এই তিনটা]
- Customer ও Technician ঢুকলে API 403 দেবে।
- Staff তালিকা ও invite শুধু Admin/Manager পারে। Staff-এর role বদলানো শুধু Admin।

**Q-10: `/signup` = `/register`, `/billing` = `/invoices`: দুটোই রাখব?** সুপারিশ: **একটাই route, অন্যটা redirect।** [সিদ্ধান্ত]
- ব্যাকএন্ডে কোনো প্রভাব নেই, এটা শুধু UI route।
- Pay UI এখন invoice window-তে থাকলে সেটাই ঠিক। Invoice-এর "Pay" থেকে payment-intent শুরু হবে।

**Q-11: FAQ কি static? Contact form কি support chat হবে, নাকি lead?**
- FAQ: ব্যাকএন্ডে FAQ API নেই, তাই **static** রাখুন। [কোড]
- Contact form: ব্যাকএন্ডে `GET/PATCH /leads` আছে, কিন্তু আমি সর্বজনীন (login ছাড়া) lead তৈরির endpoint পাইনি। [অনিশ্চিত] লগইন করা গ্রাহকের জন্য **support chat** (`POST /conversations`) ব্যবহার করুন।
- Login ছাড়া contact form চাইলে একটা public lead endpoint ব্যাকএন্ডে যোগ করতে হবে। বলুন, আমি করে দেব।

**Q-13: বাকি page (My plans, notification list, contact, warranty, technician chat, policy, header search) scope-এ আছে?**
- My plans: `GET /contracts` ও `GET /public/plans`। হ্যাঁ।
- Notification list: `GET /notifications`, `/unread-count`, `PATCH /:id/read`, `POST /read-all`। হ্যাঁ।
- Warranty: Documents-এ type `WARRANTY` আছে (`GET /documents`)। হ্যাঁ।
- Technician chat: `/conversations`। হ্যাঁ।
- Header search: `GET /search` (Back Office-এর জন্য)। হ্যাঁ।
- Policy/Terms: static।
- আপনি যে বলেছেন "quote, contract signing, invoice লাগবে" তা ঠিক। এগুলো `/quotes`, `/contracts/:id/sign`, `/invoices`। [কোড]

**Q-14: Website-এ মাসিক দাম, কিন্তু plan annual।** Annual-ই ঠিক। মাসিক সংখ্যাটা সরিয়ে বার্ষিক দাম (€880/€2,640/€4,400) দেখান। ব্যাকএন্ডে মাসিক billing নেই।

**Q-15: Dark mode? Scissors loader বদলাব?** এটা ডিজাইনের সিদ্ধান্ত। ব্যাকএন্ডের সাথে সম্পর্ক নেই। [সিদ্ধান্ত: ডিজাইনার] সুপারিশ: V1-এ dark mode বাদ, কেবল loader বদলান (পুল ব্র্যান্ডে scissors বেমানান)।

**Q-16: Admin button-এর রং dark purple নাকি brand blue?** Figma যা বলে তাই। না থাকলে brand blue। [সিদ্ধান্ত: ডিজাইনার]

**Q-17: Website profile-এ "Delete my account" থাকবে?** থাকবে, কিন্তু এটা **অনুরোধ**, তাৎক্ষণিক মোছা নয়। `POST /auth/me/deletion-request` অফিসের কাছে অনুরোধ পাঠায়। [কোড] UI-তে লিখুন: "আপনার অনুরোধ জমা হয়েছে।"

**Q-18: Admin schedule detail কি full page নাকি drawer?** ডিজাইনারের সিদ্ধান্ত। [সিদ্ধান্ত] সুপারিশ: **drawer**, কারণ board থেকে দ্রুত পরিবর্তন করা যায়। Data একই (`GET /visits/:id`)।

**Q-19: Address form-এ map picker (lat/lng) দেব?**
- হ্যাঁ, এটা **গুরুত্বপূর্ণ।** Technician route ও auto-assign দূরত্ব ঠিক করার জন্য property-র `location: {lat, lng}` লাগে। [কোড]
- না থাকলে auto-assign-এ দূরত্ব হিসাব হয় না (দূরত্ব অজানা ধরে সবার শেষে যায়)।
- `POST /properties` ও `PATCH /properties/:id`-এ `location` পাঠান।
- সুপারিশ: Google Places Autocomplete বা map pin। Pin না দিলেও ফর্ম জমা নেবে, কিন্তু একটা সতর্কতা দেখান।

**Q-37: App-এ payment কীভাবে?** Stripe, বানানো হয়েছে। আপনার উত্তরের সাথে মিল আছে।

**Q-38: PDF download-এর জন্য app-এ দুটো নতুন package?** ব্যাকএন্ড PDF দেয়: `GET /invoices/:id/pdf`, `/quotes/:id/pdf`, `/contracts/:id/pdf`। এগুলো token সহ (Authorization header) ডাউনলোড করতে হয়, তাই app-এ file-download ও file-share package লাগবে (Expo হলে `expo-file-system` ও `expo-sharing`)। [কোড + সাধারণ জ্ঞান]

**Q-39: Technician-এর location পাঠানো (expo-location) বানাব?** হ্যাঁ। `PATCH`/`POST /technician/location` আছে (শুধু TECHNICIAN role)। App খোলা ও visit চলার সময় সময়ে সময়ে lat/lng পাঠান। Background tracking নয়, V1-এ foreground যথেষ্ট। [কোড]

**Q-40: Socket.io-client?** বানানো হয়েছে, ঠিক আছে।

**Q-41: "Start Service" = En route, "Confirm Arrival" = In progress। ঠিক?** হ্যাঁ। `PATCH /visits/:id/status`: `ASSIGNED → EN_ROUTE → IN_PROGRESS`। `EN_ROUTE` হলে গ্রাহক notification পায় (`TECHNICIAN_EN_ROUTE`)। [কোড]

**Q-42: App-এর লেখা অনুবাদ কে করবে?** ব্যাকএন্ডে স্ক্রিনের লেখা নেই। এটা আপনার/ক্লায়েন্টের সিদ্ধান্ত: কে স্প্যানিশ লিখবে। [সিদ্ধান্ত: owner] ব্যাকএন্ডে `preferredLocale` আছে, তাই ভাষা নির্বাচন চাইলে `PATCH /auth/me` দিয়ে সেভ করা যায়।

**Q-43: FAQ, Terms, Privacy, Contact-এর আসল লেখা কে দেবে?** ক্লায়েন্ট বা তাদের আইনি পরামর্শদাতা। Terms ও Privacy আইনি লেখা, আমরা বানিয়ে দেওয়া ঠিক নয়। [সিদ্ধান্ত: ক্লায়েন্ট] আপাতত placeholder রেখে লঞ্চের আগে বদলান।

---

## B. App / UI

**Q-48: Technician profile-এ "Premium plan" লাইন?** Technician-এর কোনো plan নেই, plan গ্রাহকের। **লাইনটা সরিয়ে** employee code বা job title দেখান (`GET /technician/home` বা profile থেকে)। [সিদ্ধান্ত]

**Q-49: Delete account request-এর পর sign out?** সুপারিশ: **signed in থাকবে**, কারণ অনুরোধ অফিস পর্যালোচনা করে। বার্তা দেখান: "অনুরোধ জমা হয়েছে, অফিস যোগাযোগ করবে।" [সিদ্ধান্ত] তাৎক্ষণিক sign out করলে ব্যবহারকারী ভাববে account মুছে গেছে।

**Q-50: "General technical assistance" = INSPECTION নাকি OTHER?**
- Service request-এর kind: `EQUIPMENT, WATER_QUALITY, CLEANING, EMERGENCY, INSPECTION, OTHER`। [কোড]
- সুপারিশ: **`INSPECTION`**, কারণ এটা পরিদর্শন/সাধারণ পরামর্শ। `OTHER` রাখুন সম্পূর্ণ আলাদা কিছুর জন্য। [সিদ্ধান্ত]

**Q-51: নতুন technician প্রথমবার password কীভাবে?** উত্তর আগের বার্তায় দেওয়া আছে। সংক্ষেপে: **অ্যাপের বিদ্যমান "Forgot password" ফ্লো দিয়েই** (email → ৬ ডিজিট code → নতুন password)। নতুন স্ক্রিন লাগে না। [কোড] ব্যাকএন্ড dev-এর সাথে আলোচনার (D-13) উত্তরও এটাই।

**Q-52: "All Set → Got It"-এ tabs খুলবে নাকি sign in?** সুপারিশ: **tabs (বর্তমান আচরণ)।** Register-এর পর token ইতিমধ্যে সেভ হয়ে signed in থাকে, তাই আবার sign in চাওয়ার দরকার নেই। তবে গ্রাহকের account `PENDING_REVIEW` থাকলে কিছু কাজ 403 `ACCOUNT_PENDING_REVIEW` দেবে, সেই কোড ধরে "যাচাই চলছে" দেখান। [কোড + সিদ্ধান্ত]

**Q-53: দুটো pool থাকলে Home-এ pool switcher কোথায়?** সুপারিশ: Home-এর শীর্ষে pool-এর নামে ছোট dropdown/chip। `GET /pools` সব pool দেয়। [সিদ্ধান্ত: ডিজাইনার]

**Q-54: Equipment checkbox-এর মানে? Status control লাগবে?** Equipment-এর ডেটা: `GET /pools/:poolId/equipment`, `POST/PATCH /equipment`। আমি এখানে "checkbox" মানে কী তা Figma না দেখে বলতে পারছি না। [অনিশ্চিত: ডিজাইনার] ব্যাকএন্ডে equipment-এর status/condition ক্ষেত্র থাকলে সেটা দেখাতে পারেন, না থাকলে checkbox-কে শুধু ফিল্টার/নির্বাচন ধরুন।

**Q-55: Chat-এ শুধু photo পাঠালে "Photo" লেখা থাকবে?** ঠিক আছে, ডিফল্ট থাকুক। [সিদ্ধান্ত]

**Q-56: AI assistant আর Support team: দুটো chat-ই?** হ্যাঁ, দুটোই। ব্যাকএন্ডে AI-তে `POST /conversations/:id/ai-reply` ও human-এ `POST /conversations/:id/handoff` আছে। [কোড] AI সমাধান না করলে handoff দিয়ে অফিসে পাঠানো যায়।

**Q-57: "Water Needs Watching / Attention" ঠিক? History-তে paging?** ব্যাকএন্ডের water status মান: `OK`, `WATCH`, `ATTENTION` (এবং সম্ভবত অন্যান্য)। ডিফল্ট লেখা রাখুন। List endpoint-গুলোতে `page`/`limit` চলে, তাই paging সহজ। [কোড, আংশিক]

**Q-58: Calendar-এ dot নাকি count?** Dot-ই রাখুন। Count দরকার হলে `GET /schedule/calendar` প্রতিদিনের সংখ্যা দেয় (total, done, unassigned)। [কোড]

**Q-59: "Scheduled" badge আর cancel reason ছাড়া ঠিক?** ঠিক। তবে cancel করলে reason পাঠাতে পারেন: `CUSTOMER_REQUESTED, NO_LONGER_NEEDED, RESCHEDULING, OTHER`। [কোড]

---

## D. Discussion

**D-01: Customer দ্বিতীয় pool বা address কীভাবে add করবে?** এটাই সবচেয়ে গুরুত্বপূর্ণ।
- ব্যাকএন্ডে **সম্ভব**: `POST /properties` (customerOrOffice) দিয়ে নতুন ঠিকানা, তারপর `POST /pools` `{propertyId, ...}` দিয়ে নতুন pool। [কোড]
- নতুন pool `PENDING_REVIEW` অবস্থায় শুরু হয়। অফিস approve করলে আবার quote → contract → installation ফ্লো চলে। অর্থাৎ **প্রতিটা pool-এর আলাদা installation ও আলাদা contract।**
- UI-তে: "Add pool" বোতাম → ঠিকানা (প্রয়োজনে নতুন property) → pool তথ্য → "জমা দিন, অফিস যাচাই করবে।"
- ব্যবসায়িক প্রশ্ন (দ্বিতীয় pool-এ ছাড় আছে কি না) ক্লায়েন্টকে জিজ্ঞেস করুন। এখন কোনো ছাড় নেই।

**D-02: Card-এ invoice payment।** Q-03-এর মতো। `payment-intent` + webhook।

**D-03: Repair balance invoice হাতে দেওয়া।** Repair-এ ৫০% আগাম ও ৫০% শেষে। অফিস `POST /invoices` দিয়ে balance invoice বানাতে পারে। [কোড] Test বাকি।

**D-04: Free extra visit হাতে apply।** `GET /pools/:poolId/extra-visit-entitlements`-এ দেখা যায় কতটা বাকি। Extra visit তৈরি হলে বছরের ফ্রি একটা ব্যবহার হয়, নাহলে charge। [কোড]

**D-05: Office customer-এর document add করে।** `POST /documents` (office role)। Type: `MANUAL, WARRANTY, CERTIFICATE, REPORT, CONTRACT, INVOICE, OTHER`। [কোড] আগে `POST /uploads` দিয়ে ফাইল আপলোড করে URL নিন।

**D-06: Office customer-এর হয়ে request খোলে।** `POST /service-requests` office role পারে (`poolId` দিয়ে, গ্রাহক ঠিক হয় pool থেকে)। [কোড]

**D-07: Quote আলাদা করে পাঠানো।** আপনার বক্তব্য: "বানাতে হবে না।" ঠিক। ব্যাকএন্ডে quote-এর ধাপ: `PATCH /quotes/:id/price` (দাম বসানো) এবং `POST /quotes/:id/send` (পাঠানো)। আবার Price-এর সময় `"send": true` দিলে একসাথে হয়। এটা আলাদা বোতাম রাখা বা না রাখা UI-র ইচ্ছা। [কোড]
- "ব্যাকএন্ডকে ছোট প্রশ্ন"-টা আমি দেখিনি। প্রশ্নটা পাঠান, উত্তর দেব।

**D-08: Leads page-এর ৩টা ঘাটতি; "Assignee remove ব্যাকএন্ডে সম্ভব না।"** ঠিক।
- `PATCH /leads/:id` শুধু `assignedTo` **সেট** করতে দেয়। `null` পাঠিয়ে মুছতে দেয় না (validator শুধু id নেয়)। [কোড]
- Assignee বদলানো যাবে, মুছা যাবে না। চাইলে আমি `null` গ্রহণ করার ছোট পরিবর্তন করে দিতে পারি (৫ মিনিটের কাজ)।
- Lead-এর status: `NEW, CONTACTED, CONVERTED, CLOSED`।

**D-09: Customer app-এর খালি স্ক্রিন।** সিদ্ধান্ত হয়েছে। Response-এ খালি array/`null` আসে, তা ধরে empty state দেখান। Pending গ্রাহকের জন্য `ACCOUNT_PENDING_REVIEW` (403) হলে "যাচাই চলছে" বার্তা দেখান।

**D-10: ডিজাইনে আছে কিন্তু ব্যাকএন্ড ডেটা দেয় না (customer app)।** Q-44 আমার সামনে নেই। ঠিক কোন কোন ক্ষেত্র, তার তালিকা দিন, প্রতিটার জন্য বলে দেব ব্যাকএন্ডে আছে কি না বা যোগ করতে হবে কি না।

**D-11: Technician app-এর visit flow ও quick action।** "Chemical বেশি হওয়ার কারণ লেখার input বাকি": ব্যাকএন্ড অতিরিক্ত chemical-কে **pending charge** (`kind: CHEMICAL_EXCESS`) বানায়, অফিস approve করলে গ্রাহকের invoice হয়। কারণ লেখার ঘর কোন field-এ যাবে, সেটা জানালে আমি দেখব ব্যাকএন্ডে জায়গা আছে কি না। [অনিশ্চিত]

**D-12: Technician chat-এর ঘাটতি (Q-46)।** Q-46 সামনে নেই, জানালে বলব।

**D-13: নতুন technician-এর প্রথম password।** Q-51-এর উত্তর।

---

## যা এখনও আমার সিদ্ধান্ত বা তথ্য ছাড়া আটকে আছে

| বিষয় | কে জানাবে |
|---|---|
| Q-44, Q-45, Q-46, Q-47 (তালিকায় নেই) | আপনি/ডেভেলপার |
| Q-06 chemical formula | ক্লায়েন্ট |
| Q-42, Q-43 লেখা ও অনুবাদ | ক্লায়েন্ট |
| Q-07, Q-01 deployed env | যিনি deploy করেছেন |
| Q-54 equipment checkbox | ডিজাইনার |
| Q-11 public contact form endpoint | আপনার সিদ্ধান্ত, তারপর আমি বানাব |

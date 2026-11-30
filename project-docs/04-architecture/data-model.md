# Data model

> Source: `backend_purepool/src/models/*.js` (+ `docs/BUSINESS_RULES.md`). Snapshot: 2026-11-23. The backend team owns these files — this is a read-only summary; re-check the source if it changed.

**Who this is for:** frontend integrators (admin dashboard and customer website) writing TypeScript types. It describes what is *stored*. The HTTP contract is the Postman collection ([`../04-architecture/api-spec.yaml`](../04-architecture/api-spec.yaml), generated). If an example response there disagrees with this page, **the example response wins**. Many endpoints return computed "view" fields on top of the stored shape (see [Gotchas](#gotchas-for-frontend-types)).

Conventions used below:

- **Type** is the Mongoose type: `ObjectId → X` means a reference to model `X` (serialized as a 24-char hex string). `[T]` is an array.
- **Req / default** shows `required` and the schema default. A blank cell means optional with no default.
- Every model gets `createdAt` / `updatedAt` (`timestamps: true`) and has **no `__v`** (`versionKey: false`). Both come from `schema.js`, and the per-model tables leave them out.
- Helpers in `schema.js`: `str()` = trimmed String. `state(values, default)` = String enum. `money` = `Number, min 0, default 0`. `snap` = `Mixed`, default `{}` (free-form object).

---

## 1. Overview

### Model groups (29 models)

| File | Models |
|---|---|
| `accounts.model.js` | User, Signup, TechnicianProfile, Lead, CustomerNote |
| `pools.model.js` | Property, Pool, Equipment, PoolCorrection, Document |
| `catalog.model.js` | Plan, CatalogItem |
| `visits.model.js` | Schedule, Visit, VisitReport |
| `requests.model.js` | ServiceRequest, Incident |
| `sales.model.js` | Quote, Contract |
| `billing.model.js` | Invoice, Payment, ExtraVisitEntitlement, PendingCharge |
| `support.model.js` | Conversation, Message, Notification |
| `admin.model.js` | AuditLog, Setting, Counter |

`models/index.js` re-exports all of them. `docs/ARCHITECTURE.md` gives the same grouping, but its prose leaves out `CustomerNote` and `Counter`.

### Main relationships

There is **no separate Customer, Technician or Staff collection**. Customers, technicians and office staff are all `User` documents, told apart by `role`. `TechnicianProfile` is a 1:1 extension of a technician `User`.

```mermaid
flowchart LR
  User["User (role: CUSTOMER / TECHNICIAN / staff)"]
  TP[TechnicianProfile]
  Property --> |customerId| User
  Pool --> |customerId| User
  Pool --> |propertyId| Property
  Pool --> |primaryTechnicianId| User
  Pool --> |scheduleId| Schedule
  TP --> |userId 1:1| User
  Equipment --> |poolId| Pool
  Quote --> |customerId| User
  Quote --> |poolId| Pool
  Quote --> |planId| Plan
  Quote --> |requestId| ServiceRequest
  Contract --> |quoteId unique| Quote
  Contract --> |poolId| Pool
  Contract --> |planId| Plan
  Contract --> |customerId| User
  Schedule --> |poolId| Pool
  Schedule --> |contractId| Contract
  Schedule --> |technicianId| User
  Visit --> |poolId| Pool
  Visit --> |scheduleId| Schedule
  Visit --> |technicianId| User
  Visit --> |contractId| Contract
  VisitReport --> |visitId 1:1| Visit
  ServiceRequest --> |poolId| Pool
  ServiceRequest --> |visitId| Visit
  Incident --> |poolId| Pool
  Incident --> |visitId| Visit
  Invoice --> |customerId| User
  Invoice --> |contractId| Contract
  Invoice --> |quoteId| Quote
  Payment --> |invoiceId| Invoice
  PendingCharge --> |poolId| Pool
  PendingCharge --> |visitId| Visit
```

The same relationships as a list (every `technicianId`, `customerId`, `assigneeId`, `*By` points to `User`):

- **Property** → Customer (User)
- **Pool** → Customer (User), Property, primary technician (User), Schedule, installation Visit
- **Equipment** → Pool, manual Document, replaced-from Equipment, added-by Visit
- **PoolCorrection** → Pool, Visit, technician / requester / reviewer (User)
- **Document** → optional Customer (User), Pool, Equipment, Contract, Visit
- **Signup** → Customer (User), Pools
- **TechnicianProfile** → User (1:1)
- **Lead** → assignee (User), customer (User) once converted
- **Quote** → Customer, Pool, creator (User), ServiceRequest, Visit, Equipment, CatalogItem (part), Plan, Contract, Invoice
- **Contract** → Customer, Pool, Quote (at most one contract per quote), Plan, installation Visit, Invoice
- **Schedule** → Pool, Plan, Contract, technician (User)
- **Visit** → Pool, Customer, technician (User), Schedule, Quote, ServiceRequest, Incident, Contract, ExtraVisitEntitlement
- **VisitReport** → Visit (1:1), Pool, technician (User). Chemicals and parts → CatalogItem, Quote
- **ServiceRequest** → Customer, Pool, creator (User), technician (User), Visit
- **Incident** → Pool, Customer, ServiceRequest, Visit, reporter / assignee (User)
- **Invoice** → Customer, Pool, Contract, Quote, PendingCharge
- **Payment** → Invoice, Customer
- **ExtraVisitEntitlement** → Pool, Contract, consumed Visits
- **PendingCharge** → Pool, Visit, VisitReport, Contract, Quote, Invoice
- **Conversation** → participants (User), assigned staff (User). **Message** → Conversation, sender (User)
- **Notification** → User, plus a loose `resourceType` + `resourceId` pointer
- **AuditLog** → actor (User), plus a loose `entity` + `entityId` pointer

---

## 2. Accounts — `accounts.model.js`

### User (`User`)

Every person in the system: customers, technicians and office staff.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| name | String | required | |
| email | String | required, **unique** | lowercased, trimmed |
| phone | String | | |
| role | enum | default `CUSTOMER` | see enums |
| accountStatus | enum | default `PENDING_REVIEW` | |
| emailVerified | Boolean | default `false` | |
| preferredLocale | enum `LOCALES` | default `es` | |
| avatarUrl | String | | |
| notificationPreferences | object | | `{ email, push, visitReminders, reports, billing }`, all Boolean, default `true` |
| deletionRequestedAt | Date | | |
| lastLoginAt | Date | | |
| refreshExpiresAt, resetExpiresAt, verificationExpiresAt | Date | | auth bookkeeping |

Hidden fields (`select: false`, never returned, leave them out of your types): `passwordHash`, `refreshHash`, `tokenVersion`, `resetHash`, `resetAttempts`, `verificationHash`, `verificationAttempts`.

Enums:
- `role`: `CUSTOMER`, `TECHNICIAN`, `BACK_OFFICE`, `MANAGER`, `ADMIN`
- `accountStatus`: `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `SUSPENDED`
- `preferredLocale` (`LOCALES` export): `en`, `es`, `fr`, `de`, `nl`

Indexes: `email` unique; `{ role, accountStatus }`.

### Signup (`Signup`)

A customer's sign-up application, reviewed by Back Office ("Sign-ups" screen).

| Field | Type | Req / default | Notes |
|---|---|---|---|
| customerId | ObjectId → User | required | |
| poolIds | [ObjectId → Pool] | | |
| status | enum | default `WAITING` | |
| submittedAt, reviewedAt | Date | | |
| reviewedBy | ObjectId → User | | |
| reason | String | | turn-down reason |
| snapshot | Mixed | default `{}` | |

Enum `status`: `WAITING`, `APPROVED`, `TURNED_DOWN`.

### TechnicianProfile (`TechnicianProfile`)

Technician-specific data (capacity, shifts, leave). 1:1 with a technician `User`.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| userId | ObjectId → User | required, **unique** | the technician's User id |
| employeeCode | String | unique (sparse) | auto `PT-001`, `PT-002`… if not supplied |
| jobTitle | String | | |
| specialties | [String] | | |
| area | String | | |
| startDate | Date | | |
| notes | String | | |
| dailyCapacity | Number | default `8`, min 1, max 30 | |
| assignmentRevision | Number | default `0` | |
| workingDays | [Number] | default `[1,2,3,4,5]` | weekday numbers, see gotchas |
| shiftStart / shiftEnd | String | default `'08:00'` / `'17:00'` | `HH:mm` string |
| leaves | [{ from, to, reason, kind, createdBy → User }] | | |
| removedAt | Date | | |
| baseLocation | { lat, lng } | | |
| lastLocation | { lat, lng, at } | | updated by the technician location heartbeat |
| unavailable | Boolean | default `false` | |
| active | Boolean | default `true` | |

Enum `leaves[].kind`: `SICK`, `HOLIDAY`, `TRAINING`, `OTHER` (no default).

### Lead (`Lead`)

Public "Get a free quote" / "Contact" submissions (`POST /public/leads`).

| Field | Type | Req / default | Notes |
|---|---|---|---|
| name | String | required | |
| email | String | required | lowercased, **not** unique |
| phone, selectedPlanCode, poolLocation, poolSize, message, notes | String | | `poolSize` is free text |
| kind | enum | default `QUOTE` | |
| status | enum | default `NEW` | |
| assignedTo | ObjectId → User | | |
| customerId | ObjectId → User | | set when converted |

Enums:
- `kind`: `QUOTE`, `CONTACT`
- `status`: `NEW`, `CONTACTED`, `CONVERTED`, `CLOSED`

Index: `{ status, createdAt: -1 }`.

### CustomerNote (`CustomerNote`)

Internal back-office notes on the customer page (author + timestamp).

| Field | Type | Req / default |
|---|---|---|
| customerId | ObjectId → User | required |
| authorId | ObjectId → User | required |
| text | String | required |

Index: `{ customerId, createdAt: -1 }`.

---

## 3. Pools — `pools.model.js`

### Property (`Property`)

An address that belongs to a customer. A property can hold several pools.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| customerId | ObjectId → User | required | |
| name | String | required | |
| address | String | required | |
| city, postalCode | String | | |
| location | { lat, lng } | | |
| contacts | [{ userId → User, name, email, permission }] | | `permission` is a free String (no enum) |

Index: `{ customerId }`.

### Pool (`Pool`)

One pool. It is the central entity: visits, quotes, contracts and requests all hang off a pool.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| customerId | ObjectId → User | required | |
| propertyId | ObjectId → Property | required | |
| name | String | required | |
| poolType, shape, waterType | String | | free text, no enum |
| length, width, depth, maxDepth | Number | | unit not stated in the model |
| volumeM3 | Number | | cubic metres |
| equipmentNotes, notes, accessInstructions, locationNotes, surfaceType | String | | |
| photos | [String] | | URLs / upload paths |
| status | enum | default `DRAFT` | record / verification status |
| onboardingStatus | enum | default `DRAFT` | commercial onboarding status |
| primaryTechnicianId | ObjectId → User | | technician **User** id |
| preferredVisitWeekDay | Number | min 0, max 6 | |
| preferredVisitTime | String | default `'09:00'` | |
| scheduleId | ObjectId → Schedule | | |
| maintenanceActive | Boolean | default `false` | |
| maintenanceStartAt, maintenanceEndAt, installationCompletedAt, paymentConfirmedAt | Date | | |
| installationVisitId | ObjectId → Visit | | |
| correctedByTechnician | Boolean | default `false` | |

Enums:
- `status`: `DRAFT`, `PENDING_VERIFICATION`, `VERIFIED`, `ACTIVE`, `ARCHIVED`
- `onboardingStatus`: `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `QUOTED`, `CONTRACTED`, `ACTIVE`

Lifecycle of `onboardingStatus` (BUSINESS_RULES.md › Lifecycle): `pending_review → approved → quoted → contracted → active`. BUSINESS_RULES writes it in lowercase. The stored values are the uppercase enum, and `DRAFT` comes before `PENDING_REVIEW`.

Index: `{ customerId, propertyId }`.

### Equipment (`Equipment`)

A piece of equipment installed on a pool (pump, filter…).

| Field | Type | Req / default | Notes |
|---|---|---|---|
| poolId | ObjectId → Pool | required | |
| type | String | required | free text (catalog has `EQUIPMENT_TYPE` items, but this is not an enum or reference) |
| brand, model, serialNumber | String | | |
| installedAt, warrantyEndsAt, replacedAt | Date | | |
| status | enum | default `ACTIVE` | |
| condition | enum | default `GOOD` | "Condition" column on the customer page |
| manualDocumentId | ObjectId → Document | | |
| replacedFromId | ObjectId → Equipment | | |
| addedByVisitId | ObjectId → Visit | | |
| notes | String | | |

Enums:
- `status`: `ACTIVE`, `REPAIR_NEEDED`, `REPLACED`, `REMOVED`
- `condition`: `GOOD`, `AGEING`, `POOR`

### PoolCorrection (`PoolCorrection`)

A proposed or applied change to pool data ("Pool details to check" screen).

| Field | Type | Req / default | Notes |
|---|---|---|---|
| poolId | ObjectId → Pool | required | |
| visitId | ObjectId → Visit | | |
| technicianId, requestedBy, reviewedBy | ObjectId → User | | |
| source | enum | default `TECHNICIAN` | |
| changes | [{ field: String, oldValue: Mixed, newValue: Mixed }] | | |
| commercialReviewRequired | Boolean | default `false` | |
| currentContractPricingUnchanged | Boolean | default `true` | |
| status | enum | default `APPLIED` | |
| reviewedAt | Date | | |
| reviewNote | String | | |

Enums:
- `source`: `TECHNICIAN`, `CUSTOMER`, `OFFICE`
- `status`: `APPLIED`, `REVIEW_REQUIRED`, `APPROVED`, `REJECTED`

Which fields need review is set by the `commercialPoolCorrectionPolicy` setting. The default list is `poolType`, `shape`, `volumeM3`, `length`, `width`, `depth`, `maxDepth`, `waterType`, `surfaceType`, `address` (`services/shared/policy.js`; BUSINESS_RULES decision #4).

### Document (`Document`)

A file attached to a customer, pool, equipment item, contract or visit.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| customerId | ObjectId → User | | |
| poolId, equipmentId, contractId, visitId | ObjectId → Pool / Equipment / Contract / Visit | | all optional |
| kind | enum | default `OTHER` | |
| title | String | required | |
| url | String | required | |
| mimeType | String | | |
| version | Number | default `1` | |
| uploadedBy | ObjectId → User | | |
| visibility | enum | default `CUSTOMER` | |

Enums:
- `kind`: `MANUAL`, `WARRANTY`, `CERTIFICATE`, `REPORT`, `CONTRACT`, `INVOICE`, `OTHER`
- `visibility`: `CUSTOMER`, `INTERNAL`

Index: `{ customerId, poolId }`.

---

## 4. Catalog — `catalog.model.js`

### Plan (`Plan`)

A maintenance plan sold to customers (public pricing, Settings › Prices and services).

| Field | Type | Req / default | Notes |
|---|---|---|---|
| name | String | required | |
| code | String | required, **unique** | |
| annualPrice | money | default `0` | EUR amount |
| currency | String | default `'EUR'` | |
| description | String | | |
| visitFrequency | enum | default `WEEKLY` | |
| visitsPerYear | Number | default `52`, min 0 | |
| priorityResponse | Boolean | default `false` | |
| inclusions | [String] | | |
| taxRate | Number | default `21`, 0–100 | percent |
| active | Boolean | default `true` | |
| version | Number | default `1` | |

Enum `visitFrequency`: `WEEKLY`, `FORTNIGHTLY`, `CUSTOM`.

### CatalogItem (`CatalogItem`)

One collection for every configurable list: services, parts, chemicals, equipment types and brands, checklist tasks and water ranges. `kind` tells them apart.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| kind | enum | default `SERVICE` | |
| name | String | required | |
| category, sku, unit | String | | |
| unitPrice | money | default `0` | EUR |
| defaultQuantity | Number | | "usual amount" for chemicals (used by the allowance formula) |
| minValue, goodFrom, goodTo, maxValue | Number | | used by `WATER_RANGE` items |
| sortOrder | Number | default `0` | checklist ordering |
| active | Boolean | default `true` | |
| version | Number | default `1` | |
| metadata | Mixed | default `{}` | |

Enum `kind`: `SERVICE`, `PART`, `CHEMICAL`, `EQUIPMENT_TYPE`, `EQUIPMENT_BRAND`, `CHECKLIST_TASK`, `WATER_RANGE`.

---

## 5. Visits — `visits.model.js`

### Schedule (`Schedule`)

A recurring visit rule for a pool. Visits are generated from it.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| poolId | ObjectId → Pool | required | |
| planId | ObjectId → Plan | | |
| contractId | ObjectId → Contract | | |
| technicianId | ObjectId → User | | technician **User** id |
| frequency | enum | default `WEEKLY` | |
| weekDay | Number | min 0, max 6 | |
| startTime | String | | `HH:mm` |
| serviceMinutes | Number | default `60` | |
| startDate, endDate, nextGenerationAt | Date | | |
| active | Boolean | default `true` | |

Enum `frequency`: `WEEKLY`, `FORTNIGHTLY`, `CUSTOM`.

Indexes: `{ poolId, active }`; **unique** `{ poolId, contractId }` where `active: true` and `contractId` is set. So a pool has at most one active schedule per contract.

### Visit (`Visit`)

One job on a date: maintenance, installation, repair, extra visit, emergency or inspection. The back office calls these "jobs".

| Field | Type | Req / default | Notes |
|---|---|---|---|
| poolId | ObjectId → Pool | required | |
| customerId | ObjectId → User | required | |
| technicianId | ObjectId → User | | technician **User** id |
| scheduleId, quoteId, serviceRequestId, incidentId, contractId | ObjectId → Schedule / Quote / ServiceRequest / Incident / Contract | | |
| type | enum | default `MAINTENANCE` | drives business rules |
| status | enum | default `SCHEDULED` | |
| category | enum | no default | "New job" category, display/report grouping only |
| urgency | enum | default `NORMAL` | |
| title, notes, autoAssignReason, cancelReason | String | | |
| scheduledAt | Date | **required** | |
| plannedDurationMinutes | Number | default `60` | |
| enRouteAt, startedAt, completedAt, fieldCompletedAt, installationCompletedAt, lastStatusAt, cancelledAt, autoAssignAttemptedAt | Date | | |
| extraVisitEntitlementId | ObjectId → ExtraVisitEntitlement | | |
| sequence | Number | default `0` | route order |
| assignmentSource | enum | default `MANUAL` | |
| cancelReasonCode | enum | no default | |
| cancelledFromStatus | String | | free String, holds a previous `status` value |
| rescheduledFrom | Date | | |

Enums:
- `type`: `INSTALLATION`, `MAINTENANCE`, `REPAIR`, `EXTRA`, `EMERGENCY`, `INSPECTION`
- `status`: `SCHEDULED`, `ASSIGNED`, `EN_ROUTE`, `IN_PROGRESS`, `SUBMITTED`, `COMPLETED`, `CANCELLED`, `MISSED`
- `category`: `MAINTENANCE`, `CHEMICAL_TREATMENT`, `EQUIPMENT_REPAIR`, `ALGAE_TREATMENT`, `INSPECTION`, `CLEANING`, `INSTALLATION`, `EMERGENCY`, `OTHER`
- `urgency`: `NORMAL`, `URGENT`, `EMERGENCY`
- `assignmentSource`: `PRIMARY`, `MANUAL`, `AUTO`
- `cancelReasonCode`: `CUSTOMER_REQUESTED`, `NO_LONGER_NEEDED`, `RESCHEDULING`, `OTHER`

**Status lifecycle.** BUSINESS_RULES.md › Field work gives `SCHEDULED → ASSIGNED → EN_ROUTE → IN_PROGRESS → SUBMITTED → COMPLETED` (+ CANCELLED / MISSED). The status endpoint enforces this table (`services/visits.service.js` › `visitStatus`):

| From | Allowed next |
|---|---|
| SCHEDULED | ASSIGNED, CANCELLED |
| ASSIGNED | EN_ROUTE, IN_PROGRESS, CANCELLED, MISSED |
| EN_ROUTE | IN_PROGRESS, CANCELLED, MISSED |
| IN_PROGRESS | SUBMITTED, CANCELLED |
| SUBMITTED | COMPLETED |
| COMPLETED / CANCELLED / MISSED | — (terminal) |

Notes from the same function:
- `ASSIGNED` and `SUBMITTED` cannot be set through the status endpoint. Use the assign action and the report submission action.
- Only office users can cancel or complete.
- `ASSIGNED → IN_PROGRESS` (skipping EN_ROUTE) is allowed.
- Report review (`visits.service.js`, `POST /visit-reports/:id/review`) also changes visit status outside this table. Approving sets the visit `SUBMITTED → COMPLETED` and the linked ServiceRequest → `DONE`. Sending back sets the visit `SUBMITTED → IN_PROGRESS`.

Indexes: `{ technicianId, scheduledAt }`; `{ status, scheduledAt }`; **unique** `{ scheduleId, scheduledAt }` when `scheduleId` is set.

### VisitReport (`VisitReport`)

The technician's report for one visit: readings, photos, checklist, chemicals and parts.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| visitId | ObjectId → Visit | required, **unique** | 1:1 with Visit |
| poolId | ObjectId → Pool | required | |
| technicianId | ObjectId → User | required | |
| status | enum | default `DRAFT` | |
| version | Number | default `1` | |
| waterReadings | [{ name, value: Number, unit }] | | |
| beforePhotos / afterPhotos | [{ url, uploadedAt }] | | |
| checklist | [{ task, done: Boolean }] | | |
| chemicals | [{ catalogItemId → CatalogItem, name, quantity, unit, reason, allowanceQuantity, excessReviewStatus }] | | |
| parts | [{ catalogItemId → CatalogItem, name, quantity, unit, quoteId → Quote, quoteRequired (default `true`) }] | | |
| equipmentChanges | [Mixed] | | |
| customerNotes, internalNotes | String | | |
| flags | [{ code, severity, message }] | | all free Strings (no enum) |
| durationMinutes | Number | | |
| submittedAt, approvedAt | Date | | |
| returnReason | String | | |
| returnIssues | [enum] | | send-back reasons |
| approvedBy | ObjectId → User | | |
| history | [{ at, by → User, action, note, snapshot }] | | |

Enums:
- `status`: `DRAFT`, `TO_CHECK`, `SENT_BACK`, `APPROVED`
- `chemicals[].excessReviewStatus`: `INCLUDED`, `PENDING_REVIEW`, `APPROVED`, `WAIVED` (default `INCLUDED`)
- `returnIssues[]`: `NOT_ENOUGH_PHOTOS`, `READINGS_WRONG`, `WORK_NOT_FINISHED`, `VISIT_TOO_SHORT`, `OTHER`

**Status lifecycle** (BUSINESS_RULES.md › Field work): `DRAFT → TO_CHECK → APPROVED`, or `SENT_BACK`, which returns the visit to IN_PROGRESS. The automatic flags are out-of-range readings, fewer than 2 before/after photos, a visit under 30 minutes, readings identical to the previous visit, and chemical excess. The thresholds come from the `reportFlagPolicy` setting.

---

## 6. Requests — `requests.model.js`

### ServiceRequest (`ServiceRequest`)

A customer's request for service ("Requests" screen; customer "Service requests").

| Field | Type | Req / default | Notes |
|---|---|---|---|
| number | String | unique (sparse) | `SR-YYYY-NNNN` |
| customerId | ObjectId → User | required | |
| poolId | ObjectId → Pool | required | |
| createdBy | ObjectId → User | required | |
| kind | enum | default `OTHER` | |
| urgency | enum | default `NORMAL` | |
| description | String | required | |
| attachments | [String] | | |
| status | enum | default `NEW` | |
| technicianId, assignedBy | ObjectId → User | | |
| visitId | ObjectId → Visit | | |
| resolvedAt, assignedAt | Date | | |
| cancelReason | String | | |

Enums:
- `kind`: `EQUIPMENT`, `WATER_QUALITY`, `CLEANING`, `EMERGENCY`, `INSPECTION`, `OTHER`
- `urgency`: `LOW`, `NORMAL`, `HIGH`, `URGENT`, `EMERGENCY`
- `status`: `NEW`, `ASSIGNED`, `IN_PROGRESS`, `DONE`, `CANCELLED`

**Status lifecycle.** The update endpoint enforces this table (`services/requests.service.js` › `updateRequest`):

| From | Allowed next (via update) |
|---|---|
| NEW | CANCELLED |
| ASSIGNED | IN_PROGRESS, CANCELLED |
| IN_PROGRESS | DONE, CANCELLED |
| DONE / CANCELLED | — |

`NEW → ASSIGNED` happens through the assign action, which creates an EXTRA or EMERGENCY job (BUSINESS_RULES › Requests). Report approval sets an `ASSIGNED` / `IN_PROGRESS` request to `DONE` (`visits.service.js` report review; API_IMPLEMENTATION_GUIDE › Main sequences #4). The customer website shows a derived `customerStatus` (`SUBMITTED` / `SCHEDULED` / `IN_PROGRESS` / `COMPLETED`, per API_IMPLEMENTATION_GUIDE). That value is not stored.

Indexes: `{ poolId, status }`; `{ status, createdAt: -1 }`.

### Incident (`Incident`)

A problem or emergency on a pool ("Emergencies" screen).

| Field | Type | Req / default | Notes |
|---|---|---|---|
| poolId | ObjectId → Pool | required | |
| customerId | ObjectId → User | | |
| serviceRequestId | ObjectId → ServiceRequest | | |
| visitId | ObjectId → Visit | | |
| reportedBy | ObjectId → User | required | |
| number | String | unique (sparse) | `EM-YYYY-NNNN` |
| title, type | String | | `type` is free text |
| description | String | required | |
| attachments | [String] | | |
| severity | enum | default `MEDIUM` | |
| status | enum | default `OPEN` | |
| assigneeId | ObjectId → User | | |
| acknowledgedAt, resolvedAt | Date | | |
| resolutionNote | String | | |

Enums:
- `severity`: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`
- `status`: `OPEN`, `ACKNOWLEDGED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`

**Status lifecycle.** The update endpoint enforces this table (`services/requests.service.js` › `updateIncident`):

| From | Allowed next |
|---|---|
| OPEN | ACKNOWLEDGED, ASSIGNED, RESOLVED |
| ACKNOWLEDGED | ASSIGNED, IN_PROGRESS, RESOLVED |
| ASSIGNED | IN_PROGRESS, RESOLVED |
| IN_PROGRESS | RESOLVED |
| RESOLVED | — |

Severity mapping on create (`requests.service.js`):
- The technician app sends `CAUTION` or `CRITICAL`. `CAUTION` is stored as `HIGH` (BUSINESS_RULES: "Caution → HIGH").
- An incident opened from an urgent request is stored as `CRITICAL` if the request urgency is `EMERGENCY`, otherwise `HIGH`.
- `HIGH` or `CRITICAL` and not `RESOLVED` counts as an emergency.

Index: `{ status, severity }`.

---

## 7. Sales — `sales.model.js`

### Quote (`Quote`)

A priced proposal to a customer: installation, repair, extra work or other. It also stores the technician's "Request a quote" details.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| number | String | unique (sparse) | `QT-YYYY-NNNN` |
| customerId | ObjectId → User | required | |
| poolId | ObjectId → Pool | required | |
| createdBy | ObjectId → User | required | |
| requestId | ObjectId → ServiceRequest | | |
| visitId | ObjectId → Visit | | |
| kind | enum | default `INSTALLATION` | |
| status | enum | default `TO_PRICE` | |
| lastReminderAt, cancelledAt, validUntil, proposedStartAt, sentAt, viewedAt, acceptedAt, declinedAt | Date | | |
| reminderCount | Number | default `0` | |
| revision | Number | default `1` | |
| cancelReason, title, customerNote, officeNote, message | String | | |
| category | enum | default `OTHER` | technician request category |
| affectedEquipment | String | | |
| affectedEquipmentId | ObjectId → Equipment | | |
| replacementPart | String | | |
| replacementPartId | ObjectId → CatalogItem | | |
| partQuantity, labourHours | Number | min 0 | |
| urgency | enum | default `CAN_WAIT` | |
| photos | [String] | | |
| items | [{ description, details, quantity, unitPrice, total }] | | line items (named `items`, not `lineItems`) |
| subtotal, taxAmount, total | money | default `0` | EUR |
| taxRate | Number | default `21`, 0–100 | percent |
| currency | String | default `'EUR'` | |
| preferredStartTime | String | | |
| declineReason | enum | no default | |
| declineNote | String | | |
| acceptedBy | ObjectId → User | | |
| acceptedSnapshot | Mixed | default `{}` | |
| acceptanceIp, acceptanceUserAgent | String | | |
| signatureRequired | Boolean | default `false` | |
| repairBillingStatus | enum | default `NOT_APPLICABLE` | |
| planId | ObjectId → Plan | | |
| contractId | ObjectId → Contract | | |
| invoiceId | ObjectId → Invoice | | |

Enums:
- `kind`: `INSTALLATION`, `REPAIR`, `EXTRA`, `OTHER`
- `status`: `TO_PRICE`, `DRAFT`, `SENT`, `ACCEPTED`, `DECLINED`, `EXPIRED`, `CANCELLED`
- `category`: `EQUIPMENT_FAILURE`, `WORN_PART`, `LEAK`, `STRUCTURAL_DAMAGE`, `UPGRADE_RECOMMENDED`, `INSTALLATION`, `OTHER`
- `urgency`: `CAN_WAIT`, `DO_SOON`, `DOING_NOW`
- `declineReason`: `TOO_EXPENSIVE`, `ANOTHER_QUOTE`, `NOT_NEEDED_NOW`, `DISCUSS_FIRST`, `OTHER`
- `repairBillingStatus`: `NOT_APPLICABLE`, `PENDING_CLIENT_POLICY`, `AWAITING_SIGNATURE`, `INVOICED`, `DEPOSIT_INVOICED`, `COMPLETE`

No explicit transition table exists for `status`. The repair flow is described in BUSINESS_RULES decision #5: acceptance → customer signature → 50 % deposit invoice → repair job → balance invoice when the report is approved.

Index: `{ customerId, status }`.

### Contract (`Contract`)

A signed maintenance/installation agreement with a locked price and a 12-month term.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| number | String | unique (sparse) | `CT-YYYY-NNNN` |
| customerId | ObjectId → User | required | |
| poolId | ObjectId → Pool | required | |
| quoteId | ObjectId → Quote | unique when set | at most one contract per quote |
| planId | ObjectId → Plan | | |
| kind | enum | default `INSTALLATION` | |
| status | enum | default `DRAFT` | |
| lockedPrice | money | default `0` | EUR |
| currency | String | default `'EUR'` | |
| termsVersion | String | | |
| termsSnapshot | Mixed | default `{}` | |
| signedBy, createdBy | ObjectId → User | | |
| expectedSignerName, signerName, signerTitle, signatureUrl, signatureIp, notes | String | | |
| signedAt, startsAt, endsAt, paymentConfirmedAt, installationCompletedAt, nextBillingAt, renewalReminderSentAt, expiredAt | Date | | |
| installationVisitId | ObjectId → Visit | | |
| visitsIncluded | Number | | |
| invoiceId | ObjectId → Invoice | | |
| billingCycle | enum | default `ONE_TIME` | |

Enums:
- `kind`: `INSTALLATION`, `RENEWAL`, `OTHER`
- `status`: `DRAFT`, `AWAITING_SIGNATURE`, `SIGNED`, `ACTIVE`, `EXPIRED`, `CANCELLED`
- `billingCycle`: `ONE_TIME`, `ANNUAL`

Lifecycle (narrative only, BUSINESS_RULES.md decision #1 and Lifecycle steps 4–7, with no transition table in code):
1. The customer accepts the quote, which creates the contract with the locked price.
2. The customer signs, which issues the invoice.
3. Payment sets the contract to `ACTIVE`. `startsAt` is the date Back Office set, otherwise the payment date. `endsAt` = `startsAt` + 12 months.
4. Contracts expire automatically.
5. A renewal is a new contract (`kind: RENEWAL`).

Indexes: `{ customerId, poolId }`; `{ status, endsAt }`; unique `{ quoteId }` when it is an ObjectId.

---

## 8. Billing — `billing.model.js`

### Invoice (`Invoice`)

A bill to a customer ("Invoices" screen; customer "Billing").

| Field | Type | Req / default | Notes |
|---|---|---|---|
| number | String | required, **unique** | normally `INV-YYYY-NNNN`, and can be supplied in the request body |
| customerId | ObjectId → User | required | |
| poolId, contractId, quoteId | ObjectId → Pool / Contract / Quote | | |
| kind | enum | default `MANUAL` | |
| status | enum | default `DRAFT` | |
| lineItems | [{ description, details, quantity, unitPrice, total }] | | named `lineItems` (Quote uses `items`) |
| subtotal, taxAmount, total, paidAmount | money | default `0` | EUR |
| currency | String | default `'EUR'` | |
| issuedAt, dueAt, paidAt, nextBillingAt, viewedAt, lastReminderAt, overdueNotifiedAt | Date | | |
| billingCycle | enum | default `ONE_TIME` | |
| installment | enum | default `FULL` | |
| paymentProviderRef, notes | String | | |
| pendingChargeId | ObjectId → PendingCharge | | |
| reminderCount | Number | default `0` | |
| events | [{ type: String, at: Date, by → User, note }] | | payment history timeline. `type` is a free String (`'ISSUED'` is one value the code writes) |

Enums:
- `kind`: `INSTALLATION`, `REPAIR`, `REPAIR_DEPOSIT`, `REPAIR_BALANCE`, `EXTRA`, `RENEWAL`, `MANUAL`
- `status`: `DRAFT`, `ISSUED`, `PAID`, `VOID`
- `billingCycle`: `ONE_TIME`, `ANNUAL`, `MONTHLY`
- `installment`: `FULL`, `DEPOSIT`, `BALANCE`

There is no `OVERDUE` status. "Overdue" and "waiting" are derived from `status` + `dueAt`. List responses add view fields such as `displayStatus`, `daysLate` and `balanceDue` (`billing.service.js`; API_IMPLEMENTATION_GUIDE).

Indexes: `{ customerId, status }`; `{ status, dueAt }`.

### Payment (`Payment`)

One payment attempt or record against an invoice (Stripe or recorded manually).

| Field | Type | Req / default | Notes |
|---|---|---|---|
| invoiceId | ObjectId → Invoice | required | |
| customerId | ObjectId → User | required | |
| provider | enum | default `STRIPE` | |
| providerEventId, providerIntentId | String | unique (sparse) | |
| amount | money | default `0` | copied from `invoice.total`, so EUR major units, not Stripe cents |
| currency | String | **no default** | copied from the invoice |
| status | enum | default `PENDING` | |
| receivedAt | Date | | |
| recordedBy | ObjectId → User | | set for manual "Mark as paid" |

Enums:
- `provider`: `STRIPE`, `MANUAL`
- `status`: `PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED`

### ExtraVisitEntitlement (`ExtraVisitEntitlement`)

Tracks free extra visits per pool per contract year (BUSINESS_RULES decision #2).

| Field | Type | Req / default |
|---|---|---|
| poolId | ObjectId → Pool | required |
| contractId | ObjectId → Contract | required |
| contractYear | Number | default `1`, min 1 |
| freeVisitsAllowed | Number | default `0`, min 0 |
| freeVisitsUsed | Number | default `0`, min 0 |
| consumedVisitIds | [ObjectId → Visit] | |

Index: **unique** `{ poolId, contractId, contractYear }`.

### PendingCharge (`PendingCharge`)

An extra cost waiting for Back Office review: chemical excess or an extra visit beyond the free allowance.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| poolId | ObjectId → Pool | required | |
| visitId, reportId, contractId, quoteId, invoiceId | ObjectId → Visit / VisitReport / Contract / Quote / Invoice | | |
| kind | enum | default `OTHER` | |
| status | enum | default `PENDING_REVIEW` | |
| quantity, allowance | Number | | |
| amount | Number | min 0, **no default** (not the `money` helper) | EUR |
| unit, reason, notes | String | | |
| evidence | [String] | | |
| reviewedBy | ObjectId → User | | |
| reviewedAt | Date | | |

Enums:
- `kind`: `CHEMICAL_EXCESS`, `EXTRA_VISIT`, `OTHER`
- `status`: `PENDING_REVIEW`, `APPROVED_FOR_QUOTE`, `WAIVED`, `QUOTED`, `INVOICED`

Lifecycle (`services/billing.service.js` › `reviewPendingCharge` / `invoicePendingCharge`; BUSINESS_RULES decision #3):
- Review is allowed only from `PENDING_REVIEW`. Rejecting sets `WAIVED`. Approving sets `APPROVED_FOR_QUOTE`, and when the charge is billable the code immediately creates an `EXTRA` invoice and sets `INVOICED`.
- A charge left in `APPROVED_FOR_QUOTE` can be invoiced later through `POST /pending-charges/:id/invoice`.
- No code path writes `QUOTED`.

Index: `{ poolId, status }`.

---

## 9. Support — `support.model.js`

### Conversation (`Conversation`)

A chat thread: direct, group, customer support or AI support.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| kind | enum | default `DIRECT` | |
| name | String | | group name |
| participants | [ObjectId → User] | | |
| status | enum | default `OPEN` | |
| handledBy | enum | default `HUMAN` | |
| assignedStaffId | ObjectId → User | | |
| lastMessageAt | Date | | |

Enums:
- `kind`: `DIRECT`, `GROUP`, `CUSTOMER_SUPPORT`, `AI_SUPPORT`
- `status`: `OPEN`, `CLOSED`
- `handledBy`: `AI`, `HUMAN`

The admin Messages list groups conversations into sections `TECHNICIANS` / `GROUPS` / `CUSTOMER_CHATS` (API_IMPLEMENTATION_GUIDE). The sections are computed in the response, not stored.

### Message (`Message`)

One message in a conversation.

| Field | Type | Req / default |
|---|---|---|
| conversationId | ObjectId → Conversation | required |
| senderId | ObjectId → User | |
| source | enum | default `HUMAN` |
| text | String | required |
| attachments | [String] | |
| readBy | [ObjectId → User] | |

Enum `source`: `HUMAN`, `AI`, `SYSTEM`.

Index: `{ conversationId, createdAt: 1 }`.

### Notification (`Notification`)

An in-app notification for one user.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| userId | ObjectId → User | required | |
| kind | String | required | free String, no enum (e.g. `PAYMENT_FAILED` is written by billing) |
| title | String | required | |
| body | String | | |
| resourceType | String | | model name, e.g. `Incident` |
| resourceId | ObjectId | | no `ref` |
| readAt | Date | | unread = missing |

Index: `{ userId, createdAt: -1 }`.

---

## 10. Admin — `admin.model.js`

### AuditLog (`AuditLog`)

A record of who changed what.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| actorId | ObjectId → User | | |
| action | String | required | e.g. `INCIDENT_UPDATE`, `SETTING_UPDATE` (free String) |
| entity | String | required | model name |
| entityId | ObjectId | | no `ref` |
| before, after, metadata | Mixed | default `{}` | |

Index: `{ entity, entityId, createdAt: -1 }`.

### Setting (`Setting`)

A key/value store for business policies (`GET /settings/policies`, `PUT /settings/:key`, ADMIN only).

| Field | Type | Req / default |
|---|---|---|
| key | String | required, **unique** |
| value | Mixed | default `{}` |
| updatedBy | ObjectId → User | |

Known keys, with defaults in `services/shared/policy.js` › `POLICY_DEFAULTS`. Stored values are merged over these defaults:
- `repairBillingPolicy`
- `complimentaryExtraVisitPolicy`
- `chemicalAllowancePolicy`
- `commercialPoolCorrectionPolicy`
- `reportFlagPolicy`
- `labourRate` (`{ hourlyRateEUR }`)
- `quoteDefaults` (`validDays`, `taxRate`, `minTechnicianPhotos`)
- `invoiceDefaults` (`dueDays`, `taxRate`)
- `contractDefaults` (`renewalReminderDays`, `endingSoonDays`)

### Counter (`Counter`)

Atomic sequences for human-readable numbers. This is internal and never shown on a screen.

| Field | Type | Req / default | Notes |
|---|---|---|---|
| _id | **String** | required | e.g. `INV-2026`, or `PT` for employee codes |
| seq | Number | default `0` | |

---

## 11. Gotchas for frontend types

1. **Technician ids: User id vs profile id.**
   - Every `technicianId`, `primaryTechnicianId`, `assigneeId` and `*By` field in the models holds a **User `_id`**. The assign and new-job endpoints also expect a User id in `body.technicianId`, because they check `User.exists({ _id, role: 'TECHNICIAN' })`.
   - The `/technicians/:id` endpoints look up `TechnicianProfile.findById`, so their `:id` is the **TechnicianProfile `_id`**. Use `profile.userId` to get from a profile to the user.
   - Keep the two in separately named fields in your types.
2. **One collection for all people.** Customers, technicians and staff are all `User` documents. `role` is stored **uppercase** (`CUSTOMER`, `TECHNICIAN`, `BACK_OFFICE`, `MANAGER`, `ADMIN`), so compare against uppercase values.
3. **Ids are strings in JSON.** ObjectIds serialize as 24-char hex strings. No model defines a `toJSON` transform or `id` virtual, so raw documents carry `_id`. Some service view functions also return `id`. Check the endpoint's example response before choosing `_id` or `id`. `Counter._id` is a plain string.
4. **Sub-document arrays have their own `_id`.** This covers `lineItems`, `items`, `events`, `leaves`, `contacts`, `changes`, `history`, `flags`, `waterReadings`, `chemicals`, `parts` and the like, which is Mongoose's default.
5. **No `__v`**, and every model has `createdAt` / `updatedAt` (ISO date strings in JSON).
6. **Money is EUR in major units** (e.g. `123.45`), rounded to 2 decimals in services.
   - `currency` defaults to `'EUR'` on Plan, Quote, Contract and Invoice. `Payment.currency` has no default; it is copied from the invoice.
   - Only the Stripe call multiplies by 100 (cents).
   - `taxRate` is a percent (default `21`) on Plan and Quote. Invoice has **no `taxRate`** field, only `taxAmount`.
   - `PendingCharge.amount` has no default, so it can be missing.
7. **Line items differ by model.** Quote uses `items[]` and Invoice uses `lineItems[]`. Both have the same element shape `{ description, details, quantity, unitPrice, total }`, with plain Numbers (no min/default).
8. **Human-readable numbers** (`services/shared/sequence.js`):
   - Format `PREFIX-YYYY-NNNN`, with a yearly counter keyed on the **UTC** year and padded to 4 digits. Prefixes: `INV-` (Invoice), `QT-` (Quote), `CT-` (Contract), `SR-` (ServiceRequest), `EM-` (Incident).
   - Technician `employeeCode` is `PT-NNN` (3 digits, never resets) and can also be set manually (max 40 chars).
   - `Invoice.number` can be supplied in the request body. `GET /invoices/next-number` only previews the number and does not reserve it. Treat numbers as opaque strings and don't parse them.
   - Quote, Contract, ServiceRequest and Incident `number` are sparse-unique and optional in the schema, so type them as optional.
9. **Same field name, different enum per model.** Use per-model TS union types, never a shared `Status`, `Urgency` or `Kind`.
   - `urgency` has three different value sets: ServiceRequest `LOW…EMERGENCY`, Visit `NORMAL/URGENT/EMERGENCY`, Quote `CAN_WAIT/DO_SOON/DOING_NOW`.
   - `billingCycle` is `ONE_TIME/ANNUAL/MONTHLY` on Invoice but `ONE_TIME/ANNUAL` on Contract.
   - Visit has both `type` (business rules) and `category` (display).
   - Pool has both `status` and `onboardingStatus`.
10. **Request values can differ from stored values.** Incident create accepts `severity: 'CAUTION'` but stores `HIGH`.
11. **Enums with no default** (`Visit.category`, `Visit.cancelReasonCode`, `Quote.declineReason`, `TechnicianProfile.leaves[].kind`) may be absent. Type them as optional.
12. **Weekdays.**
    - `Schedule.weekDay`, `Pool.preferredVisitWeekDay` and `TechnicianProfile.workingDays` use JS `getUTCDay()` numbering: **0 = Sunday … 6 = Saturday**. The default working days `[1..5]` are Mon–Fri.
    - One technician view converts to Monday = 0 internally (`auth.service.js`).
    - Time-of-day fields (`shiftStart`, `shiftEnd`, `startTime`, `preferredVisitTime`, `preferredStartTime`) are `HH:mm` strings with no timezone in the model.
13. **Dates are stored as UTC** `Date`s and arrive as ISO strings. Convert them for display.
14. **Upload URLs.** `photos`, `attachments`, `avatarUrl`, `Document.url` and report photo `url`s hold whatever `POST /uploads` returned. With Cloudinary storage that is an absolute `https` URL. In local/dev storage it is a server-relative path `/uploads/<uuid>.<ext>` (`support.service.js` › `storeUploads`). Handle both.
15. **Hidden User fields** (`passwordHash`, `refreshHash`, `tokenVersion`, `reset*`/`verification*` hashes and attempt counters) are `select: false` and never returned.
16. **Responses add computed fields on top of these shapes.** Examples are `balanceDue`, `displayStatus`, `daysLate` (invoices), `customerStatus` (requests), `isEmergency` (incidents), `daysLeft` (contracts/quotes), `meta.counts` (lists), and a response envelope `{ success, data, meta? }`. Take those from the API spec examples, not from this page.

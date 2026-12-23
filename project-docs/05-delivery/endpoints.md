# Endpoint inventory

> **Generated** by `project-docs/scripts/gen_contract.py` from `Pure Pool API.postman_collection.json`. Do not edit by hand: change the `TAGS` map in the script and re-run it.

Paths are relative to `{{baseUrl}}/api/v1`. Consumer: **ADMIN** = Back Office dashboard, **WEB** = customer website, **BOTH**, **TECH** = technician-app only (never wired in the web apps). `?` = no screen confirmed yet; settle it when the phase starts. Tags come from the backend's screen guide and were cross-checked against the route `authorize(...)` guards.

**181 endpoints**: ADMIN 101, WEB 30, BOTH 39, TECH 11. 13 still need a screen confirmed.

App (mobile, [ADR-0007](../04-architecture/adr/0007-mobile-apps-join-the-integration.md)): **CA** = customer app (`purepool_main_app`), **TA** = technician app (`purepool_technician_app`), **CA+TA** = both, `?` = waiting on a decision (D-01 extra pool, Q-39 location); missing app screens are built (ADR-0007 amendment). Blank = no app uses it. Set in the `APPS` map of the script.

**App usage**: CA 55, TA 37 (5 waiting on a decision).

## 01 · Authentication (10): task [tasks/01-authentication.md](tasks/01-authentication.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| WEB | CA | POST | `/auth/register` (no auth) | Register Customer |  | name, email, password |
| BOTH | CA+TA | POST | `/auth/login` (no auth) | Sign In |  | email, password |
| BOTH | CA+TA | POST | `/auth/refresh` (no auth) | Refresh Session |  | refreshToken |
| BOTH | CA+TA | POST | `/auth/logout` | Sign Out |  |  |
| BOTH | CA+TA | POST | `/auth/forgot-password` (no auth) | Request Password Reset |  | email |
| BOTH | CA+TA | POST | `/auth/reset-password` (no auth) | Reset Password |  | resetToken, newPassword |
| WEB | CA | POST | `/auth/verify-email` (no auth) | Verify Email |  | email, code |
| WEB | CA | POST | `/auth/resend-verification` (no auth) | Resend Verification Code |  | email |
| BOTH | CA+TA | POST | `/auth/verify-reset-code` (no auth) | Verify Password Reset Code |  | email, code |
| WEB |  | GET | `/public/plans` (no auth) | List Public Plans |  |  |

## 02 · User (12): task [tasks/02-user.md](tasks/02-user.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| BOTH | CA+TA | GET | `/auth/me` | Get My Profile |  |  |
| BOTH | CA+TA | PATCH | `/auth/me` | Update My Profile |  | name, preferredLocale |
| BOTH | CA+TA | POST | `/auth/change-password` | Change My Password |  | currentPassword, newPassword |
| WEB? |  | POST | `/auth/request-verification` | Request Email Verification |  |  |
| WEB | CA+TA | GET | `/notifications` | List My Notifications |  |  |
| WEB | CA+TA | PATCH | `/notifications/{{notificationId}}/read` | Mark Notification as Read |  |  |
| BOTH | CA+TA | POST | `/uploads` | Upload Files |  | multipart: files, poolId |
| WEB? | CA+TA | POST | `/auth/me/deletion-request` | Request Account Deletion |  |  |
| WEB | CA+TA | GET | `/notifications/unread-count` | Count Unread Notifications |  |  |
| WEB | CA+TA | POST | `/notifications/read-all` | Mark All Notifications as Read |  |  |
| WEB | CA | GET | `/onboarding` | Get My Onboarding Status |  |  |
| WEB | CA | POST | `/onboarding/pool` | Save Pool Registration |  | location, specifications, shape, photos, equipmentNotes, submit |

## 03 · Catalog (16): task [tasks/03-catalog.md](tasks/03-catalog.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| BOTH | CA | GET | `/plans` | List Plans |  |  |
| ADMIN |  | POST | `/plans` | Create Plan |  | name, code, annualPrice, visitsPerYear |
| ADMIN |  | PATCH | `/plans/{{planId}}` | Update Plan |  | active |
| ADMIN |  | GET | `/catalog` | List Catalog Items |  |  |
| ADMIN |  | POST | `/catalog` | Create Catalog Item |  | kind, name |
| ADMIN |  | PATCH | `/catalog/{{catalogItemId}}` | Update Catalog Item |  | active |
| TECH | TA | GET | `/catalog/field` | Get Technician App Catalog |  |  |
| ADMIN |  | GET | `/water-ranges` | List Water Ranges |  |  |
| ADMIN |  | PUT | `/catalog/order` | Reorder Catalog Items |  | ids |
| ADMIN |  | DELETE | `/catalog/{{catalogItemId}}` | Delete Unused Catalog Item |  |  |
| ADMIN |  | GET | `/stock-items` | List Stock Items |  |  |
| ADMIN |  | POST | `/stock-items` | Create Stock Item |  | name, sku |
| ADMIN |  | PATCH | `/stock-items/{{stockItemId}}` | Update Stock Item |  | active |
| ADMIN |  | POST | `/stock-items/{{stockItemId}}/movements` | Record Stock Movement |  | type, quantity, unitCost, note |
| ADMIN |  | GET | `/stock-movements` | List Stock Movements |  |  |
| ADMIN |  | GET | `/costs/summary` | Cost Summary |  |  |

## 04 · Customers (20): task [tasks/04-customers.md](tasks/04-customers.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| ADMIN |  | GET | `/customers` | List Customers | Accounts |  |
| ADMIN |  | GET | `/customers/{{customerId}}` | Get Customer Details | Accounts |  |
| ADMIN |  | GET | `/signups` | List Signup Applications | Accounts |  |
| ADMIN |  | POST | `/signups/{{signupId}}/review` | Review Signup Application | Accounts | approve |
| ADMIN |  | GET | `/search` | Search Back Office | Accounts | query: q |
| ADMIN |  | GET | `/signups/{{signupId}}` | Get Signup Application | Accounts |  |
| ADMIN |  | PATCH | `/customers/{{customerId}}/status` | Block or Unblock Customer | Accounts | accountStatus, reason |
| ADMIN |  | DELETE | `/customers/{{customerId}}` | Delete Customer Account | Accounts |  |
| ADMIN |  | GET | `/customers/{{customerId}}/notes` | List Customer Notes | Accounts |  |
| ADMIN |  | POST | `/customers/{{customerId}}/notes` | Add Customer Note | Accounts | text |
| ADMIN |  | POST | `/customers/{{customerId}}/password` | Set Customer Password | Accounts | password |
| WEB? | CA? | POST | `/properties` | Create Property | Properties | name, address |
| WEB? |  | GET | `/properties` | List Properties | Properties |  |
| WEB | CA? | PATCH | `/properties/{{propertyId}}` | Update Property Address | Properties | address, city, postalCode |
| WEB |  | POST | `/public/leads` (no auth) | Submit Public Inquiry | Leads | name, email, kind, message |
| ADMIN? |  | GET | `/leads` | List Leads | Leads |  |
| ADMIN? |  | PATCH | `/leads/{{leadId}}` | Update Lead | Leads | status |
| ADMIN |  | POST | `/leads` | Add Lead | Leads | name, email, phone, poolLocation, notes |
| ADMIN |  | GET | `/leads/export` | Export Leads | Leads |  |
| ADMIN |  | POST | `/leads/import` | Import Leads | Leads | multipart: file |

## 05 · Team (14): task [tasks/05-team.md](tasks/05-team.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| ADMIN |  | POST | `/staff/accept-invite` (no auth) | Accept Staff Invitation | Staff | token, password |
| ADMIN |  | GET | `/staff` | List Office Staff | Staff |  |
| ADMIN |  | POST | `/staff/invite` | Invite Office Staff | Staff | name, email, role |
| ADMIN |  | PATCH | `/staff/{{staffId}}` | Update Office Staff | Staff | accountStatus |
| ADMIN |  | GET | `/technicians` | List Technicians | Technicians |  |
| ADMIN |  | POST | `/technicians` | Create Technician | Technicians | name, email, password, phone, jobTitle, area, specialties, dailyCapacity, workingDays, shiftStart, shiftEnd, baseLocation |
| ADMIN |  | PATCH | `/technicians/{{technicianProfileId}}` | Update Technician Profile | Technicians | dailyCapacity, workingDays, shiftStart, shiftEnd |
| ADMIN |  | GET | `/technicians/{{technicianProfileId}}` | Get Technician Details | Technicians |  |
| TECH | TA | GET | `/technician/home` | Get Technician Home | Technicians |  |
| TECH | TA? | POST | `/technician/location` | Share Technician Location | Technicians | lat, lng |
| ADMIN |  | GET | `/technicians/{{technicianProfileId}}/availability-impact` | Check Availability Impact | Technicians | query: from, to |
| ADMIN |  | POST | `/technicians/{{technicianProfileId}}/unavailability` | Mark Technician Not Available | Technicians | from, to, kind, reason, action |
| ADMIN |  | DELETE | `/technicians/{{technicianProfileId}}/unavailability` | Mark Technician Available | Technicians |  |
| ADMIN |  | POST | `/technicians/{{technicianProfileId}}/remove` | Remove Technician from Team | Technicians | action |

## 06 · Pools (15): task [tasks/06-pools.md](tasks/06-pools.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| WEB? | CA? | POST | `/pools` | Create Pool | Pool Details | propertyId, name, poolType, volumeM3 |
| BOTH | CA+TA | GET | `/pools` | List Pools | Pool Details |  |
| BOTH | CA | GET | `/pools/{{poolId}}` | Get Pool Details | Pool Details |  |
| BOTH | CA? | PATCH | `/pools/{{poolId}}` | Update Pool | Pool Details | name |
| BOTH | CA | GET | `/pools/{{poolId}}/water` | Get Pool Water Condition | Pool Details |  |
| WEB | CA | PUT | `/pools/{{poolId}}/visit-slot` | Set Weekly Visit Slot | Pool Details | weekDay, startTime |
| BOTH | CA | GET | `/pools/{{poolId}}/equipment` | List Pool Equipment | Equipment |  |
| ADMIN? | TA | POST | `/equipment` | Add Pool Equipment | Equipment | poolId, type, brand |
| ADMIN? | TA | PATCH | `/equipment/{{equipmentId}}` | Update Pool Equipment | Equipment | status, notes |
| TECH | TA | POST | `/equipment/{{equipmentId}}/replace` | Replace Pool Equipment | Equipment | brand, model, serialNumber, warrantyYears |
| TECH | TA | POST | `/pools/{{poolId}}/corrections` | Submit Pool Correction | Corrections | visitId, changes |
| ADMIN |  | POST | `/pool-corrections/{{correctionId}}/review` | Review Pool Correction | Corrections | approve, priceAdjustment |
| ADMIN |  | GET | `/pool-corrections` | List Pool Corrections | Corrections |  |
| WEB | CA | GET | `/documents` | List Documents | Documents |  |
| ADMIN? |  | POST | `/documents` | Create Document Record | Documents | poolId, kind, title, url, visibility |

## 07 · Sales (23): task [tasks/07-sales.md](tasks/07-sales.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| BOTH | CA | GET | `/quotes` | List Quotes | Quotes |  |
| TECH | TA | POST | `/quotes` | Request Quote | Quotes | poolId, category, affectedEquipment, replacementPartId, partQuantity, labourHours, urgency, photos, customerNote, officeNote |
| BOTH | CA | GET | `/quotes/{{quoteId}}` | Get Quote Details | Quotes |  |
| ADMIN |  | PATCH | `/quotes/{{quoteId}}/price` | Price Quote | Quotes | items, validForDays, proposedStartAt, preferredStartTime, message, send |
| ADMIN |  | POST | `/quotes/{{quoteId}}/send` | Send Quote to Customer | Quotes |  |
| WEB | CA | POST | `/quotes/{{quoteId}}/respond` | Accept or Decline Quote | Quotes | accept |
| WEB | CA | POST | `/quotes/{{quoteId}}/repair-sign` | Sign Accepted Repair Quote | Quotes | agree, signerName |
| ADMIN |  | POST | `/quotes/{{quoteId}}/repair-balance` | Issue Repair Balance Invoice | Quotes | repairVisitId |
| WEB | CA | POST | `/quotes/{{quoteId}}/reopen` | Reopen Declined Quote | Quotes |  |
| BOTH | CA | GET | `/quotes/{{quoteId}}/pdf` | Download Quote PDF | Quotes |  |
| ADMIN |  | POST | `/quotes/{{quoteId}}/remind` | Send Quote Reminder | Quotes |  |
| ADMIN |  | POST | `/quotes/{{quoteId}}/revise` | Change and Resend Quote | Quotes |  |
| ADMIN |  | POST | `/quotes/{{quoteId}}/cancel` | Cancel Quote | Quotes | reason |
| ADMIN |  | POST | `/quotes/{{quoteId}}/share` | Share Quote Link | Quotes |  |
| WEB |  | GET | `/quote-links/{{quoteShareToken}}` (no auth) | View Shared Quote | Quotes |  |
| WEB |  | GET | `/quote-links/{{quoteShareToken}}/pdf` (no auth) | Download Shared Quote PDF | Quotes |  |
| BOTH | CA | GET | `/contracts` | List Contracts | Contracts |  |
| BOTH | CA | GET | `/contracts/{{contractId}}` | Get Contract Details | Contracts |  |
| ADMIN |  | PATCH | `/contracts/{{contractId}}` | Update Contract Term | Contracts | startsAt, notes |
| WEB | CA | POST | `/contracts/{{contractId}}/sign` | Sign Contract | Contracts | agree, signerName, signerTitle |
| ADMIN |  | POST | `/contracts/renewals` | Create Renewal Contract | Contracts | previousContractId, total, visitsIncluded |
| ADMIN |  | POST | `/contracts` | Create Contract | Contracts | customerId, poolId, planId, signerName, signerTitle, notes |
| BOTH | CA | GET | `/contracts/{{contractId}}/pdf` | Download Contract PDF | Contracts |  |

## 08 · Billing (17): task [tasks/08-billing.md](tasks/08-billing.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| BOTH | CA | GET | `/invoices` | List Invoices | Invoices |  |
| BOTH | CA | GET | `/invoices/{{invoiceId}}` | Get Invoice Details | Invoices |  |
| ADMIN |  | POST | `/invoices` | Create Manual Invoice | Invoices | customerId, poolId, kind, status, items, notes |
| ADMIN |  | POST | `/invoices/{{invoiceId}}/manual-payment` | Record Received Offline Payment | Invoices |  |
| WEB | CA | POST | `/invoices/{{invoiceId}}/payment-intent` | Create Stripe Payment Intent | Invoices |  |
| ADMIN |  | GET | `/invoices/summary` | Get Invoice Summary | Invoices |  |
| ADMIN |  | GET | `/invoices/next-number` | Preview Next Invoice Number | Invoices |  |
| ADMIN |  | POST | `/invoices/{{invoiceId}}/issue` | Send Draft Invoice | Invoices |  |
| ADMIN |  | POST | `/invoices/{{invoiceId}}/remind` | Send Payment Reminder | Invoices |  |
| ADMIN |  | POST | `/invoices/{{invoiceId}}/void` | Void Invoice | Invoices | reason |
| BOTH | CA | GET | `/invoices/{{invoiceId}}/pdf` | Download Invoice PDF | Invoices |  |
| ADMIN |  | GET | `/pending-charges` | List Pending Charges | Pending Charges |  |
| ADMIN |  | POST | `/pending-charges` | Add Charge (office) | Pending Charges | requestId, description, quantity, unitPrice, notes, invoiceNow |
| ADMIN |  | POST | `/pending-charges/{{pendingChargeId}}/review` | Review Pending Charge | Pending Charges | approve, amount, notes |
| ADMIN |  | POST | `/pending-charges/{{pendingChargeId}}/invoice` | Invoice Approved Charge | Pending Charges | amount |
| ADMIN? |  | GET | `/pools/{{poolId}}/extra-visit-entitlements` | Get Pool Extra Visit Allowance | Extra Visit Allowance |  |
| ADMIN? |  | POST | `/visits/{{visitId}}/complimentary-entitlement` | Record Completed Extra Visit Allowance | Extra Visit Allowance |  |

## 09 · Field Operations (24): task [tasks/09-field-operations.md](tasks/09-field-operations.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| BOTH | TA | GET | `/visits` | List Visits | Visits |  |
| ADMIN |  | POST | `/visits` | Create Visit | Visits | poolId, category, urgency, title, scheduledAt, autoAssign, notes |
| ADMIN |  | POST | `/visits/{{visitId}}/assign` | Assign Visit to Technician | Visits | technicianId |
| ADMIN |  | POST | `/visits/auto-assign` | Auto-assign Visits | Visits | date |
| ADMIN | TA | PATCH | `/visits/{{visitId}}/status` | Update Visit Status | Visits | status |
| TECH | TA | POST | `/visits/{{visitId}}/complete-installation` | Complete Physical Installation | Visits |  |
| TECH | TA | GET | `/routes/{{technicianId}}` | Get Technician Route | Visits |  |
| ADMIN | TA | GET | `/visits/{{visitId}}` | Get Visit Details | Visits |  |
| ADMIN |  | GET | `/visits/technician-suggestions` | Suggest Technicians | Visits | query: visitId |
| ADMIN |  | GET | `/schedule/board` | Get Schedule Board | Visits | query: date |
| ADMIN | TA | GET | `/schedule/calendar` | Get Schedule Calendar | Visits | query: from |
| ADMIN |  | PATCH | `/visits/{{visitId}}/reschedule` | Change Visit Time | Visits | scheduledAt, force |
| ADMIN |  | POST | `/visits/{{visitId}}/restore` | Undo Visit Cancellation | Visits |  |
| ADMIN |  | POST | `/visits/{{visitId}}/replan` | Visit Could Not Go Ahead | Visits | reasonCode, reason, technicianId |
| ADMIN |  | GET | `/schedules` | List Schedules | Schedules |  |
| ADMIN |  | POST | `/schedules` | Create Maintenance Schedule | Schedules | poolId, contractId, frequency, weekDay, startTime |
| ADMIN |  | POST | `/schedules/{{scheduleId}}/generate` | Generate Scheduled Visits | Schedules | horizonDays |
| TECH | TA | POST | `/visits/{{visitId}}/report` | Submit Visit Report | Reports | waterReadings, beforePhotos, afterPhotos, checklist, customerNotes |
| BOTH | CA | GET | `/visit-reports` | List Visit Reports | Reports |  |
| BOTH | CA | GET | `/visit-reports/{{reportId}}` | Get Visit Report Details | Reports |  |
| BOTH | CA | GET | `/visit-reports/{{reportId}}/pdf` | Download Visit Report PDF | Reports |  |
| ADMIN |  | POST | `/visit-reports` | Create Report from Office | Reports | visitId, beforePhotos, afterPhotos, customerNotes |
| ADMIN |  | POST | `/visit-reports/{{reportId}}/review` | Approve or Return Visit Report | Reports | approve |
| TECH | TA | PUT | `/visits/{{visitId}}/report/draft` | Save Visit Report Draft | Reports | beforePhotos, waterReadings, checklist |

## 10 · Service Requests (16): task [tasks/10-service-requests.md](tasks/10-service-requests.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| WEB | CA | POST | `/service-requests` | Create Service Request | Requests | poolId, kind, urgency, description, attachments |
| BOTH | CA | GET | `/service-requests` | List Service Requests | Requests |  |
| ADMIN |  | POST | `/service-requests/{{serviceRequestId}}/assign` | Assign Service Request | Requests | technicianId, scheduledAt |
| ADMIN |  | PATCH | `/service-requests/{{serviceRequestId}}/status` | Update Service Request Status | Requests | status |
| BOTH | CA | GET | `/service-requests/{{serviceRequestId}}` | Get Service Request | Requests |  |
| WEB | CA | POST | `/service-requests/{{serviceRequestId}}/cancel` | Cancel My Service Request | Requests | reason |
| ADMIN |  | POST | `/service-requests/{{serviceRequestId}}/unassign` | Cancel Request Assignment | Requests | reason |
| ADMIN |  | GET | `/incidents` | List Incidents | Incidents |  |
| ADMIN |  | PATCH | `/incidents/{{incidentId}}` | Update Incident Status | Incidents | status |
| TECH | TA | POST | `/incidents` | Report Incident | Incidents | poolId, severity, type, description, attachments |
| ADMIN |  | GET | `/incidents/{{incidentId}}` | Get Incident Details | Incidents |  |
| ADMIN |  | POST | `/incidents/{{incidentId}}/dispatch` | Send Technician to Incident | Incidents | technicianId |
| BOTH |  | GET | `/warranty-claims` | List Warranty Claims | Warranty |  |
| BOTH |  | POST | `/warranty-claims` | Open Warranty Claim | Warranty | poolId, equipmentId, description, photos |
| BOTH |  | GET | `/warranty-claims/{{warrantyClaimId}}` | Warranty Claim Details | Warranty |  |
| ADMIN |  | PATCH | `/warranty-claims/{{warrantyClaimId}}` | Decide Warranty Claim (office) | Warranty | status, note |

## 11 · Support & AI (8): task [tasks/11-support-ai.md](tasks/11-support-ai.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| BOTH | CA | POST | `/conversations` | Create Support Conversation |  | kind, participants |
| BOTH | TA | GET | `/conversations` | List Conversations |  |  |
| BOTH | TA | GET | `/conversations/{{conversationId}}/messages` | List Conversation Messages |  |  |
| BOTH | TA | POST | `/conversations/{{conversationId}}/messages` | Send Conversation Message |  | text |
| WEB | CA | POST | `/conversations/{{conversationId}}/ai-reply` | Ask AI Support |  | text |
| WEB | CA | POST | `/conversations/{{conversationId}}/handoff` | Request Human Support Handoff |  |  |
| ADMIN |  | PATCH | `/conversations/{{conversationId}}` | Update Group Conversation |  | name, addParticipants |
| BOTH | TA | POST | `/conversations/{{conversationId}}/read` | Mark Conversation as Read |  |  |

## 12 · Administration (6): task [tasks/12-administration.md](tasks/12-administration.md)

| Consumer | App | Method | Path | Postman request | Sub-folder | Body / query keys |
|---|---|---|---|---|---|---|
| ADMIN |  | GET | `/dashboard/overview` | Get Dashboard Overview |  |  |
| ADMIN |  | GET | `/settings` | List Settings |  |  |
| ADMIN |  | PUT | `/settings/{{settingKey}}` | Update Setting |  | value |
| ADMIN? |  | GET | `/audit-logs` | List Audit Logs |  |  |
| ADMIN |  | GET | `/dashboard/navigation-counts` | Get Navigation Counts |  |  |
| ADMIN |  | GET | `/settings/policies` | Get Effective Policies |  |  |

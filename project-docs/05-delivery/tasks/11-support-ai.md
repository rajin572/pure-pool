# Phase 11 — Support & AI

| Status | Started | Finished | Report |
|---|---|---|---|
| Testing | 2026-11-24 | — | `05-delivery/reports/11-support-ai.md` (write when done) |

Postman folder **Support & AI**: 8 requests, **8 in scope**.

## Depends on

Phases 01, 04, 05 (customers + technicians to talk to). Socket.IO setup from phase 00.

## Screens and files

**Admin dashboard**

- Messages (`pure_pool_backoffice_admin_dashboard/src/pages/Messages/`, `pure_pool_backoffice_admin_dashboard/src/Components/Messages/`, `pure_pool_backoffice_admin_dashboard/src/redux/features/messages/messagesApi.ts`) → conversations (sections TECHNICIANS / GROUPS / CUSTOMER_CHATS), messages (`before=` pagination), send, mark read, create group `{kind:"GROUP", name, participants}`, rename/update group
- Real-time: re-enable `SocketProvider` (`pure_pool_backoffice_admin_dashboard/src/context/`, commented out in `Components/Layout/Main.tsx`) with `auth: {token}`; events `message:new` (after `conversation:join`), `conversation:updated`, `conversation:read`, `office:alert`, `notification:new`
- Customer page › Message → `POST /conversations {participants:[customerId]}`

**Website**

- Chatbot (`pure_pool_backoffice_website/src/components/chatbot/`, `pure_pool_backoffice_website/src/service/ChatService/`) → `POST /conversations {kind:"AI_SUPPORT"}` → `ai-reply`, `handoff` to a human
- Help center / human support → `{kind:"CUSTOMER_SUPPORT"}`; Message your technician → `{participants:[technicianId]}`
- Website Socket.IO for live replies and `notification:new`

## Endpoint checklist

Tick **Wired** when the call is live in the app and **Tested** when its browser test case passes. `?` = the consumer screen still has to be confirmed — settle it in Planning and record the decision under Notes.

| # | Wired | Tested | Consumer | Method | Path | Postman request | Body / query keys |
|---|---|---|---|---|---|---|---|
| 1 | ☑ | ☐ | BOTH | POST | `/conversations` | Create Support Conversation | kind, participants |
| 2 | ☑ | ☐ | BOTH | GET | `/conversations` | List Conversations |  |
| 3 | ☑ | ☐ | BOTH | GET | `/conversations/{{conversationId}}/messages` | List Conversation Messages |  |
| 4 | ☑ | ☐ | BOTH | POST | `/conversations/{{conversationId}}/messages` | Send Conversation Message | text |
| 5 | ☑ | ☐ | WEB | POST | `/conversations/{{conversationId}}/ai-reply` | Ask AI Support | text |
| 6 | ☑ | ☐ | WEB | POST | `/conversations/{{conversationId}}/handoff` | Request Human Support Handoff |  |
| 7 | ☑ | ☐ | ADMIN | PATCH | `/conversations/{{conversationId}}` | Update Group Conversation | name, addParticipants |
| 8 | ☑ | ☐ | BOTH | POST | `/conversations/{{conversationId}}/read` | Mark Conversation as Read |  |

## Tasks

Known up front (refine and extend when the phase moves to Planning):

- [x] The AI reply needs `OPENAI_API_KEY` in the backend env; if it is missing, record it as blocked and test the handoff path.
- [x] Messages are not paged by page number: load older ones with `before=<oldest message time/id>` (check the Postman example). Confirmed from `support.service.js`: `before` is the oldest loaded message's ISO `createdAt`, not an id.
- [x] Types for every request/response, from the Postman example responses (admin: `I`-prefixed, exported from `src/types/index.ts`).
- [x] Loading, empty and error states on every wired screen; errors show the backend `error.message`.
- [x] Delete the dummy/mock data this phase replaces.
- [x] Admin `npm run build` and website `npm run lint` + `npm run build` pass.

Built 2026-11-24:

- **Admin dashboard.** Messages (`/admin/messages`) rewired off the real `/conversations` contract (the existing `messagesApi.ts` pointed at `/admin/messages/chats`, which doesn't exist on this backend) — sections TECHNICIANS/GROUPS/CUSTOMER_CHATS computed by the backend, thread view with `before`-cursor "load older messages", send, create a group (real staff+technician picker), a new "New Direct Message" picker (none existed — the old mock just opened a hardcoded chat id), group rename/add/remove member (`PATCH /conversations/:id`), and the Customer page's "Message" button now creates/reuses a real `DIRECT` conversation and deep-links into it (`?conversationId=`) instead of just navigating to the inbox. Re-enabled `SocketProvider` (commented out since task 00) in `Main.tsx`: it now joins/leaves the open conversation's room and invalidates the Messages cache on `message:new`/`conversation:read`, and toasts on `office:alert`/`notification:new` app-wide.
- **Website.** Chatbot rewired onto a real `AI_SUPPORT` conversation (one is created per browser session via `sessionStorage`, since the backend has no dedup for this kind — every `POST /conversations {kind:"AI_SUPPORT"}` call makes a new thread); "Talk to a human" / auto-handoff when `OPENAI_API_KEY` is missing (503 `AI provider not configured`) both call the real handoff endpoint, after which the widget switches to plain human messaging and live `message:new` updates. Help Center's contact form now creates/reuses a `CUSTOMER_SUPPORT` conversation when logged in, or falls back to the already-wired `POST /public/leads {kind:"CONTACT"}` when logged out (qa.md Q-11). Added a new reusable `ConversationModal` (none existed) used for the Help Center's "Continue in chat" and a new "Message [technician]" button on the Service Visit detail modal (`{kind:"DIRECT", participants:[technicianId]}`) — qa.md Q-13's "message-your-technician chat" gap. Mounted the website's own dormant `SocketProvider` (also unwired since task 00) in `(mainLayout)/layout.tsx`, plus a toast bridge for `notification:new`; both scaffold files were missing `"use client"`, which only surfaced once something finally imported them.
- **Deferred / left as-is:** chatbot and the two new chat entry points only work for a logged-in customer (`POST /conversations` is fully behind `authenticate`, and `AI_SUPPORT`/`CUSTOMER_SUPPORT` creation is further role-gated) — a logged-out visitor sees a "log in to chat" prompt instead of a broken call. `deleteChat`/`deleteMessage` dropped (no endpoint, and the mock UI never exposed a delete action anyway). Audit logs (`GET /audit-logs`) and the admin Topbar's notification bell are out of this task's scope — the former has no screen (task 12 decision), the latter has no `ADMIN`-tagged notification endpoint in the Postman contract at all (the 4 `/notifications*` endpoints are `WEB`-only, already wired on the website in task 02). **Correction 2026-11-24:** that was too quick. The backend's `notifyOffice` creates a `Notification` row for every office user and `GET /notifications` returns the signed-in user's own rows, so the same endpoints work for the admin app. The admin bell is still hardcoded sample data and must be wired: see [remaining-work.md, item 1](../remaining-work.md#r-01).

## Browser test cases

Run against the local backend with the dev-browser skill. Record Pass/Fail plus evidence (screenshot or network note) in the phase report.

**Flow tests**

| ID | Scenario | Expected |
|---|---|---|
| F11-01 | Website: open the chatbot → AI reply arrives → request a human → the admin sees the conversation in Customer chats, replies → the website gets it live (socket). | Every step succeeds in the UI, data persists after reload |
| F11-02 | Admin: create a group with 2 technicians, rename it; unread counts clear after opening. | Every step succeeds in the UI, data persists after reload |
| F11-03 | Admin: message a customer from the customer page → the conversation appears on the website. | Every step succeeds in the UI, data persists after reload |

**Per-endpoint tests** (one per in-scope request; also try one invalid input and one wrong-role/logged-out call where it applies)

| ID | Postman request | App | Expected |
|---|---|---|---|
| E11-01 | Create Support Conversation | Admin + Website | UI action sends `POST /conversations` with Bearer auth, gets 2xx, UI reflects the result |
| E11-02 | List Conversations | Admin + Website | UI action sends `GET /conversations` with Bearer auth, gets 2xx, UI reflects the result |
| E11-03 | List Conversation Messages | Admin + Website | UI action sends `GET /conversations/{{conversationId}}/messages` with Bearer auth, gets 2xx, UI reflects the result |
| E11-04 | Send Conversation Message | Admin + Website | UI action sends `POST /conversations/{{conversationId}}/messages` with Bearer auth, gets 2xx, UI reflects the result |
| E11-05 | Ask AI Support | Website | UI action sends `POST /conversations/{{conversationId}}/ai-reply` with Bearer auth, gets 2xx, UI reflects the result |
| E11-06 | Request Human Support Handoff | Website | UI action sends `POST /conversations/{{conversationId}}/handoff` with Bearer auth, gets 2xx, UI reflects the result |
| E11-07 | Update Group Conversation | Admin | UI action sends `PATCH /conversations/{{conversationId}}` with Bearer auth, gets 2xx, UI reflects the result |
| E11-08 | Mark Conversation as Read | Admin + Website | UI action sends `POST /conversations/{{conversationId}}/read` with Bearer auth, gets 2xx, UI reflects the result |

## Notes / decisions

**Frontend actions with no matching endpoint** (found 2026-11-23). For each one, map it to the nearest real endpoint, or remove it from the UI (confirm with the owner), or log it in [blockers.md](../blockers.md) if the design really needs it:

- [x] Admin `deleteChat`, `deleteMessage` → no endpoints; removed (the rewritten `messagesApi.ts` doesn't define them, and no screen ever called them).
- [x] Website help center `submitContactMessage` → decided: a `CUSTOMER_SUPPORT` conversation when `useSessionUser()` is signed in, otherwise `POST /public/leads {kind:"CONTACT"}` (the same endpoint the homepage quote form already uses from task 04).
- [x] Website `getHelpFaqs` → no endpoint; the FAQ stays static content, unchanged.

**Other decisions:**

- The backend never dedups `AI_SUPPORT` conversations (only `CUSTOMER_SUPPORT` and `DIRECT` get that treatment in `support.service.js`), so the chatbot keeps its own conversation id in `sessionStorage` to avoid spawning a new thread every time the widget is closed and reopened; "Reset conversation" clears it and starts a fresh thread on purpose.
- `conversation:updated` (named in this task's own screens description) doesn't exist anywhere in the backend code — only `message:new`, `conversation:read`, `office:alert` and `notification:new` are actually emitted. Wired against the real four; nothing currently depends on a `conversation:updated` event.
- No design existed for "Human support" or "Message your technician" (`screens.md` line 131: "No UI found apart from the AI chatbot") — built a single reusable `ConversationModal` for both rather than two bespoke screens, placed on the Help Center page and the My Pool → Service Visit detail modal respectively.
- `GET /conversations` has no pagination (fixed `limit(100)`, like the incidents list in phase 10); the admin Messages sidebar shows all of them with a 20s poll rather than a pager.


## Mobile apps (added 2026-11-30, [ADR-0007](../../04-architecture/adr/0007-mobile-apps-join-the-integration.md))

### CA — customer app

**New screen (decided 2026-11-30, [D-09](../need-to-discussion.md#d-09)):** a support chat opened from the floating chat button (its `onPressed` was a TODO): AI assistant (`AI_SUPPORT` + `ai-reply`) with "Talk to a human" (`handoff`, also automatic when the server has no AI key), human support (`CUSTOMER_SUPPORT`) and "Message your technician" (`participants:[technicianId]`). Built in the app's design, reusing the technician app's chat screens' look; the website chatbot (task 11 web) is the model. Status: Testing (built 2026-11-30, awaiting the owner's device run). `POST /conversations` (`CUSTOMER_SUPPORT` / `AI_SUPPORT`), `ai-reply` and `handoff` are `CA?`. Contact us buttons open `tel:`, WhatsApp and `mailto:` with `Linking` (device intents, no endpoint); their numbers are [Q-43](../../01-discovery/qa.md).

### TA — technician app (`purepool_technician_app`)

| Status | Started | Finished |
|---|---|---|
| Testing (built 2026-11-30, awaiting the owner's device run) | 2026-11-30 | — |

**Screens:** `(tabs)/chat` (`ChatScreen.tsx`), `(main)/chat-details` (`ChatDetailsScreen.tsx`).

| # | Wired | Tested | Method | Path | Screen / action |
|---|---|---|---|---|---|
| 1 | ☑ | ☐ | GET | `/conversations` | Chat list: `title`, `participants[{name, role, avatarUrl}]`, `lastMessage{text, at}`, `unreadCount`; search filters on the phone |
| 2 | ☑ | ☐ | GET | `/conversations/{{conversationId}}/messages?before=` | Chat details (newest first → reverse; `before` cursor for older) |
| 3 | ☑ | ☐ | POST | `/conversations/{{conversationId}}/messages` | Send `{text, attachments?}` (`text` is required, 1–8000) |
| 4 | ☑ | ☐ | POST | `/conversations/{{conversationId}}/read` | Opening a chat |

**Tasks**

- [x] `isMe` = `senderId._id === me.id`; read ticks from `readBy`.
- [x] Live updates need `socket.io-client` ([Q-40](../../01-discovery/qa.md)): `conversation:join` on open, `message:new {conversationId, message}`, `conversation:read`, `notification:new` to refresh the list. Reconnect with the new token after a refresh. Without the package: refresh on focus and pull-to-refresh only.
- [x] Attach button: upload with `POST /uploads`, send the URLs as `attachments` (max 4) with the typed text. An image without text is not possible (backend requires `text`).
- [x] The online / busy dots and per-row time have no backend source (no presence); hide the dots ([D-12](../need-to-discussion.md#d-12)).
- [x] There is no "new chat" in the design and a technician cannot list office users: chats are started by the office (admin Messages, task 11 web). Say so in the empty state.
- [x] Delete `chat/data.ts`.

**Device test cases:** TA 11-01: admin starts a direct chat with the technician → it appears in the list with an unread badge; TA 11-02: reply from the phone → admin sees it live; TA 11-03: admin replies → the phone shows it (live with Q-40, else after refresh); TA 11-04: send a photo with text → admin sees the image.

### Built 2026-11-30 (`tsc` and `expo lint` pass with 0 errors; no socket.io, Q-40 not approved)

**CA, support chat** (`api/supportApi.ts`, `supportTypes.ts`, `features/support-chat/*`, route `(main)/support-chat`)
- Opened from the floating chat button (`FloatingTabBar`). Segmented modes: **AI assistant**, **Support team**, **Technician**. There is no chat list (the design has none); `GET /conversations?kind=AI_SUPPORT` only finds the customer's newest open AI thread (the backend never dedups these), else `POST /conversations {kind:"AI_SUPPORT"}`. "Support team" = `POST /conversations {kind:"CUSTOMER_SUPPORT"}` (the backend returns the existing open one). "Technician" = `POST /conversations {kind:"DIRECT", participants:[technicianId]}`, shown only when the Home pool's `nextVisit.technicianId` exists (the backend lets a customer message only a technician linked through a visit); with no upcoming assigned visit the tab is hidden (Q-56 covers the thread layout).
- Messages: `GET /conversations/:id/messages?before=` (newest first, reversed; "Load older messages" while `meta.hasMore`; `meta.conversation.handledBy` tells AI or human), human threads `POST .../messages {text, attachments?}` (up to 4 images, text required), AI threads `POST .../ai-reply {text}` (returns the stored user message and the reply; limit 3000 characters, no attach in AI mode), "Talk to a human" `POST .../handoff` (shown while `handledBy` is AI), `POST .../read`. Automatic handoff: `ai-reply` 503 (AI key not configured) → handoff, then the same text goes through `/messages` with a toast; 409 (already human) → `/messages`. `source:"AI"` shows as "Assistant", `SYSTEM` as a neutral line ("This chat was handed over to our support team.").
- Live updates over Socket.IO (see the section below), refresh on focus and pull-to-refresh; no polling. Hidden: presence dots, typing, group chats, image-only messages.
- Contact us: Call, WhatsApp and Send open `tel:`, `https://wa.me/...` and `mailto:` with `Linking` (error toast if the device cannot open them). The numbers are the Flutter design's placeholders (`+34 912 345 678`, `+34 612 345 678`, `support@purepool.com`), kept in one place (`features/profile/data.ts`, `CONTACT`); real values are Q-43.

**TA, chat** (`api/chatApi.ts`, `chatTypes.ts`, `features/chat/*`)
- List `GET /conversations` (title, first other participant's avatar or an initial, `lastMessage` text and time, unread badge; search on the phone by title and participant; refetch on focus and pull-to-refresh, live over the socket). Conversation: `GET .../messages?before=` (inverted list, older pages on scroll up, merged and deduplicated by `_id`, live over the socket), `POST .../messages {text, attachments?}` (up to 4 photos via `expo-image-picker` and `uploadApi`; a photo without text sends the default text "Photo" and the app hides it again, Q-55), `POST .../read` on open and when a new message from someone else arrives while open. `isMe` = `senderId._id === me.id`; read ticks from `readBy` ("Seen" or "Sent"; Flutter's labels were reversed, wording only); system messages centred; group chats show the sender name; closed conversations replace the input with "This conversation is closed."
- A failed send keeps the bubble with the backend message and Retry / Discard (retry reuses the uploaded URLs). Input capped at 8000 characters.
- Hidden: online/busy dots and the Online/Offline header chip (D-12), "new chat" (the empty state says the office starts chats). Per-row time stays: `lastMessage.at` is a real source.
- Deleted: `chat/data.ts`, `chat/types.ts`.

### Live updates with Socket.IO (added 2026-11-30, owner approved `socket.io-client`, Q-40)

Both apps (`tsc` and `expo lint` pass with 0 errors; nothing run against a backend or device):
- `src/lib/socket.ts`: one shared socket (websocket first, reconnection on). URL = `EXPO_PUBLIC_SOCKET_URL` if set, else `API_URL` without `/api/v1` (`config/env.ts`, `SOCKET_URL`). `auth` is a callback that reads the current access token on every connect. After a successful token refresh `baseApi` calls `reconnectSocket()`; `endSession` disconnects. An `Unauthorized` handshake or a server disconnect (the server drops a socket whose token `exp` has passed on the next packet) triggers a throttled recovery (refresh through an authenticated call, then reconnect; CA caps it at 3 tries). Before `conversation:join` the app makes sure the token is fresh and the connection alive, waits for the ack and retries once. Foreground: reconnect if needed.
- `features/realtime/RealtimeBridge.tsx` mounted once in the `(tabs)` layout (signed-in area). `notification:new` invalidates the `Notification` tag and shows a toast with the title (skipped when that chat is open; it uses the green success toast, there is no neutral info style). `connect` after a drop invalidates `Notification` and `Conversation` (and in TA `Home`, `Visit`, `Schedule`) so missed items are fetched.
- TA also refreshes visits live: a notification with resourceType `Visit` or kind `JOB_`, `VISIT_`, `REPORT_`, `TECHNICIAN_` invalidates `Home`, `Visit`, `Schedule`; `Incident` and `Pool` map likewise. The mapping was inferred from `visits.service.js`, `requests.service.js` and `pools.service.js`, not from every `notify` call; a missed kind still refreshes `Notification` and screens refresh on focus.
- Chat: while a conversation is open the screen joins `conversation:<id>`, merges `message:new` (deduplicated by `_id`), marks read, and updates ticks on `conversation:read`; it re-joins after every reconnect and refetches once. The chat list has no room (the backend emits `message:new` only to the conversation room), so it refreshes on `notification:new` (`MESSAGE`, `AI_HANDOFF`). CA: no room for an AI-handled thread (the AI reply comes in the HTTP response).
- **No polling at all** (owner decision 2026-11-30): new messages, read ticks and the chat list arrive only over the socket; refetch happens on screen focus, pull-to-refresh, after a (re)join and after a reconnect. If the socket is down nothing updates until it reconnects (it retries on its own, on foreground and after a token refresh).
- To test by hand: sign in, open a chat, send from the admin Messages page, expect the message within a second without refresh; leave the app in the background and return; let the token expire (15 minutes) with a chat open and send again.

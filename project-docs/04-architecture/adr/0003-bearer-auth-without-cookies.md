# ADR-0003: Bearer-token auth, no credentialed requests

- **Status:** Accepted
- **Date:** 2026-11-23

**Context.** The backend's `authenticate` middleware only reads `Authorization: Bearer <token>`. Its CORS config has `credentials: false`, so it never sends `Access-Control-Allow-Credentials`. The admin app currently sends a custom `token` header with `credentials: "include"`, which the browser would block. The website sends a raw `Authorization` value with no `Bearer` prefix. Both would fail.

**Decision.** Both apps keep the tokens in cookies (client storage only: admin `pure_pool_backoffice_admin_accessToken`, website `purepool_website_access_token`, plus a refresh-token cookie each) and send them as `Authorization: Bearer …`. Requests are made without `credentials: "include"`. On a 401, the client calls `POST /auth/refresh` once (a single in-flight refresh), stores both rotated tokens and retries; if that fails, it logs out. Socket.IO uses `auth: { token }`. Implemented in [task 00](../../05-delivery/tasks/00-foundation.md).

**Consequences.**
- The admin forgot-password flow drops its header-swapping tokens and passes `resetToken` in the request body instead.
- The website's server components cannot set cookies, so refreshing on the server needs a server action or route handler (decided in task 00).

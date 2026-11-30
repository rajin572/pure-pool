# Browser test harness

The dev-browser skill doesn't run on Windows, so the task browser tests use **puppeteer-core** driving the installed Chrome (`C:/Program Files/Google/Chrome/Application/chrome.exe`).

```bash
cd project-docs/scripts/browser-tests
npm install            # once; installs puppeteer-core only (node_modules is not kept here)
node admin-f00.mjs     # needs: backend :5000, admin dev server :5173
node web-proxy-f00.mjs # needs: backend :5000, website dev server (SITE env, default :3001)
node web-client-f00.mjs # needs: backend :5000, website on :3000 (the CORS-allowed origin)
```

Screenshots go to `shots/` (create it first for the web scripts: `mkdir shots`). They are evidence for the task report, not docs, so don't copy them into the apps' repos.

Rules for writing more of these:
- Read credentials from `backend_purepool/.env` inside the script. If the admin account was changed in the database, set `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD` in the shell for that one run (they override `.env`; never write them to a file). **Never print** passwords or tokens: log only method, path, status and whether a Bearer header was present.
- **Never call `POST /auth/logout`** in a test. It bumps `tokenVersion` and ends every session of that user, including the owner's.
- Each test login rotates that user's refresh token. Note it in the report.
- Admin tests can `import('/src/…')` modules inside the page, because Vite serves source by path, so the real store and baseQuery are exercised. The website (Turbopack) can't do that. `web-client-f00.mjs` relied on a **temporary** page `src/app/foundation-check/page.tsx` that exposed `clientFetch` on `window.__f00`, and that page was deleted after the run. Prefer testing through real UI once screens are wired (task 01+).

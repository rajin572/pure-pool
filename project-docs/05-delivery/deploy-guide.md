# Deploy guide (client test environment)

**Decision 2026-12-06:** everything is deployed on a **VPS that the client provides** (asked for: Ubuntu 24.04 LTS, at least 2 vCPU / 4 GB RAM / 40 GB SSD, EU location; Hetzner or Contabo, which allow outgoing SMTP on port 587).

The earlier plan (Render free + Brevo + UptimeRobot) is dropped:
- no Render service was ever created;
- the Brevo mail code was reverted (backend commit `b8f920a`);
- mail goes through the existing SMTP settings, which work on a VPS.

## Live links (2026-12-10)

| App | URL | Host |
|---|---|---|
| Website (customers) | `https://pure-pool-backoffice-website.vercel.app` | Vercel project `pure-pool-backoffice-website`, now connected to `github.com/rajin572/pure-pool-website` (auto-deploy on push to `main`) |
| Admin (office) | `https://pure-pool-admin.vercel.app` (also `pure-pool-backoffice-admin-dashboar.vercel.app`, the auto name Vercel cut short) | Vercel project `pure-pool-backoffice-admin-dashboard`, connected to `github.com/rajin572/pure_pool_backoffice_admin_dashboard`. Netlify is no longer used. |
| Backend API | `https://purepool-api.187-77-187-56.sslip.io` | VPS (below) |

- **Website env (Production):** `NEXT_PUBLIC_BASE_API`, `NEXT_PUBLIC_SERVER_API`, `NEXT_PUBLIC_SOCKET_API`, `NEXT_PUBLIC_SITE_URL`, plus `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_GOOGLE_MAP_API_KEY`, which the owner entered.
- **Admin env (Production and Preview):** `VITE_PUBLIC_SERVER_URL`, `VITE_PUBLIC_IMAGE_URL`, `VITE_PUBLIC_SOCKET_API`.
- **Admin `vercel.json`:** SPA rewrite to `index.html`, so deep links and refresh work. Netlify's `_redirects` is not read by Vercel.
- **Case-sensitive build fixes:** the first admin build failed on Linux because Git tracked `SetupScheduleModal.tsx` while the import and the file on disk use `SetUpScheduleModal.tsx` (Windows ignores case). The website had the same problem with `AuthServiceAPi.ts` / `AuthServiceApi.ts`. Both were renamed in Git. A scan found no other path or import with a case mismatch.
- **Backend env:** `CORS_ORIGINS` = website + both admin addresses; `ADMIN_URL=https://pure-pool-admin.vercel.app`. `WEBSITE_URL` = the live website address (used in quote share links; added 22 Dec 2026, falls back to the first non-admin, non-localhost `CORS_ORIGINS` entry).
- **After the 23 Dec 2026 deploy (P1–P3):** no new environment variables. In the admin: set each plan's **instalment price** and the **months** of each visit-calendar period (Prices and services › Plans; the three Spanish default labels are read automatically), mark the installers' accounts as **Installer** (Technicians › Edit › Role), and check Administration › Business policies › Warranty (3 years) and Payment in instalments (6 payments, 50 %, monthly, invoiced 7 days before). Pools that already have a visit schedule keep it. Plans paid before the deploy and still waiting for installation get their visits from the plan calendar when the installation job is booked, moved or completed; plans paid after the deploy get them at payment.
- **Checked in Chrome (no login was done):**
  - both sites load;
  - their bundles contain the live API URL and no `localhost:5000`;
  - a request from each site's origin to the API returns 200;
  - `/admin/customers` opened directly does not 404.
- **Vercel Hobby limit:** the account had used 3h34m of 4h "Fluid Active CPU" this month, shared by all its projects. Going over can pause projects.

## Mobile apps: local release APKs (2026-12-10)

- **Built locally with Gradle, not EAS** (owner's choice), into `D:\ppb\apk\PurePool.apk` (customer) and `PurePool-Technician.apk`. Both point to the live API.
- **Build only from the short copies** `D:\ppb\ca` and `D:\ppb\ta`. In the real project folder the C++ (CMake/ninja) paths reach 270 characters, Windows long paths are off, and the build fails with "ninja: manifest 'build.ninja' still dirty after 100 tries". A `subst` drive letter also fails, because codegen mixes the two roots.
- **Refresh a copy:** `robocopy "<project>\purepool_main_app" D:\ppb\ca /MIR /XD .git android .cxx`. Then build with `cd D:\ppb\ca\android && .\gradlew.bat assembleRelease`. The output is `android\app\build\outputs\apk\release\app-release.apk`.
- **After an icon or `app.json` change:** run `npx expo prebuild -p android --no-install` inside the copy (`D:\ppb\ca` or `D:\ppb\ta`) before Gradle, so the new icons reach `android/`.
- **If a copy is missing, do not use the refresh command to create it:** `/XD android` also skips the native code of every library in `node_modules`. Create it with `robocopy <src> D:\ppb\ca /E /XD "<src>\.git" "<src>\android" "<src>\.expo" .cxx`, delete `node_modules\*\android\build` in the copy, run the prebuild command above, and set in `android\gradle.properties`: `org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m -XX:TieredStopAtLevel=1 -XX:ReservedCodeCacheSize=512m` and `kotlin.daemon.jvmargs=-Xmx2048m -XX:TieredStopAtLevel=1 -XX:ReservedCodeCacheSize=512m`. `TieredStopAtLevel=1` avoids Java's C2 compiler, which crashes on this PC, but it also cuts the code cache from 240 MB to 48 MB; without the last flag the build fails with "Out of space in CodeCache for adapters" (2026-12-21). `D:\ppb\ca` was recreated this way on 2026-12-21; `D:\ppb\ta` now has only `android\` and must be recreated before the next technician build.
- **Build for phones only:** `reactNativeArchitectures=armeabi-v7a,arm64-v8a` in `android\gradle.properties` (set in `D:\ppb\ca` on 2026-12-21; `prebuild --clean` resets it). The x86 parts are only for emulators. On 2026-12-21 the build stopped there because the C++ compiler (clang) itself crashed on `CSSLoopTransition.cpp`; both ARM parts had finished. Together with the two Java C2 crashes of 2026-12-10 this suggests an unstable PC (CPU/BIOS or RAM), not a code problem.
- **App config:**
  - `.env` URLs point to the live API;
  - `eas.json` preview profile builds an APK;
  - `.easignore` lets `.env` be uploaded if EAS is used later.
- **Signing:** the release APKs use the template's debug keystore. Fine for direct install; the Play Store needs a real upload key and an AAB.
- **Size:** about 125–135 MB each (all four CPU types). `-PreactNativeArchitectures=arm64-v8a` would cut that to roughly a third for modern phones.

## Backend: live since 2026-12-10

- **URL:** `https://purepool-api.187-77-187-56.sslip.io`. There is no domain yet, so the free sslip.io name points to the VPS IP. API base `…/api/v1`, health `…/health`, Stripe webhook `…/api/v1/webhooks/stripe`.
- **Server:** VPS `187.77.187.56`, Ubuntu 24.04, shared with about 27 other PM2 apps (RAM is tight, about 0.7 GB free before deploy). Node v24 through nvm, PM2 7.
- **Code:** `/var/www/pure-pool-backend`, cloned from the public repo `github.com/rajin572/pure-pool-backend`.
- **Process:** PM2 app `pure-pool-backend` running **`src/server.js` directly** (not through `npm start`), **port 5110** (5000 is another app's), single instance, `--exp-backoff-restart-delay=2000 --kill-timeout 8000`. It is in `pm2 save`, and `pm2-root` is enabled at boot.
  - Changed 2026-12-17: under `npm start` a restart could leave the old Node process holding port 5110, so every new start failed with `EADDRINUSE`; on 16 Dec PM2 retried 2357 times and the site returned 502. Recreate it with: `pm2 delete pure-pool-backend && pm2 start src/server.js --name pure-pool-backend --cwd /var/www/pure-pool-backend --exp-backoff-restart-delay=2000 --kill-timeout 8000 && pm2 save`.
  - `setup.js` no longer runs on start; run `node scripts/setup.js` by hand only when the admin or seed data must be created.
- **`.env`:** copied from the local one; `NODE_ENV=production`, `PORT=5110`, `CORS_ORIGINS` = Vercel website + Netlify admin, `APP_BASE_URL`, `ADMIN_URL`. Mode 600.
- **Nginx:** separate site `/etc/nginx/sites-available/pure-pool-api` (WebSocket headers, 40 MB uploads), Let's Encrypt certificate through `certbot --nginx` with the HTTP→HTTPS redirect. No other site was touched.
- **Access:** SSH key `~/.ssh/purepool_vps` on the owner's PC (public key added to root's `authorized_keys`).
- **Checked from outside:**
  - health returns ok;
  - a wrong login returns 401;
  - public plans load from the database;
  - the Socket.IO handshake works with a websocket upgrade;
  - the webhook route answers "Stripe signature missing";
  - CORS allows the website origin;
  - HTTP redirects to HTTPS.
- **Still to do:**
  - `STRIPE_WEBHOOK_SECRET` from the new Stripe endpoint (owner sets it in the server `.env`, then `pm2 restart pure-pool-backend`);
  - website, admin and app env pointed to the new API URL;
  - stop the local backend while the client tests;
  - the owner changes the root password, which was shared in chat.
- **Update:** `cd /var/www/pure-pool-backend && git pull && npm ci --omit=dev && pm2 restart pure-pool-backend` (load nvm first in a non-login shell).
- **Is it up?** `https://purepool-api.187-77-187-56.sslip.io/health` must show `{"status":"ok"}`. A 502 means the process is down: on the server run `pm2 status pure-pool-backend` and `tail -50 /root/.pm2/logs/pure-pool-backend-error.log`.

Never paste secret values into this file, chat, screenshots or commits.

## What runs where (planned)

| Piece | On the VPS | Notes |
|---|---|---|
| Backend | Node 20 + PM2, behind Nginx | Repo `github.com/rajin572/pure-pool-backend`, branch `main`. Socket.IO and the background worker run in the same process. |
| Website | Next.js (`next start`) + PM2, behind Nginx, or kept on Vercel | Decide with the owner. |
| Admin | Static `dist/` served by Nginx (SPA fallback to `index.html`), or kept on Netlify | Decide with the owner. |
| HTTPS | Certbot (Let's Encrypt) | Needs a domain or subdomains pointing to the VPS IP. |
| Database | The same Atlas database as development | The client tests on the existing data. Allow the VPS IP in Atlas Network Access. Stop the local backend while the client tests. |
| Mobile apps | Expo EAS `preview` profile (APK) | `EXPO_PUBLIC_API_URL` pointing to the live API. |
| Payments | Stripe test mode | New webhook endpoint `https://<api-domain>/api/v1/webhooks/stripe`; disable the old tunnel endpoint. |

## Env to change for production (names only)

- **Backend:**
  - `NODE_ENV=production` and `PORT` (behind Nginx).
  - `CORS_ORIGINS` = the live website and admin origins.
  - `APP_BASE_URL`, `ADMIN_URL`, `WEBSITE_URL` (website address for quote share links).
  - `STRIPE_WEBHOOK_SECRET` from the new endpoint.
  - The rest as in the local `.env`. Keep the same JWT secrets, otherwise everyone is logged out.
- **Website:** `NEXT_PUBLIC_BASE_API`, `NEXT_PUBLIC_SERVER_API`, `NEXT_PUBLIC_SOCKET_API`, `NEXT_PUBLIC_SITE_URL` (otherwise SEO files use a placeholder domain), plus the Stripe and Maps keys.
- **Admin:** `VITE_PUBLIC_SERVER_URL`, `VITE_PUBLIC_IMAGE_URL`, `VITE_PUBLIC_SOCKET_API`.
- **Apps:** `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_ASSET_URL`, plus the Stripe and Maps keys for the customer app. Set them as EAS env; local `.env` files are not uploaded.

## Check before handing over

- [ ] `/health` answers over HTTPS, and PM2 shows the processes online with no errors.
- [ ] Website and admin log in (no CORS error).
- [ ] Register a new customer → the 6-digit code arrives (SMTP).
- [ ] A photo upload works (Cloudinary).
- [ ] Chat: an office reply arrives live (WebSocket through Nginx, `Upgrade` headers set).
- [ ] A test card payment (`4242 4242 4242 4242`) becomes Paid (webhook).
- [ ] The local backend is stopped while the client tests.

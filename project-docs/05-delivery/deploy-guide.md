# Deploy guide (client test environment)

**Decision 2026-12-06:** everything is deployed on a **VPS that the client provides** (asked for: Ubuntu 24.04 LTS, at least 2 vCPU / 4 GB RAM / 40 GB SSD, EU location; Hetzner or Contabo, which allow outgoing SMTP on port 587).

The earlier plan (Render free + Brevo + UptimeRobot) is dropped:
- no Render service was ever created;
- the Brevo mail code was reverted (backend commit `b8f920a`);
- mail goes through the existing SMTP settings, which work on a VPS.

The steps below are filled in once the client gives access.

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
  - `APP_BASE_URL`, `ADMIN_URL`.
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

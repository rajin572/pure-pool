# Deploy guide (client test environment)

Decided with the owner on 2026-12-06:

| Piece | Where | Notes |
|---|---|---|
| Backend | **Render**, free plan, region **Frankfurt** | Repo `github.com/rajin572/pure-pool-backend`, branch `main`. Every push redeploys. |
| Keep-alive | **UptimeRobot** (free) | Render free sleeps after 15 min without traffic; a ping every 5–10 min keeps the API and its background worker running. |
| Email | **Brevo** HTTPS API (free, 300 mails/day) | Render free blocks outbound SMTP ports 25/465/587. The backend uses Brevo when `BREVO_API_KEY` is set (`src/services/providers/mail.js`), otherwise SMTP. |
| Database | The **same Atlas database** as development | The client tests on the existing data. Stop the local backend while the client tests, so only one worker runs and no reminder goes out twice. |
| Website | Vercel (`pure-pool-backoffice-website.vercel.app`) | Redeploy with the live env below. |
| Admin | Netlify (`pure-pool-dashboard.netlify.app`) | Redeploy with the live env below. SPA redirects are already in `public/_redirects`. |
| Mobile apps | Expo EAS `preview` profile (APK link for Android) | Store releases later. |
| Payments | Stripe **test mode** | New webhook endpoint for the live backend. |

Never paste secret values into this file, chat, screenshots or commits.

## 1. Brevo (email)

1. Create a free account at brevo.com.
2. **Senders, domains & dedicated IPs → Senders → Add a sender**: the address the mails come from, then verify it from its inbox.
3. **SMTP & API → API keys → Generate a new API key**. Keep it for step 2.

## 2. Render (backend)

1. render.com → sign in with GitHub → **New → Web Service** → pick `rajin572/pure-pool-backend` (allow Render to see the repo).
2. Settings:
   - Name `pure-pool-backend`, Region **Frankfurt (EU Central)**, Branch `main`.
   - Runtime **Node**, Build command `npm install`, Start command `npm start` (it runs `scripts/setup.js` first).
   - Instance type **Free**.
   - Advanced → Health check path `/health`.
3. **Environment variables.** Fastest way: "Add from .env", paste the local `backend_purepool/.env`, then change or add these lines:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | delete it (Render sets it) |
| `CORS_ORIGINS` | `https://pure-pool-backoffice-website.vercel.app,https://pure-pool-dashboard.netlify.app` (add a custom domain later if one is used; no trailing `/`) |
| `APP_BASE_URL` | the website URL |
| `ADMIN_URL` | the admin URL |
| `BREVO_API_KEY` | the key from step 1 |
| `MAIL_FROM` | `Pure Pool <the verified sender>` |
| `STRIPE_WEBHOOK_SECRET` | from step 4 (set after the first deploy) |

Keep the rest as in the local `.env`:
- `MONGODB_URI`, and the same `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`. Without them every restart creates new secrets and logs everyone out.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- `STORAGE_DRIVER=cloudinary` and the `CLOUDINARY_*` keys. Production refuses local uploads.
- `STRIPE_SECRET_KEY`, `OPENAI_API_KEY`, `COMPANY_TIMEZONE=Europe/Madrid`, and the `AUTO_*` / `VISIT_*` / `HOUSEKEEPING_*` values.
- The `SMTP_*` lines can stay; Brevo wins when its key is set.

4. **Atlas → Network Access → Add IP address → `0.0.0.0/0`**: Render has no fixed IP. Keep the database password strong.
5. Deploy. The log should show the setup step, the Mongo connection and the server listening. Check `https://<render-url>/health`.

## 3. UptimeRobot (keep-alive)

uptimerobot.com → **Add New Monitor** → type HTTP(s), URL `https://<render-url>/health`, interval 5 minutes. It also emails when the API is down.

## 4. Stripe webhook (test mode)

1. Stripe Dashboard (Test mode) → Developers → Webhooks → **Add endpoint**:
   - URL `https://<render-url>/api/v1/webhooks/stripe`
   - events `payment_intent.succeeded` and `payment_intent.payment_failed`
2. Copy its **Signing secret** into Render `STRIPE_WEBHOOK_SECRET` → the service redeploys.
3. Disable the old endpoint that points to the owner's local tunnel, so events are not processed twice.

## 5. Website (Vercel) and admin (Netlify)

Set the env in each host's settings, then redeploy (push the latest code to their repos first).

| App | Variable | Live value |
|---|---|---|
| Website | `NEXT_PUBLIC_BASE_API` | `https://<render-url>/api/v1` |
| | `NEXT_PUBLIC_SERVER_API` | `https://<render-url>` |
| | `NEXT_PUBLIC_SOCKET_API` | `https://<render-url>` |
| | `NEXT_PUBLIC_SITE_URL` | the website URL (otherwise SEO files use a placeholder domain) |
| | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_GOOGLE_MAP_API_KEY` | as in `.env.local` |
| Admin | `VITE_PUBLIC_SERVER_URL` | `https://<render-url>/api/v1` |
| | `VITE_PUBLIC_IMAGE_URL` | `https://<render-url>` |
| | `VITE_PUBLIC_SOCKET_API` | `https://<render-url>` |

## 6. Mobile apps (EAS)

1. In each app set `EXPO_PUBLIC_API_URL=https://<render-url>/api/v1` and `EXPO_PUBLIC_ASSET_URL=https://<render-url>`, plus the Stripe and Maps keys for the customer app.
   - Local `.env` files are not uploaded to EAS cloud builds. Use `eas env:create`, or `env` in the `preview` profile of `eas.json`.
2. `npx eas build --profile preview --platform android` in each app folder → share the APK links with the client.

## 7. Check before handing over

- [ ] `/health` answers, the Render log has no errors, and UptimeRobot is green.
- [ ] Website and admin log in (no CORS error in the browser console).
- [ ] Register a new customer → the 6-digit code arrives (Brevo).
- [ ] A photo upload works (Cloudinary).
- [ ] Chat: an office reply arrives live on the website (WebSocket on Render free; if it does not, replies still show after a reload).
- [ ] A test card payment (`4242 4242 4242 4242`) becomes Paid (webhook).
- [ ] The local backend is stopped while the client tests.

Upgrade path: Render **Starter ($7/month)** removes the sleep and opens SMTP. No code change is needed; UptimeRobot and Brevo become optional.

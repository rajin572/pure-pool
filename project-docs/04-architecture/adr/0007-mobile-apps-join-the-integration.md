# ADR-0007: The two mobile apps join the integration

- **Status:** Accepted (owner asked for the plan on 2026-11-30)
- **Date:** 2026-11-30
- **Supersedes:** [ADR-0004](0004-technician-app-out-of-scope.md) (for the technician app only; the web apps still do not call `TECH` endpoints)

**Context.** The workspace now holds two Expo / React Native apps, ported 1:1 from the client's Flutter designs (design only, dummy data):

| Folder | Who uses it | Ported from |
|---|---|---|
| `purepool_main_app/` | Customers (the "client app" in the backend guide) | `purepool_flutter/` |
| `purepool_technician_app/` | Technicians | `purepool_technician_flutter/` |

The backend's own guide (`backend_purepool/docs/API_IMPLEMENTATION_GUIDE.md`) already lists the endpoints for both ("Client website and client app", "Technician app"). ADR-0004 kept the 11 `TECH` endpoints out of scope because no technician app was in the repo. That reason no longer holds.

**Decision.**
1. Both apps are integrated with the real backend, using the same task files as the web apps. Every task file `05-delivery/tasks/NN-*.md` gets a **"Mobile apps"** section with one track per app: **CA** = customer app (`purepool_main_app`), **TA** = technician app (`purepool_technician_app`). Each track has its own screen list, endpoint checklist (Wired / Tested), device test cases and status. The web status of a task is not changed by its app tracks.
2. The `TECH` endpoints are wired **in the technician app only**. The admin dashboard and website keep using Postman to create technician data.
3. Task 00 gets an app foundation part (API layer fixes, env, uploads, error states, sockets). No app track starts before its foundation part is done.
4. All the existing rules apply unchanged to the apps: the backend is read-only ([ADR-0001](0001-backend-is-read-only.md)), the Postman collection is the contract ([ADR-0002](0002-postman-collection-is-the-contract.md)), real data only with no mock fallback ([ADR-0006](0006-real-data-no-fake-actions.md)). Auth is the same Bearer token ([ADR-0003](0003-bearer-auth-without-cookies.md)); the apps keep their tokens in SecureStore (`src/utils/authStorage.ts`), never in AsyncStorage.
5. **The design stays locked.** The apps match the Flutter screens pixel for pixel (`docs/CONVERSION.md` in each app). Integration may add only loading, empty and error states, built from the existing components. When the backend has no data for something the design shows, or the design has no screen for something the backend needs, it goes to [need-to-discussion.md](../../05-delivery/need-to-discussion.md) instead of a redesign.
6. **New native packages need the owner's yes first** (Stripe RN SDK, location, socket client, file download/share). Each one is a question in [qa.md](../../01-discovery/qa.md) and is decided when its task starts.
7. **Testing:** the owner runs the app tests by hand on a phone (Expo Go on the same Wi-Fi as the backend) or an emulator, as for the web apps ([ADR-0005](0005-one-task-per-postman-folder.md) amendment). Claude runs only the static gates (`npx tsc --noEmit`, `npx expo lint`) and hands over a checklist. App cases are numbered `CA NN-xx` and `TA NN-xx`.

**Amendment, 2026-11-30 (owner).** The backend's features are final from the client, so the apps must cover them all. Where the website or the Back Office has a screen for a customer or technician feature and the app does not (or the Flutter screen is empty), **the screen is built in the app**. It is designed to match the app's existing Flutter look exactly: the same tokens, fonts, components, spacing and patterns (`ScreenHeader`, cards, `GradientButton`, `LabeledField`, sheets and dialogs), with the website's version as the model for the data and actions. This replaces "no invented screens" in point 5 for these gaps; point 5 still holds for the screens that already exist (they are not redesigned). The list of screens to build is in [need-to-discussion.md](../../05-delivery/need-to-discussion.md) D-09 and D-11 (answers of 2026-11-30). Gaps that come from the backend itself (no data, no endpoint) are still only hidden, not faked.

**Consequences.**
- [endpoints.md](../../05-delivery/endpoints.md) gets an **App** column (`CA`, `TA`, `CA+TA`), generated from the `APPS` map in `scripts/gen_contract.py`.
- The status board in [implementation-plan.md](../../05-delivery/implementation-plan.md) gets two more columns (CA, TA).
- The phone has to reach the backend over the LAN (`EXPO_PUBLIC_API_URL=http://<PC LAN IP>:5000/api/v1`). Native apps send no `Origin` header, so CORS does not apply to them; only the apps' web builds would need a CORS entry, and they are not a delivery target.
- Data the technician app creates (reports, incidents, repair quotes, pool corrections) can now be created for real instead of through Postman, so the web test flows of tasks 06–10 can use it once the TA tracks are done.

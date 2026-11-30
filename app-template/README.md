# App Template (Expo SDK 57 · Expo Router · RTK Query · twrnc)

A production-minded starter distilled from the three existing apps (customer, merchant, rider).
It contains **only the shared foundation** - no business pages (no products, hotels, orders, deliveries, maps...).
You add your own screens on top.

Verified: `npm install` ok · `tsc --noEmit` clean · `expo export --platform android` bundles.

## Quick start

```bash
cp .env.example .env        # set EXPO_PUBLIC_API_URL
npm install
npx expo start              # Expo Go works for everything in the template
```

Native build (dev client): `npx expo run:android` / `npx expo run:ios`.

## Make it *your* app (checklist)

| # | What | Where |
|---|------|-------|
| 1 | App name, slug, scheme, bundle id / package | `app.json` (`name`, `slug`, `scheme`, `ios.bundleIdentifier`, `android.package`) |
| 2 | Brand colour + fonts | `tailwind.config.js` -> `colors.primary` (one place; whole UI follows). Also `adaptiveIcon.backgroundColor` in `app.json` |
| 3 | Icons & splash | replace `assets/images/{icon,adaptive-icon,splash,favicon}.png` (placeholders are plain green) |
| 4 | API base URL | `.env` -> `EXPO_PUBLIC_API_URL` |
| 5 | App name/tagline, guest mode, OTP length, password rule | `src/config/app.ts` |
| 6 | Which backend roles may log in + where they land | `src/config/roles.ts` |
| 7 | "Profile complete?" rule | `isProfileComplete()` in `src/config/app.ts` |
| 8 | Bottom tabs | `src/config/tabs.ts` + files in `src/app/(tabs)/` |
| 9 | Onboarding copy | `SLIDES` in `src/app/(splash-screen)/index.tsx` |
| 10 | EAS project | `eas init` (adds `extra.eas.projectId`) |

## Structure

```
src/
  app/                    Expo Router screens
    index.tsx             BOOT GATE (fonts + session -> onboarding / login / profile-setup / role home)
    (splash-screen)/      onboarding slider
    (auth)/               login, register, email-verify(forgot), otp-verify, reset-password, profile-setup
    (tabs)/               index(Home) explore notifications profile   <- placeholders to replace
    (account)/            edit-profile, change-password, account-settings, about, privacy-policy, terms
    details/[id].tsx      EXAMPLE dynamic route (delete when you have a real one)
  api/                    RTK Query: baseApi (auth headers, 401 handling), authApi, pagesApi, notificationApi, types
  components/
    ui/                   AppText Button ScreenHeader AuthShell FormTextInput FormSelect FormImagePicker OtpInput
                          ConfirmModal EmptyState Skeleton MenuItem Avatar SegmentedTabs LegalPage
    navigation/           CustomTabBar (reusable per tab group)
    notification/         NotificationCard
  config/                 app.ts  env.ts  roles.ts  tabs.ts
  hooks/useAuth.ts        user, isAuthenticated, signIn(token), signOut()
  lib/                    tailwind (tw + colors)  toast  errors  validation  image  format
  store/                  store.ts  hooks.ts
  utils/                  authStorage (SecureStore)  authGuard (guest-mode prompt)
```

## Conventions (the "rules" that keep it consistent)

- **Styling**: `import tw from "@/lib/tailwind"`; colours only through tokens (`bg-primary`, `text-muted`, `border-line`, `text-danger`).
  For raw values (icon `color`, `ActivityIndicator`) use `colors` exported from the same file.
- **Text**: always `<AppText weight="semibold" cls="text-sm text-muted">` - it maps the Manrope family per weight.
- **Forms**: `react-hook-form` + `FormTextInput`/`FormSelect`/`FormImagePicker`, rules from `@/lib/validation`:
  ```tsx
  const { control, handleSubmit } = useForm<Form>();
  <FormTextInput control={control} name="email" label="Email" rules={rules.email} />
  ```
- **API calls**: add endpoints with `baseApi.injectEndpoints` in a new `src/api/xxxApi.ts`; add the cache tag to `baseApi.tagTypes`.
  - `extraOptions: { requiresAuth: true, guestData }` -> no network call for guests (no 401 spam).
  - `extraOptions: { public: true }` -> a 401 will NOT trigger "session expired" (login/register).
  - FormData bodies just work (Content-Type is left for RN to set).
- **Errors/feedback**: `errorMsg(getErrorMessage(e))`, `successMsg("...")`.
- **Auth**: `const { user, isAuthenticated, signIn, signOut } = useAuth()`. Token lives in SecureStore (`utils/authStorage`).
- **Guest browsing** (customer style): set `allowGuest: true`, wrap protected actions in `guardAuthAction(() => ...)`.

## Common tasks

**Add a screen** - create `src/app/my-screen.tsx` (or inside a group), use `<ScreenHeader title="..." />`, navigate with `router.push("/my-screen")`.
Typed routes regenerate when you run `npx expo start`.

**Add a tab** - create `src/app/(tabs)/orders.tsx`, add `{ name: "orders", label, activeIcon, inactiveIcon }` to `TAB_ITEMS`.

**Multi-role app (merchant style: several dashboards)**
1. Copy `src/app/(tabs)` to `src/app/(hotel-tab)`, `(restaurant-tab)`... and give each its own tab list
   (`<CustomTabBar items={HOTEL_TABS} />`).
2. Register each group in `src/app/_layout.tsx`.
3. Map backend role -> group in `src/config/roles.ts`. The boot gate and login already route by role.

**Image upload** - `FormImagePicker` gives a local uri; `compressImage(uri)` then `fd.append("file", toFormFile(uri))` (see `edit-profile.tsx`).

## Backend contract (Node.js) - defaults you can change in minutes

The template assumes a typical Node.js REST API (Express / NestJS / Fastify), **camelCase** JSON:

```
success  { success: true, message?, data }
failure  { success: false, message, errors? }     (any of the usual shapes works - see src/lib/errors.ts)
login    { data: { accessToken, refreshToken?, user } }   ("token" / "tokens.{accessToken,refreshToken}" also accepted - src/api/session.ts)
```

Paths (all in **`src/api/endpoints.ts`**, rename freely):

```
POST  auth/login | auth/register | auth/verify-email | auth/resend-otp | auth/logout | auth/refresh
POST  auth/forgot-password | auth/verify-reset-otp (-> data.resetToken) | auth/reset-password
GET / PATCH / DELETE  users/me            PATCH users/me/password
GET   pages/about-us | pages/privacy-policy | pages/terms-and-conditions
GET   notifications?page&limit&filter     PATCH notifications/:id/read | notifications/read-all
```

Request field names live in `src/api/authApi.ts` (e.g. `{ currentPassword, newPassword }`, `{ email, otp }`).
Pagination shape is `{ page, limit, total, totalPages }` (`src/api/types.ts`).

**Auth model**
- Single token (default): 401 => session expired => back to login.
- JWT access + refresh (common in Node): set `useRefreshToken: true` in `src/config/app.ts`.
  On 401 the app calls `POST auth/refresh { refreshToken }` once (shared across concurrent requests),
  stores the new tokens (rotation supported) and replays the failed request; if refresh fails -> login.
- Tokens are stored in the device keychain (SecureStore), never AsyncStorage.
- Roles are plain strings from `user.role`; map them in `src/config/roles.ts`.

**Backend checklist** (things the app relies on): CORS is irrelevant for native, but use HTTPS in production;
return **401** for invalid/expired token; return **403 + `code: "ACCOUNT_BLOCKED"`** to force-logout a blocked user;
accept `multipart/form-data` on `PATCH users/me` (field `avatar`) for profile photos; rate-limit OTP endpoints.

Different shape from the above? Edit only `endpoints.ts`, `authApi.ts`, `session.ts`, `types.ts`.

## Optional modules (deliberately NOT included - add only when needed)

| Need | Add |
|------|-----|
| Google sign-in | `@react-native-google-signin/google-signin` (+ config plugin, your own client IDs). Needs a dev build, not Expo Go |
| Maps / live tracking | `react-native-maps` (+ your own, **restricted** Google Maps key via EAS secret/env) |
| Push notifications | `expo-notifications` + send the Expo push token on login |
| Realtime | `socket.io-client` (Node.js) - connect after login with the access token |
| Date picker | `@react-native-community/datetimepicker` |
| Persisted redux state | `redux-persist` (only if you have non-API state to keep offline) |
| Lists with images | already have `expo-image` |

## Notes / known limits

- `react-native-render-html` is used for CMS HTML pages. It works but is flagged "unmaintained" by expo-doctor (excluded in `package.json`). Swap `LegalPage` internals if you prefer another renderer.
- The original apps carried `scripts/fix-codegen.js` (postinstall patches for Expo/RN native build issues, pinned to specific package versions). Not copied: it is version-specific. If a native build fails on your Expo patch version, re-evaluate rather than copy blindly.
- Template runs in Expo Go; `app.json` has `reactCompiler` and `typedRoutes` enabled.

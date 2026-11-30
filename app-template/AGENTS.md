# Expo SDK 57

Read the versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing Expo code.

## Conventions (read before adding code)

- Routing: Expo Router, files in `src/app`. Route groups: `(splash-screen)`, `(auth)`, `(tabs)`, `(account)`.
- Styling: `twrnc`. Import `tw` from `@/lib/tailwind`. Design tokens live ONLY in `tailwind.config.js`.
- Never hardcode colours in screens; use `bg-primary`, `text-ink`, `text-muted`, `border-line`, `text-danger` ...
- Text: use `<AppText weight="semibold" cls="text-sm text-ink">` (maps the Manrope font per weight).
- Forms: `react-hook-form` + `FormTextInput` / `FormPasswordInput` / `FormSelect` / `FormImagePicker` (they take `control` + `name`).
- API: RTK Query. Add endpoints with `baseApi.injectEndpoints` in `src/api/*Api.ts`. Add new cache tags to `baseApi.tagTypes`.
- Feedback: `successMsg()` / `errorMsg()` from `@/lib/toast`; get a readable message with `getErrorMessage(error)` from `@/lib/errors`.
- Secrets/tokens: only via `@/utils/authStorage` (SecureStore). Never hardcode API keys; use `EXPO_PUBLIC_*` env for public config only.

import type { AuthUser } from "@/api/types";

/** App-wide settings. Edit these first when starting a new app. */
export const appConfig = {
  name: "My App",
  tagline: "Welcome",
  supportEmail: "support@example.com",

  /** true  = unauthenticated users may browse the (tabs) area (customer-app style)
   *  false = login is required, no guest browsing (merchant / rider style) */
  allowGuest: false,

  /** true  = backend issues a short-lived access token + refresh token (typical JWT in Node.js):
   *           a 401 triggers POST auth/refresh once, then the request is replayed.
   *  false = single long-lived token; a 401 signs the user out. */
  useRefreshToken: false,

  otpLength: 6,
  minPasswordLength: 8,
  /** Splash is held this long (ms) after boot checks finish, so the logo is visible */
  splashMinDelay: 600,
} as const;

/**
 * A user whose profile is incomplete is sent to /(auth)/profile-setup after login.
 * Adjust to the fields your backend requires (merchant: business_name+address, rider: phone+license...).
 */
export const isProfileComplete = (user?: AuthUser | null): boolean =>
  Boolean(user?.name && user?.phone);

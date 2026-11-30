/**
 * ALL backend paths in one place (relative to EXPO_PUBLIC_API_URL).
 * Rename here to match your Node.js routes - nothing else needs to change.
 * HTTP methods + request field names live in src/api/authApi.ts.
 */
export const ENDPOINTS = {
  // auth
  login: "auth/login",
  register: "auth/register",
  verifyEmail: "auth/verify-email",
  resendEmailOtp: "auth/resend-otp",
  forgotPassword: "auth/forgot-password",
  verifyResetOtp: "auth/verify-reset-otp",
  resetPassword: "auth/reset-password",
  refresh: "auth/refresh", // only used when appConfig.useRefreshToken = true
  logout: "auth/logout",

  // current user
  profile: "users/me",
  changePassword: "users/me/password",

  // CMS pages (HTML)
  aboutUs: "pages/about-us",
  privacyPolicy: "pages/privacy-policy",
  terms: "pages/terms-and-conditions",

  // notifications
  notifications: "notifications",
  markNotificationRead: (id: string) => `notifications/${id}/read`,
  markAllNotificationsRead: "notifications/read-all",
} as const;

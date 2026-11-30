/** Public runtime config. Set EXPO_PUBLIC_API_URL in .env (see .env.example). */
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? "https://api.example.com/api"
).replace(/\/+$/, "");

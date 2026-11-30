import {
  BaseQueryFn,
  createApi,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { router } from "expo-router";
import { ENDPOINTS } from "@/api/endpoints";
import { parseTokens } from "@/api/session";
import { appConfig } from "@/config/app";
import { API_URL } from "@/config/env";
import { errorMsg } from "@/lib/toast";
import {
  clearAuthStorage,
  getAuthToken,
  getRefreshToken,
  getResetToken,
  setAuthToken,
  setRefreshToken,
} from "@/utils/authStorage";

/**
 * Per-endpoint options (set via `extraOptions` on an endpoint):
 *  - requiresAuth: skip the network call when there is no token (guest mode) and return `guestData` instead.
 *    This avoids a flood of 401s when a guest opens a screen that normally needs login.
 *  - public: do not run the global "401 => session expired" handler (login, register, otp...).
 */
export interface ApiExtraOptions {
  requiresAuth?: boolean;
  guestData?: unknown;
  public?: boolean;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${API_URL}/`,
  prepareHeaders: async (headers, { arg }) => {
    // forgot-password flow uses a temporary reset token instead of the session token
    const token = (await getAuthToken()) ?? (await getResetToken());
    if (token) headers.set("Authorization", `Bearer ${token}`);

    headers.set("Accept", "application/json");

    // Never set Content-Type for FormData - RN must generate the multipart boundary itself
    const body = typeof arg === "string" ? undefined : arg.body;
    if (body instanceof FormData) headers.delete("Content-Type");
    else headers.set("Content-Type", "application/json");

    return headers;
  },
});

type Query = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError, ApiExtraOptions>;

/** Single in-flight refresh shared by all concurrent 401s (avoids refresh-token reuse races). */
let refreshing: Promise<boolean> | null = null;

const refreshTokens = async (api: Parameters<Query>[1], extra: Parameters<Query>[2]): Promise<boolean> => {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return false;
  const res = await rawBaseQuery(
    { url: ENDPOINTS.refresh, method: "POST", body: { refreshToken } },
    api,
    { ...extra, public: true },
  );
  const { accessToken, refreshToken: next } = parseTokens(res.data);
  if (res.error || !accessToken) return false;
  await setAuthToken(accessToken);
  if (next) await setRefreshToken(next); // rotating refresh tokens
  return true;
};

let handlingSessionExpiry = false;

const baseQueryWithAuth: Query = async (args, api, extra) => {
  if (extra?.requiresAuth && !(await getAuthToken())) {
    return { data: extra.guestData ?? { data: null } };
  }

  let result = await rawBaseQuery(args, api, extra);

  // Access token expired -> try ONE refresh, then replay the original request
  if (result.error?.status === 401 && !extra?.public && appConfig.useRefreshToken && (await getRefreshToken())) {
    refreshing ??= refreshTokens(api, extra).finally(() => {
      refreshing = null;
    });
    if (await refreshing) result = await rawBaseQuery(args, api, extra);
  }

  if (result.error && !extra?.public) {
    const data = result.error.data as { code?: string; error?: { code?: string } } | undefined;
    const code = data?.code ?? data?.error?.code;
    const isBlocked = result.error.status === 403 && code === "ACCOUNT_BLOCKED";

    if ((result.error.status === 401 || isBlocked) && (await getAuthToken()) && !handlingSessionExpiry) {
      handlingSessionExpiry = true;
      try {
        await clearAuthStorage();
        api.dispatch(baseApi.util.resetApiState());
        errorMsg(isBlocked ? "Your account has been blocked." : "Your session has expired. Please sign in again.");
        router.replace("/(auth)/login");
      } finally {
        setTimeout(() => (handlingSessionExpiry = false), 2000);
      }
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithAuth,
  // Add a tag here whenever you add a cacheable resource (e.g. "Product", "Order")
  tagTypes: ["Auth", "Notification"],
  endpoints: () => ({}),
});

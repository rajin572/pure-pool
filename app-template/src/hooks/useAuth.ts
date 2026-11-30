import { router } from "expo-router";
import { useCallback } from "react";
import { baseApi } from "@/api/baseApi";
import { useGetProfileQuery, useLogoutMutation } from "@/api/authApi";
import type { AuthUser } from "@/api/types";
import { useAppDispatch } from "@/store/hooks";
import { clearAuthStorage, getRefreshToken, setAuthToken, setRefreshToken } from "@/utils/authStorage";

/**
 * One place for "who is logged in".
 *   const { user, isAuthenticated, signIn, signOut } = useAuth();
 */
export function useAuth() {
  const dispatch = useAppDispatch();
  const { data, isLoading, isFetching, refetch } = useGetProfileQuery();
  const [logoutRequest] = useLogoutMutation();

  const user: AuthUser | null = data?.data ?? null;

  /** Persist the token FIRST, then invalidate caches so profile/notifications refetch with it. */
  const signIn = useCallback(
    async (token: string, refreshToken?: string) => {
      await setAuthToken(token);
      if (refreshToken) await setRefreshToken(refreshToken);
      dispatch(baseApi.util.invalidateTags(["Auth", "Notification"]));
    },
    [dispatch],
  );

  /** Server logout is best-effort; local cleanup always happens. */
  const signOut = useCallback(async () => {
    try {
      // send the refresh token so the server can revoke it
      await logoutRequest({ refreshToken: (await getRefreshToken()) ?? undefined }).unwrap();
    } catch {
      /* token may already be invalid - ignore */
    }
    await clearAuthStorage();
    dispatch(baseApi.util.resetApiState());
    router.replace("/(auth)/login");
  }, [dispatch, logoutRequest]);

  return { user, isAuthenticated: Boolean(user), isLoading, isFetching, refetch, signIn, signOut };
}

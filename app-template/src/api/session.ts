import type { ApiResponse, AuthUser, Session } from "@/api/types";

/**
 * Backends name the token fields differently. This reads the common variants:
 *   { data: { accessToken, refreshToken, user } }   { data: { token, user } }   { data: { tokens: {...}, user } }
 * Change it here if yours differs.
 */
export function parseTokens(res: unknown): { accessToken?: string; refreshToken?: string } {
  const root = res as any;
  const d = root?.data ?? root ?? {};
  return {
    accessToken: d.accessToken ?? d.token ?? d.tokens?.accessToken ?? d.tokens?.access,
    refreshToken: d.refreshToken ?? d.tokens?.refreshToken ?? d.tokens?.refresh,
  };
}

export function parseSession(res: ApiResponse<any> | undefined): Session | null {
  const { accessToken, refreshToken } = parseTokens(res);
  const user: AuthUser | undefined = (res as any)?.data?.user ?? (res as any)?.user;
  if (!accessToken || !user) return null;
  return { accessToken, refreshToken, user };
}

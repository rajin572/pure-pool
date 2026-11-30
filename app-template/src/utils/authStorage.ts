import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * Credentials go in the OS keychain/keystore (SecureStore).
 * Non-sensitive flags go in AsyncStorage. On web SecureStore is unavailable, so we fall back.
 */
const TOKEN_KEY = "auth_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";
const RESET_TOKEN_KEY = "password_reset_token";
const ONBOARDING_KEY = "has_seen_onboarding";

const secure = {
  get: (k: string) => (Platform.OS === "web" ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k)),
  set: (k: string, v: string) =>
    Platform.OS === "web" ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v),
  del: (k: string) => (Platform.OS === "web" ? AsyncStorage.removeItem(k) : SecureStore.deleteItemAsync(k)),
};

export const getAuthToken = () => secure.get(TOKEN_KEY).catch(() => null);
export const setAuthToken = (token: string) => secure.set(TOKEN_KEY, token);

/** Only used when appConfig.useRefreshToken = true (JWT access + refresh pair). */
export const getRefreshToken = () => secure.get(REFRESH_TOKEN_KEY).catch(() => null);
export const setRefreshToken = (token: string) => secure.set(REFRESH_TOKEN_KEY, token);

/** Short-lived token issued after OTP verification in the forgot-password flow. */
export const getResetToken = () => secure.get(RESET_TOKEN_KEY).catch(() => null);
export const setResetToken = (token: string) => secure.set(RESET_TOKEN_KEY, token);
export const clearResetToken = () => secure.del(RESET_TOKEN_KEY).catch(() => undefined);

export const hasSeenOnboarding = async () => (await AsyncStorage.getItem(ONBOARDING_KEY)) === "true";
export const setHasSeenOnboarding = () => AsyncStorage.setItem(ONBOARDING_KEY, "true");

/** Wipe everything auth-related (logout, 401, account deletion). Onboarding flag is kept. */
export const clearAuthStorage = async () => {
  await Promise.all([
    secure.del(TOKEN_KEY).catch(() => undefined),
    secure.del(REFRESH_TOKEN_KEY).catch(() => undefined),
    clearResetToken(),
  ]);
};

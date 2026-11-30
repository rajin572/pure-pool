import { router } from "expo-router";
import { Alert } from "react-native";
import { getAuthToken } from "@/utils/authStorage";

/**
 * For guest-browsing apps (appConfig.allowGuest = true).
 * Runs `action` if signed in, otherwise prompts the user to sign in
 * (App Store guideline 5.1.1 friendly - login only when actually needed).
 *
 *   <Button onPress={() => guardAuthAction(() => addToCart(id))} />
 */
export async function guardAuthAction(
  action: () => void | Promise<void>,
  message = "Please sign in or create an account to continue.",
): Promise<boolean> {
  const token = await getAuthToken();
  if (token) {
    await action();
    return true;
  }
  Alert.alert("Sign in required", message, [
    { text: "Not now", style: "cancel" },
    { text: "Sign in", onPress: () => router.push("/(auth)/login") },
  ]);
  return false;
}

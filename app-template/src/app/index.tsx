import { useFonts } from "expo-font";
import { router, SplashScreen } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useGetProfileQuery } from "@/api/authApi";
import { AppText } from "@/components/ui/AppText";
import { appConfig, isProfileComplete } from "@/config/app";
import { getHomeRoute } from "@/config/roles";
import tw, { colors } from "@/lib/tailwind";
import { hasSeenOnboarding } from "@/utils/authStorage";

// Keep the native splash visible until fonts + session check are done
SplashScreen.preventAutoHideAsync();

/**
 * BOOT GATE - decides where the app opens:
 *   no session            -> onboarding (first run) or login
 *   session, profile todo -> /(auth)/profile-setup
 *   session               -> role home (src/config/roles.ts)
 * Guest-browsing apps (appConfig.allowGuest) go to the tabs instead of login.
 */
export default function Index() {
  const [fontsLoaded, fontError] = useFonts({
    "Manrope-Regular": require("../../assets/font/Manrope-Regular.ttf"),
    "Manrope-Medium": require("../../assets/font/Manrope-Medium.ttf"),
    "Manrope-SemiBold": require("../../assets/font/Manrope-SemiBold.ttf"),
    "Manrope-Bold": require("../../assets/font/Manrope-Bold.ttf"),
  });
  const { data, isLoading, isFetching } = useGetProfileQuery();

  const ready = (fontsLoaded || !!fontError) && !isLoading && !isFetching;

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;

    (async () => {
      const user = data?.data ?? null;
      const seen = await hasSeenOnboarding();
      await new Promise((r) => setTimeout(r, appConfig.splashMinDelay));
      if (cancelled) return;
      await SplashScreen.hideAsync();

      if (user) {
        const home = getHomeRoute(user.role);
        if (!home) return router.replace("/(auth)/login"); // token belongs to another app's role
        if (!isProfileComplete(user)) return router.replace("/(auth)/profile-setup");
        return router.replace(home);
      }
      if (appConfig.allowGuest && seen) return router.replace("/(tabs)");
      router.replace(seen ? "/(auth)/login" : "/(splash-screen)");
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, data]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <View style={tw`flex-1 bg-white items-center justify-center`}>
      <ActivityIndicator size="large" color={colors.primary} />
      <AppText cls="text-muted mt-3 text-sm">Loading...</AppText>
    </View>
  );
}

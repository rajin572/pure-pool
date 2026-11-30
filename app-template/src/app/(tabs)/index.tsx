import { router } from "expo-router";
import { RefreshControl, ScrollView, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Avatar from "@/components/ui/Avatar";
import { AppText } from "@/components/ui/AppText";
import { appConfig } from "@/config/app";
import { useAuth } from "@/hooks/useAuth";
import tw, { colors } from "@/lib/tailwind";

/** HOME - placeholder. Replace the sections below with your real home content. */
export default function Home() {
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, isFetching, refetch } = useAuth();

  return (
    <ScrollView
      style={tw`flex-1 bg-white`}
      contentContainerStyle={[tw`px-5 pb-8`, { paddingTop: insets.top + 16 }]}
      refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={colors.primary} colors={[colors.primary]} />}
    >
      <View style={tw`flex-row items-center justify-between`}>
        <View style={tw`flex-1 pr-3`}>
          <AppText cls="text-sm text-muted">Hello,</AppText>
          <AppText weight="bold" cls="text-xl" numberOfLines={1}>
            {isAuthenticated ? user?.name : appConfig.tagline}
          </AppText>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => router.push("/(tabs)/profile")}>
          <Avatar uri={user?.avatar} name={user?.name} size={44} />
        </TouchableOpacity>
      </View>

      {/* EXAMPLE card - delete and build your own */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push("/details/1")}
        style={tw`mt-6 bg-primary rounded-3xl p-5`}
      >
        <AppText weight="bold" cls="text-white text-lg">
          Your content goes here
        </AppText>
        <AppText cls="text-white/80 text-sm mt-1">
          This is the template home screen. Tap to open an example details page.
        </AppText>
      </TouchableOpacity>
    </ScrollView>
  );
}

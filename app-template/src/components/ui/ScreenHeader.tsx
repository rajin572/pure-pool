import { Ionicons } from "@expo/vector-icons";
import { Href, router } from "expo-router";
import { ReactNode } from "react";
import { TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText } from "@/components/ui/AppText";
import tw, { colors } from "@/lib/tailwind";

interface ScreenHeaderProps {
  title?: string;
  showBack?: boolean;
  /** where to go when there is no history (deep link / cold start) */
  fallbackRoute?: Href;
  onBack?: () => void;
  right?: ReactNode;
}

/** Coloured top bar with back button + title. Handles the status-bar inset itself. */
export default function ScreenHeader({
  title,
  showBack = true,
  fallbackRoute = "/(tabs)",
  onBack,
  right,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  const goBack = () => {
    if (onBack) return onBack();
    if (router.canGoBack()) router.back();
    else router.replace(fallbackRoute);
  };

  return (
    <View style={[tw`bg-primary px-5 pb-4 rounded-b-xl`, { paddingTop: insets.top + 12 }]}>
      <View style={tw`flex-row items-center gap-x-3`}>
        {showBack ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={goBack}
            hitSlop={10}
            style={tw`w-8 h-8 rounded-full border border-white items-center justify-center`}
          >
            <Ionicons name="chevron-back" size={16} color={colors.white} />
          </TouchableOpacity>
        ) : null}
        {title ? (
          <AppText weight="semibold" cls="text-white text-lg flex-1" numberOfLines={1}>
            {title}
          </AppText>
        ) : (
          <View style={tw`flex-1`} />
        )}
        {right}
      </View>
    </View>
  );
}

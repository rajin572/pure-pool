import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import EmptyState from "@/components/ui/EmptyState";
import { AppText } from "@/components/ui/AppText";
import tw from "@/lib/tailwind";

/** EXPLORE - placeholder second tab (list / search / orders / bookings in the real apps). */
export default function Explore() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[tw`flex-1 bg-white`, { paddingTop: insets.top + 16 }]}>
      <AppText weight="bold" cls="text-xl px-5">
        Explore
      </AppText>
      <EmptyState icon="compass-outline" title="Nothing here yet" message="Build your list or search screen here." />
    </View>
  );
}

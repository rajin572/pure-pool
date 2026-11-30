import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import ScreenHeader from "@/components/ui/ScreenHeader";
import tw from "@/lib/tailwind";

/**
 * EXAMPLE dynamic route (/details/123). Copy this file as the starting point for any
 * "item details" screen: read the id, fetch with an RTK Query hook, show skeleton/error/content.
 * Delete it once you have a real one.
 */
export default function DetailsExample() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={tw`flex-1 bg-white`}>
      <ScreenHeader title="Details" />
      <View style={tw`p-5`}>
        <AppText weight="bold" cls="text-lg">
          Item #{id}
        </AppText>
        <AppText cls="text-sm text-muted mt-2">Example details screen.</AppText>
      </View>
    </View>
  );
}

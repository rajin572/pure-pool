import { Image } from "expo-image";
import { View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import tw from "@/lib/tailwind";

/** Round avatar: shows the image, or the initials when there is no image. */
export default function Avatar({ uri, name, size = 80 }: { uri?: string | null; name?: string; size?: number }) {
  const initials = (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return uri ? (
    <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />
  ) : (
    <View
      style={[tw`bg-primary-soft items-center justify-center`, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <AppText weight="bold" cls="text-primary" style={{ fontSize: size / 2.8 }}>
        {initials || "?"}
      </AppText>
    </View>
  );
}

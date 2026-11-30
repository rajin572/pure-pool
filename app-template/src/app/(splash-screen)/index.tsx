import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText } from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import { appConfig } from "@/config/app";
import tw, { colors } from "@/lib/tailwind";
import { setHasSeenOnboarding } from "@/utils/authStorage";

interface Slide {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

// EDIT: your onboarding copy. Swap the icon for an <Image/> when you have artwork.
const SLIDES: Slide[] = [
  { id: "1", icon: "sparkles-outline", title: `Welcome to ${appConfig.name}`, description: "Everything you need, in one simple app." },
  { id: "2", icon: "flash-outline", title: "Fast and easy", description: "Get things done in just a few taps." },
  { id: "3", icon: "shield-checkmark-outline", title: "Safe and secure", description: "Your data stays private and protected." },
];

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);
  const last = index === SLIDES.length - 1;

  const finish = async () => {
    await setHasSeenOnboarding();
    router.replace(appConfig.allowGuest ? "/(tabs)" : "/(auth)/login");
  };

  const next = () => (last ? finish() : listRef.current?.scrollToIndex({ index: index + 1, animated: true }));

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== index) setIndex(i);
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-white`}>
      <View style={tw`flex-row justify-end px-6 pt-2 h-10`}>
        {!last ? (
          <TouchableOpacity onPress={finish} accessibilityRole="button" style={tw`py-1.5 px-3 rounded-full bg-gray-100`}>
            <AppText weight="semibold" cls="text-xs text-muted">
              Skip
            </AppText>
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(s) => s.id}
        renderItem={({ item }) => (
          <View style={[tw`flex-1 items-center justify-center px-8`, { width }]}>
            <View style={tw`w-40 h-40 rounded-full bg-primary-soft items-center justify-center mb-10`}>
              <Ionicons name={item.icon} size={72} color={colors.primary} />
            </View>
            <AppText weight="bold" cls="text-3xl text-center mb-3">
              {item.title}
            </AppText>
            <AppText cls="text-base text-muted text-center leading-6">{item.description}</AppText>
          </View>
        )}
      />

      <View style={tw`px-6 pb-8`}>
        <View style={tw`flex-row items-center justify-center gap-x-2 mb-6`}>
          {SLIDES.map((s, i) => (
            <View key={s.id} style={tw`h-2.5 rounded-full ${i === index ? "w-8 bg-primary" : "w-2.5 bg-gray-300"}`} />
          ))}
        </View>
        <Button text={last ? "Get started" : "Next"} onPress={next} />
      </View>
    </SafeAreaView>
  );
}

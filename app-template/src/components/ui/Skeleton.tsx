import { useEffect, useRef } from "react";
import { Animated, DimensionValue, View } from "react-native";
import tw from "@/lib/tailwind";

/** Pulsing placeholder block. Compose several to build a screen-specific skeleton. */
export function Skeleton({
  width = "100%",
  height = 14,
  radius = 8,
  cls = "",
}: {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  cls?: string;
}) {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[tw`bg-gray-200 ${cls}`, { width, height, borderRadius: radius, opacity }]}
    />
  );
}

/** Ready-made list skeleton: avatar + two lines, repeated. */
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <View style={tw`px-5 pt-4 gap-y-4`}>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={tw`flex-row items-center gap-x-3`}>
          <Skeleton width={44} height={44} radius={22} />
          <View style={tw`flex-1 gap-y-2`}>
            <Skeleton width="60%" height={12} />
            <Skeleton width="90%" height={10} />
          </View>
        </View>
      ))}
    </View>
  );
}

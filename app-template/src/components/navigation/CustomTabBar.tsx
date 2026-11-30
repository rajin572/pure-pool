import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import type { Tabs } from "expo-router";
import { TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText } from "@/components/ui/AppText";
import type { TabItem } from "@/config/tabs";
import tw, { colors } from "@/lib/tailwind";

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

/**
 * Pill-style bottom tab bar (active tab expands with its label).
 * Reusable for every tab group - pass that group's own `items`:
 *   <Tabs tabBar={(p) => <CustomTabBar {...p} items={TAB_ITEMS} />}>
 * Routes not listed in `items` (or with `href: null`) are hidden automatically.
 */
export default function CustomTabBar({
  state,
  descriptors,
  navigation,
  items,
}: BottomTabBarProps & { items: TabItem[] }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        tw`bg-white flex-row items-center justify-around px-3 py-2 border-t border-gray-100`,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      {state.routes.map((route, index) => {
        const item = items.find((i) => i.name === route.name);
        if (!item) return null; // hidden route

        const focused = state.index === index;
        const { options } = descriptors[route.key];

        const onPress = () => {
          const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? item.label}
            onPress={onPress}
            activeOpacity={0.7}
            style={tw`${focused ? "flex-row items-center bg-primary-soft px-4 py-2.5 rounded-full" : "p-2.5 items-center justify-center"}`}
          >
            <Ionicons
              name={focused ? item.activeIcon : item.inactiveIcon}
              size={22}
              color={focused ? colors.primary : "#555D67"}
            />
            {focused ? (
              <AppText weight="semibold" cls="text-primary text-sm ml-2">
                {item.label}
              </AppText>
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

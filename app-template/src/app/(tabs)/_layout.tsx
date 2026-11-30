import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import CustomTabBar from "@/components/navigation/CustomTabBar";
import { TAB_ITEMS } from "@/config/tabs";

/**
 * Main tab group. Tabs are defined in src/config/tabs.ts.
 * To add a tab: create the screen file here + add an entry in TAB_ITEMS + a <Tabs.Screen/> below.
 * To keep a screen inside the group but out of the bar: <Tabs.Screen name="x" options={{ href: null }} />
 */
export default function TabsLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs tabBar={(props) => <CustomTabBar {...props} items={TAB_ITEMS} />} screenOptions={{ headerShown: false }}>
        {TAB_ITEMS.map((t) => (
          <Tabs.Screen key={t.name} name={t.name} options={{ title: t.label }} />
        ))}
      </Tabs>
    </>
  );
}

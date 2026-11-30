import type { Ionicons } from "@expo/vector-icons";

export interface TabItem {
  /** must match the file name in src/app/(tabs)/ ("index" = index.tsx) */
  name: string;
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
}

/** Bottom tab bar definition. Add/remove a tab = add/remove an entry + the matching screen file. */
export const TAB_ITEMS: TabItem[] = [
  { name: "index", label: "Home", activeIcon: "home", inactiveIcon: "home-outline" },
  { name: "explore", label: "Explore", activeIcon: "compass", inactiveIcon: "compass-outline" },
  {
    name: "notifications",
    label: "Alerts",
    activeIcon: "notifications",
    inactiveIcon: "notifications-outline",
  },
  { name: "profile", label: "Profile", activeIcon: "person", inactiveIcon: "person-outline" },
];

import type { Href } from "expo-router";

/**
 * Role -> home route map, used by the boot gate (src/app/index.tsx) and after login.
 *
 * Single-role app (customer / rider): keep one entry.
 * Multi-role app (merchant: e-commerce / hotel / restaurant / bus):
 *   1. create one tab group per role: src/app/(hotel-tab)/_layout.tsx, ...
 *      (copy src/app/(tabs) and give each its own TAB_ITEMS for <CustomTabBar />)
 *   2. register the groups in src/app/_layout.tsx
 *   3. add one line per backend role here.
 */
export const roleToRoute: Record<string, Href> = {
  USER: "/(tabs)",
  // HOTEL_MERCHANT: "/(hotel-tab)",
  // RIDER: "/(rider-tab)",
};

/** Resolve the landing route for a role, or null when the role is not allowed in this app. */
export const getHomeRoute = (role?: string | null): Href | null =>
  (role && roleToRoute[role]) || null;

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

/** Account / info pages pushed on top of the tabs (profile sub-pages, legal pages). */
export default function AccountLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />
    </>
  );
}

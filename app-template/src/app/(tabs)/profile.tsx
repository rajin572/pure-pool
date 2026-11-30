import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Avatar from "@/components/ui/Avatar";
import { AppText } from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import MenuItem from "@/components/ui/MenuItem";
import { useAuth } from "@/hooks/useAuth";
import tw from "@/lib/tailwind";

/** PROFILE tab - header + menu. Add a row = add a <MenuItem/> and a route in src/app/(account). */
export default function Profile() {
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, signOut } = useAuth();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const doLogout = async () => {
    setLoggingOut(true);
    await signOut();
    setLoggingOut(false);
    setConfirmLogout(false);
  };

  return (
    <ScrollView style={tw`flex-1 bg-white`} contentContainerStyle={[tw`pb-10`, { paddingTop: insets.top + 16 }]}>
      <View style={tw`items-center px-5 mb-6`}>
        <Avatar uri={user?.avatar} name={user?.name} size={88} />
        {isAuthenticated ? (
          <>
            <AppText weight="bold" cls="text-lg mt-3">
              {user?.name}
            </AppText>
            <AppText cls="text-sm text-muted">{user?.email}</AppText>
          </>
        ) : (
          <View style={tw`mt-4 w-48`}>
            <Button text="Sign in" onPress={() => router.push("/(auth)/login")} />
          </View>
        )}
      </View>

      <View style={tw`mx-5 rounded-2xl border border-line overflow-hidden`}>
        {isAuthenticated ? (
          <>
            <MenuItem icon="person-outline" title="Personal information" onPress={() => router.push("/edit-profile")} />
            <MenuItem icon="settings-outline" title="Account settings" onPress={() => router.push("/account-settings")} />
          </>
        ) : null}
        <MenuItem icon="information-circle-outline" title="About us" onPress={() => router.push("/about")} />
        <MenuItem icon="shield-checkmark-outline" title="Privacy policy" onPress={() => router.push("/privacy-policy")} />
        <MenuItem
          icon="document-text-outline"
          title="Terms of service"
          onPress={() => router.push("/terms")}
          isLast={!isAuthenticated}
        />
        {isAuthenticated ? (
          <MenuItem icon="log-out-outline" title="Log out" destructive isLast onPress={() => setConfirmLogout(true)} />
        ) : null}
      </View>

      <ConfirmModal
        visible={confirmLogout}
        title="Log out?"
        message="You will need to sign in again to access your account."
        confirmText="Log out"
        loading={loggingOut}
        onConfirm={doLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </ScrollView>
  );
}

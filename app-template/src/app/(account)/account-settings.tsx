import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useDeleteAccountMutation } from "@/api/authApi";
import { baseApi } from "@/api/baseApi";
import ConfirmModal from "@/components/ui/ConfirmModal";
import MenuItem from "@/components/ui/MenuItem";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { getErrorMessage } from "@/lib/errors";
import tw from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { useAppDispatch } from "@/store/hooks";
import { clearAuthStorage } from "@/utils/authStorage";

export default function AccountSettings() {
  const dispatch = useAppDispatch();
  const [deleteAccount, { isLoading }] = useDeleteAccountMutation();
  const [confirm, setConfirm] = useState(false);

  // Account deletion in-app is REQUIRED by Apple (5.1.1(v)) and Google Play for apps with sign-up.
  const onDelete = async () => {
    try {
      const res = await deleteAccount().unwrap();
      await clearAuthStorage();
      dispatch(baseApi.util.resetApiState());
      successMsg(res.message ?? "Your account has been deleted");
      router.replace("/(auth)/login");
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not delete your account"));
    } finally {
      setConfirm(false);
    }
  };

  return (
    <View style={tw`flex-1 bg-white`}>
      <ScreenHeader title="Account settings" />
      <View style={tw`mx-5 mt-6 rounded-2xl border border-line overflow-hidden`}>
        <MenuItem icon="lock-closed-outline" title="Change password" onPress={() => router.push("/change-password")} />
        <MenuItem icon="trash-outline" title="Delete account" destructive isLast onPress={() => setConfirm(true)} />
      </View>

      <ConfirmModal
        visible={confirm}
        title="Delete account?"
        message="Your account and personal data will be permanently removed. This cannot be undone."
        confirmText="Delete permanently"
        loading={isLoading}
        onConfirm={onDelete}
        onCancel={() => setConfirm(false)}
      />
    </View>
  );
}

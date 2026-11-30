import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useChangePasswordMutation } from "@/api/authApi";
import Button from "@/components/ui/Button";
import { FormTextInput } from "@/components/ui/FormTextInput";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { getErrorMessage } from "@/lib/errors";
import tw from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { rules } from "@/lib/validation";

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ChangePassword() {
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const { control, handleSubmit, getValues, reset } = useForm<PasswordForm>({
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (v: PasswordForm) => {
    try {
      const res = await changePassword({ currentPassword: v.currentPassword, newPassword: v.newPassword }).unwrap();
      successMsg(res.message ?? "Password changed");
      reset();
      router.back();
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not change your password"));
    }
  };

  return (
    <KeyboardAvoidingView style={tw`flex-1 bg-white`} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScreenHeader title="Change password" />
      <ScrollView contentContainerStyle={tw`px-5 pt-6 pb-10 gap-y-4`} keyboardShouldPersistTaps="handled">
        <FormTextInput control={control} name="currentPassword" label="Current password" rules={{ required: "Current password is required" }} isPassword autoComplete="current-password" />
        <FormTextInput
          control={control}
          name="newPassword"
          label="New password"
          rules={{
            ...rules.password,
            validate: (v: string) => v !== getValues("currentPassword") || "New password must be different",
          }}
          isPassword
          autoComplete="new-password"
        />
        <FormTextInput
          control={control}
          name="confirmPassword"
          label="Confirm new password"
          rules={rules.confirmPassword(() => getValues("newPassword"))}
          isPassword
          autoComplete="new-password"
        />
        <Button text="Update password" onPress={handleSubmit(onSubmit)} isLoading={isLoading} cls="mt-4" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

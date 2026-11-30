import { router, useLocalSearchParams } from "expo-router";
import { useForm } from "react-hook-form";
import { View } from "react-native";
import { useResetPasswordMutation } from "@/api/authApi";
import AuthShell from "@/components/ui/AuthShell";
import Button from "@/components/ui/Button";
import { FormTextInput } from "@/components/ui/FormTextInput";
import { getErrorMessage } from "@/lib/errors";
import tw from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { rules } from "@/lib/validation";
import { clearResetToken, getResetToken } from "@/utils/authStorage";

interface ResetForm {
  password: string;
  confirmPassword: string;
}

/** Forgot password - step 3: choose a new password using the token from the OTP step. */
export default function ResetPassword() {
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const { control, handleSubmit, getValues } = useForm<ResetForm>({
    defaultValues: { password: "", confirmPassword: "" },
  });
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const onSubmit = async (values: ResetForm) => {
    const token = await getResetToken();
    if (!token) {
      errorMsg("Your reset session expired. Please request a new code.");
      return router.replace("/(auth)/email-verify");
    }
    try {
      const res = await resetPassword({ email, password: values.password, resetToken: token }).unwrap();
      await clearResetToken();
      successMsg(res.message ?? "Password updated. Please sign in.");
      router.replace("/(auth)/login");
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not reset your password"));
    }
  };

  return (
    <AuthShell title="New password" subtitle="Choose a strong password you haven't used before.">
      <View style={tw`gap-y-4`}>
        <FormTextInput control={control} name="password" label="New password" icon="lock-closed-outline" rules={rules.password} isPassword autoComplete="new-password" />
        <FormTextInput
          control={control}
          name="confirmPassword"
          label="Confirm password"
          icon="lock-closed-outline"
          rules={rules.confirmPassword(() => getValues("password"))}
          isPassword
          autoComplete="new-password"
        />
      </View>
      <Button text="Update password" onPress={handleSubmit(onSubmit)} isLoading={isLoading} cls="mt-8" />
    </AuthShell>
  );
}

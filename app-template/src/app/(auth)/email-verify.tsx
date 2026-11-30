import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { useForgotPasswordMutation } from "@/api/authApi";
import AuthShell from "@/components/ui/AuthShell";
import Button from "@/components/ui/Button";
import { FormTextInput } from "@/components/ui/FormTextInput";
import { getErrorMessage } from "@/lib/errors";
import { errorMsg, successMsg } from "@/lib/toast";
import { rules } from "@/lib/validation";

/** Forgot password - step 1: ask for the account email and send a code. */
export default function EmailVerify() {
  const { control, handleSubmit } = useForm<{ email: string }>({ defaultValues: { email: "" } });
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const onSubmit = async ({ email }: { email: string }) => {
    try {
      const res = await forgotPassword({ email: email.trim() }).unwrap();
      successMsg(res.message ?? "Verification code sent");
      router.push(`/(auth)/otp-verify?mode=reset&email=${encodeURIComponent(email.trim())}`);
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not send the code"));
    }
  };

  return (
    <AuthShell title="Forgot password" subtitle="Enter the email you used to sign up and we'll send you a code.">
      <FormTextInput
        control={control}
        name="email"
        label="Email"
        icon="mail-outline"
        placeholder="you@example.com"
        rules={rules.email}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Button text="Send code" onPress={handleSubmit(onSubmit)} isLoading={isLoading} cls="mt-8" />
    </AuthShell>
  );
}

import { router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { TouchableOpacity, View } from "react-native";
import { useRegisterMutation } from "@/api/authApi";
import { AppText } from "@/components/ui/AppText";
import AuthShell from "@/components/ui/AuthShell";
import Button from "@/components/ui/Button";
import { FormTextInput } from "@/components/ui/FormTextInput";
import { getErrorMessage } from "@/lib/errors";
import tw, { colors } from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { rules } from "@/lib/validation";
import { Ionicons } from "@expo/vector-icons";

interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export default function Register() {
  const [accepted, setAccepted] = useState(false);
  const [showTermsError, setShowTermsError] = useState(false);
  const { control, handleSubmit, getValues } = useForm<RegisterForm>({
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
  });
  const [register, { isLoading }] = useRegisterMutation();

  const onSubmit = async (values: RegisterForm) => {
    if (!accepted) return setShowTermsError(true);
    try {
      const { confirmPassword: _ignored, ...payload } = values; // match is validated client-side only
      const res = await register({ ...payload, email: values.email.trim(), name: values.name.trim() }).unwrap();
      successMsg(res.message ?? "Account created. Check your email for the code.");
      router.push(`/(auth)/otp-verify?mode=register&email=${encodeURIComponent(values.email.trim())}`);
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not create your account"));
    }
  };

  return (
    <AuthShell title="Create account" subtitle="It only takes a minute." fallbackRoute="/(auth)/login">
      <View style={tw`gap-y-4`}>
        <FormTextInput control={control} name="name" label="Full name" icon="person-outline" placeholder="Your name" rules={{ required: "Name is required" }} autoCapitalize="words" autoComplete="name" />
        <FormTextInput control={control} name="email" label="Email" icon="mail-outline" placeholder="you@example.com" rules={rules.email} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <FormTextInput control={control} name="phone" label="Phone" icon="call-outline" placeholder="+1 555 000 0000" rules={rules.phone} keyboardType="phone-pad" autoComplete="tel" />
        <FormTextInput control={control} name="password" label="Password" icon="lock-closed-outline" placeholder="Min. 8 characters" rules={rules.password} isPassword autoComplete="new-password" />
        <FormTextInput control={control} name="confirmPassword" label="Confirm password" icon="lock-closed-outline" placeholder="Repeat password" rules={rules.confirmPassword(() => getValues("password"))} isPassword autoComplete="new-password" />
      </View>

      <TouchableOpacity
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
        onPress={() => {
          setAccepted((v) => !v);
          setShowTermsError(false);
        }}
        style={tw`flex-row items-center gap-x-2 mt-5`}
      >
        <Ionicons name={accepted ? "checkbox" : "square-outline"} size={22} color={showTermsError ? colors.danger : colors.primary} />
        <AppText cls="text-xs text-muted flex-1">
          I agree to the{" "}
          <AppText weight="semibold" cls="text-xs text-primary" onPress={() => router.push("/terms")}>
            Terms
          </AppText>{" "}
          and{" "}
          <AppText weight="semibold" cls="text-xs text-primary" onPress={() => router.push("/privacy-policy")}>
            Privacy Policy
          </AppText>
        </AppText>
      </TouchableOpacity>
      {showTermsError ? <AppText cls="text-xs text-danger mt-1 ml-1">Please accept the terms to continue</AppText> : null}

      <Button text="Create account" onPress={handleSubmit(onSubmit)} isLoading={isLoading} cls="mt-6" />

      <View style={tw`flex-row justify-center gap-x-1`}>
        <AppText cls="text-sm text-muted">Already have an account?</AppText>
        <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
          <AppText weight="bold" cls="text-sm text-primary">
            Sign in
          </AppText>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}

import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import {
  useForgotPasswordMutation,
  useResendEmailOtpMutation,
  useVerifyEmailOtpMutation,
  useVerifyResetOtpMutation,
} from "@/api/authApi";
import { AppText } from "@/components/ui/AppText";
import AuthShell from "@/components/ui/AuthShell";
import Button from "@/components/ui/Button";
import OtpInput from "@/components/ui/OtpInput";
import { appConfig } from "@/config/app";
import { getErrorMessage } from "@/lib/errors";
import tw from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { setResetToken } from "@/utils/authStorage";

const RESEND_SECONDS = 60;

/**
 * Shared OTP screen. Query params: email, mode = "register" | "reset"
 *  register -> verify email, then go to login
 *  reset    -> verify code, store the reset token, go to reset-password
 */
export default function OtpVerify() {
  const { email = "", mode = "register" } = useLocalSearchParams<{ email?: string; mode?: "register" | "reset" }>();
  const isReset = mode === "reset";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  const [verifyEmail, { isLoading: v1 }] = useVerifyEmailOtpMutation();
  const [verifyReset, { isLoading: v2 }] = useVerifyResetOtpMutation();
  const [resendEmail, { isLoading: r1 }] = useResendEmailOtpMutation();
  const [resendReset, { isLoading: r2 }] = useForgotPasswordMutation();

  // resend cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const onVerify = async () => {
    if (otp.length < appConfig.otpLength) return setError(`Enter all ${appConfig.otpLength} digits`);
    setError("");
    try {
      if (isReset) {
        const res = await verifyReset({ email, otp }).unwrap();
        const token = res.data?.resetToken;
        if (!token) return errorMsg(res.message ?? "Could not verify the code");
        await setResetToken(token);
        router.replace(`/(auth)/reset-password?email=${encodeURIComponent(email)}`);
      } else {
        const res = await verifyEmail({ email, otp }).unwrap();
        successMsg(res.message ?? "Email verified. You can now sign in.");
        router.replace("/(auth)/login");
      }
    } catch (e) {
      setError(getErrorMessage(e, "Invalid code"));
    }
  };

  const onResend = async () => {
    try {
      const res = isReset ? await resendReset({ email }).unwrap() : await resendEmail({ email }).unwrap();
      setOtp("");
      setCooldown(RESEND_SECONDS);
      successMsg(res.message ?? "A new code was sent");
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not resend the code"));
    }
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle={`Enter the ${appConfig.otpLength}-digit code we sent to ${email}`}
      fallbackRoute={isReset ? "/(auth)/email-verify" : "/(auth)/register"}
    >
      <OtpInput value={otp} onChange={(v) => { setOtp(v); setError(""); }} length={appConfig.otpLength} error={error} />

      <Button text="Verify" onPress={onVerify} isLoading={v1 || v2} cls="mt-8" />

      <View style={tw`flex-row justify-center items-center gap-x-1`}>
        <AppText cls="text-sm text-muted">Didn't get a code?</AppText>
        <TouchableOpacity onPress={onResend} disabled={cooldown > 0 || r1 || r2}>
          <AppText weight="bold" cls={`text-sm ${cooldown > 0 ? "text-muted" : "text-primary"}`}>
            {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
          </AppText>
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
}

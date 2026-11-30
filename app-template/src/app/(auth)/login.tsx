import { router } from "expo-router";
import { useForm } from "react-hook-form";
import { TouchableOpacity, View } from "react-native";
import { useLoginMutation } from "@/api/authApi";
import { parseSession } from "@/api/session";
import { AppText } from "@/components/ui/AppText";
import AuthShell from "@/components/ui/AuthShell";
import Button from "@/components/ui/Button";
import { FormTextInput } from "@/components/ui/FormTextInput";
import { appConfig, isProfileComplete } from "@/config/app";
import { getHomeRoute } from "@/config/roles";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/lib/errors";
import tw from "@/lib/tailwind";
import { errorMsg, successMsg } from "@/lib/toast";
import { rules } from "@/lib/validation";

interface LoginForm {
  email: string;
  password: string;
}

export default function Login() {
  const { control, handleSubmit } = useForm<LoginForm>({ defaultValues: { email: "", password: "" } });
  const [login, { isLoading }] = useLoginMutation();
  const { signIn } = useAuth();

  const onSubmit = async (values: LoginForm) => {
    try {
      const res = await login({ email: values.email.trim(), password: values.password }).unwrap();
      const session = parseSession(res);
      if (!session) return errorMsg("Login failed", "No session was returned by the server.");
      const { accessToken, refreshToken, user } = session;

      // A merchant account must not be able to sign into the customer app (and vice versa)
      const home = getHomeRoute(user.role);
      if (!home) return errorMsg("Wrong app", "This account can't be used in this app.");

      await signIn(accessToken, refreshToken);
      successMsg(res.message ?? "Welcome back!");
      router.replace(isProfileComplete(user) ? home : "/(auth)/profile-setup");
    } catch (e) {
      errorMsg(getErrorMessage(e, "Could not sign in"));
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in with your email and password."
      fallbackRoute={appConfig.allowGuest ? "/(tabs)" : "/(splash-screen)"}
      showBack={router.canGoBack()}
    >
      <View style={tw`gap-y-4`}>
        <FormTextInput
          control={control}
          name="email"
          label="Email"
          icon="mail-outline"
          placeholder="you@example.com"
          rules={rules.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <FormTextInput
          control={control}
          name="password"
          label="Password"
          icon="lock-closed-outline"
          placeholder="Your password"
          rules={rules.password}
          isPassword
          autoComplete="password"
          textContentType="password"
        />
        <TouchableOpacity onPress={() => router.push("/(auth)/email-verify")} style={tw`self-end -mt-1`}>
          <AppText weight="medium" cls="text-sm text-primary">
            Forgot password?
          </AppText>
        </TouchableOpacity>
      </View>

      <Button text="Sign in" onPress={handleSubmit(onSubmit)} isLoading={isLoading} cls="mt-7" />

      <View style={tw`flex-row justify-center gap-x-1 mt-2`}>
        <AppText cls="text-sm text-muted">Don't have an account?</AppText>
        <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
          <AppText weight="bold" cls="text-sm text-primary">
            Sign up
          </AppText>
        </TouchableOpacity>
      </View>

      {appConfig.allowGuest ? (
        <TouchableOpacity onPress={() => router.replace("/(tabs)")} style={tw`mt-6 items-center`}>
          <AppText weight="semibold" cls="text-sm text-primary underline">
            Continue as guest
          </AppText>
        </TouchableOpacity>
      ) : null}

      {/* Social login (Google/Apple) is intentionally not included - see README "Optional modules". */}
    </AuthShell>
  );
}

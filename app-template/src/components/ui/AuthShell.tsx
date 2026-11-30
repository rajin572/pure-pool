import { Href } from "expo-router";
import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import ScreenHeader from "@/components/ui/ScreenHeader";
import tw from "@/lib/tailwind";

interface AuthShellProps {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  showBack?: boolean;
  fallbackRoute?: Href;
}

/**
 * Layout shared by every auth screen: coloured header (title + subtitle) over a
 * white rounded sheet containing a keyboard-safe scrolling form.
 * (The three original apps copy-pasted this block into 5+ screens each.)
 */
export default function AuthShell({
  title,
  subtitle,
  children,
  showBack = true,
  fallbackRoute = "/(auth)/login",
}: AuthShellProps) {
  return (
    <KeyboardAvoidingView
      style={tw`flex-1 bg-primary`}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScreenHeader showBack={showBack} fallbackRoute={fallbackRoute} />
      <View style={tw`px-5 pt-2 pb-6`}>
        <AppText weight="bold" cls="text-white text-2xl mb-1.5">
          {title}
        </AppText>
        {subtitle ? (
          <AppText cls="text-white/80 text-sm leading-5">{subtitle}</AppText>
        ) : null}
      </View>

      <View style={tw`flex-1 bg-white rounded-t-[36px]`}>
        <ScrollView
          contentContainerStyle={tw`px-6 pt-8 pb-10`}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

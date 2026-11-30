import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import Button from "@/components/ui/Button";
import tw, { colors } from "@/lib/tailwind";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  actionText?: string;
  onAction?: () => void;
}

/** Use for empty lists, "no results", and failed loads (with a retry action). */
export default function EmptyState({
  icon = "file-tray-outline",
  title,
  message,
  actionText,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={tw`flex-1 items-center justify-center px-8 py-12`}>
      <View style={tw`w-16 h-16 rounded-full bg-primary-soft items-center justify-center mb-4`}>
        <Ionicons name={icon} size={30} color={colors.primary} />
      </View>
      <AppText weight="bold" cls="text-base text-center">
        {title}
      </AppText>
      {message ? <AppText cls="text-sm text-muted text-center mt-1.5 leading-5">{message}</AppText> : null}
      {actionText && onAction ? (
        <View style={tw`mt-5 w-44`}>
          <Button text={actionText} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

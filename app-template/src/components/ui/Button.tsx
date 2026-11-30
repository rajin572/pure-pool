import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, GestureResponderEvent, TouchableOpacity, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import tw, { colors } from "@/lib/tailwind";

type Variant = "primary" | "outline" | "danger" | "ghost";

interface ButtonProps {
  text: string;
  onPress?: (e: GestureResponderEvent) => void;
  variant?: Variant;
  isLoading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  /** extra classes for the outer touchable, e.g. cls="mt-4" */
  cls?: string;
}

const BG: Record<Variant, string> = {
  primary: "bg-primary",
  outline: "bg-white border border-line",
  danger: "bg-danger",
  ghost: "bg-transparent",
};
const FG: Record<Variant, string> = {
  primary: colors.white,
  outline: colors.ink,
  danger: colors.white,
  ghost: colors.primary,
};

export default function Button({
  text,
  onPress,
  variant = "primary",
  isLoading = false,
  disabled = false,
  icon,
  cls = "",
}: ButtonProps) {
  const off = disabled || isLoading;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy: isLoading }}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={off}
      style={tw`${BG[variant]} py-3.5 rounded-full items-center justify-center ${off ? "opacity-50" : ""} ${cls}`}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={FG[variant]} />
      ) : (
        <View style={tw`flex-row items-center gap-x-2`}>
          {icon ? <Ionicons name={icon} size={18} color={FG[variant]} /> : null}
          <AppText weight="semibold" cls="text-sm" style={{ color: FG[variant] }}>
            {text}
          </AppText>
        </View>
      )}
    </TouchableOpacity>
  );
}

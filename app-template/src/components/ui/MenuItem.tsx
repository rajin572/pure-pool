import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import tw, { colors } from "@/lib/tailwind";

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onPress?: () => void;
  /** red, no chevron - for Log out / Delete */
  destructive?: boolean;
  isLast?: boolean;
}

/** One row of a settings / profile list. */
export default function MenuItem({ icon, title, onPress, destructive = false, isLast = false }: MenuItemProps) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      activeOpacity={0.7}
      style={tw`flex-row items-center justify-between py-3 px-4 ${isLast ? "" : "border-b border-gray-100"}`}
    >
      <View style={tw`flex-row items-center gap-x-3`}>
        <View style={tw`w-10 h-10 rounded-full border-2 border-gray-100 items-center justify-center bg-white`}>
          <Ionicons name={icon} size={18} color={destructive ? colors.danger : "#374151"} />
        </View>
        <AppText weight={destructive ? "semibold" : "medium"} cls={`text-base ${destructive ? "text-danger" : ""}`}>
          {title}
        </AppText>
      </View>
      {destructive ? null : <Ionicons name="chevron-forward" size={18} color={colors.ink} />}
    </TouchableOpacity>
  );
}

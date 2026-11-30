import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, View } from "react-native";
import type { NotificationItem } from "@/api/types";
import { AppText } from "@/components/ui/AppText";
import { timeAgo } from "@/lib/format";
import tw, { colors } from "@/lib/tailwind";

export default function NotificationCard({ item, onPress }: { item: NotificationItem; onPress?: () => void }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.8}
      onPress={onPress}
      style={tw`flex-row gap-x-3 p-4 rounded-2xl border ${item.isRead ? "bg-white border-line" : "bg-primary-soft border-primary/20"}`}
    >
      <View style={tw`w-10 h-10 rounded-full bg-white items-center justify-center`}>
        <Ionicons name="notifications-outline" size={20} color={colors.primary} />
      </View>
      <View style={tw`flex-1`}>
        <View style={tw`flex-row items-start justify-between gap-x-2`}>
          <AppText weight="semibold" cls="text-sm flex-1">
            {item.title}
          </AppText>
          {!item.isRead ?<View style={tw`w-2 h-2 rounded-full bg-primary mt-1.5`} /> : null}
        </View>
        <AppText cls="text-xs text-muted mt-1 leading-4">{item.message}</AppText>
        <AppText cls="text-[11px] text-muted mt-2">{timeAgo(item.createdAt)}</AppText>
      </View>
    </TouchableOpacity>
  );
}

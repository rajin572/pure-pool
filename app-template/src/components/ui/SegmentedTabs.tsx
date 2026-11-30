import { TouchableOpacity, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import tw from "@/lib/tailwind";

interface SegmentedTabsProps<K extends string> {
  tabs: { key: K; label: string; count?: number }[];
  active: K;
  onChange: (key: K) => void;
}

/** Pill-style filter switcher (Active | Completed, All | Unread ...). */
export default function SegmentedTabs<K extends string>({ tabs, active, onChange }: SegmentedTabsProps<K>) {
  return (
    <View style={tw`flex-row bg-[#F2F4F7] rounded-full p-1.5`}>
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <TouchableOpacity
            key={t.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            activeOpacity={0.9}
            onPress={() => onChange(t.key)}
            style={tw`flex-1 py-2.5 rounded-full items-center ${on ? "bg-white shadow-sm" : ""}`}
          >
            <AppText weight="semibold" cls={`text-sm ${on ? "text-ink" : "text-muted"}`}>
              {t.label}
              {t.count !== undefined ? ` (${t.count})` : ""}
            </AppText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

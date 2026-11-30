import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Control, FieldValues, Path, UseControllerProps, useController } from "react-hook-form";
import { FlatList, Modal, Pressable, TouchableOpacity, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import type { FieldRules } from "@/lib/validation";
import tw, { colors } from "@/lib/tailwind";

export interface SelectOption {
  label: string;
  value: string;
}

interface FormSelectProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  options: SelectOption[];
  label?: string;
  placeholder?: string;
  rules?: FieldRules;
  cls?: string;
}

/** Dropdown (bottom-sheet list) bound to react-hook-form. Use for gender, country, category... */
export function FormSelect<T extends FieldValues>({
  control,
  name,
  options,
  label,
  placeholder = "Select",
  rules,
  cls = "",
}: FormSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const { field, fieldState } = useController({ control, name, rules: rules as UseControllerProps<T>["rules"] });
  const error = fieldState.error?.message;
  const selected = options.find((o) => o.value === field.value);

  return (
    <View style={tw`${cls}`}>
      {label ? (
        <AppText weight="medium" cls="text-sm text-muted mb-1.5">
          {label}
        </AppText>
      ) : null}

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
        style={tw`flex-row items-center justify-between border ${error ? "border-danger" : "border-line"} rounded-full px-4 py-3.5 bg-white`}
      >
        <AppText cls={`text-sm ${selected ? "text-ink" : "text-[#9CA3AF]"}`}>{selected?.label ?? placeholder}</AppText>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </TouchableOpacity>

      {error ? <AppText cls="text-xs text-danger mt-1 ml-2">{error}</AppText> : null}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={tw`flex-1 bg-black/40 justify-end`} onPress={() => setOpen(false)}>
          <Pressable style={tw`bg-white rounded-t-3xl pt-4 pb-8 max-h-[60%]`}>
            <AppText weight="bold" cls="text-base px-5 pb-3">
              {label ?? placeholder}
            </AppText>
            <FlatList
              data={options}
              keyExtractor={(o) => o.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    field.onChange(item.value);
                    setOpen(false);
                  }}
                  style={tw`flex-row items-center justify-between px-5 py-3.5 border-t border-line`}
                >
                  <AppText weight={item.value === field.value ? "semibold" : "regular"} cls="text-sm">
                    {item.label}
                  </AppText>
                  {item.value === field.value ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
                </TouchableOpacity>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

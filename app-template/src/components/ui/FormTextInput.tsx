import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Control, FieldValues, Path, UseControllerProps, useController } from "react-hook-form";
import { TextInput, TextInputProps, TouchableOpacity, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import type { FieldRules } from "@/lib/validation";
import tw, { colors } from "@/lib/tailwind";

interface FormTextInputProps<T extends FieldValues> extends Omit<TextInputProps, "value" | "onChangeText"> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  rules?: FieldRules;
  /** shows an eye toggle and hides the text */
  isPassword?: boolean;
  /** leading icon */
  icon?: keyof typeof Ionicons.glyphMap;
  cls?: string;
}

/**
 * react-hook-form aware input. Pass `control` + `name`; validation errors are shown automatically.
 *   <FormTextInput control={control} name="email" label="Email" rules={rules.email} keyboardType="email-address" />
 */
export function FormTextInput<T extends FieldValues>({
  control,
  name,
  label,
  rules,
  isPassword = false,
  icon,
  cls = "",
  multiline,
  ...inputProps
}: FormTextInputProps<T>) {
  const [hidden, setHidden] = useState(isPassword);
  const { field, fieldState } = useController({ control, name, rules: rules as UseControllerProps<T>["rules"] });
  const error = fieldState.error?.message;

  return (
    <View style={tw`${cls}`}>
      {label ? (
        <AppText weight="medium" cls="text-sm text-muted mb-1.5">
          {label}
        </AppText>
      ) : null}

      <View
        style={tw`flex-row items-center border ${error ? "border-danger" : "border-line"} ${
          multiline ? "rounded-2xl items-start" : "rounded-full"
        } px-4 py-3 bg-white`}
      >
        {icon ? <Ionicons name={icon} size={18} color={colors.muted} style={tw`mr-2`} /> : null}
        <TextInput
          value={field.value ?? ""}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          ref={field.ref}
          secureTextEntry={hidden}
          multiline={multiline}
          placeholderTextColor={colors.placeholder}
          autoCapitalize={isPassword ? "none" : inputProps.autoCapitalize}
          accessibilityLabel={label}
          style={[tw`flex-1 text-sm p-0 text-ink`, { fontFamily: "Manrope-Regular" }, multiline && tw`min-h-24`]}
          {...inputProps}
        />
        {isPassword ? (
          <TouchableOpacity
            onPress={() => setHidden((v) => !v)}
            hitSlop={10}
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <Ionicons name={hidden ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      {error ? (
        <AppText cls="text-xs text-danger mt-1 ml-2" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

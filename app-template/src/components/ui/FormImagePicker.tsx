import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Alert, Pressable, View } from "react-native";
import { Control, FieldValues, Path, UseControllerProps, useController } from "react-hook-form";
import { AppText } from "@/components/ui/AppText";
import type { FieldRules } from "@/lib/validation";
import tw, { colors } from "@/lib/tailwind";

interface FormImagePickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  /** "circle" for avatars, "rect" for documents / covers */
  shape?: "circle" | "rect";
  rules?: FieldRules;
  cls?: string;
}

/** Picks an image from the gallery and stores the local uri in the form (value = uri string). */
export function FormImagePicker<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = "Upload image",
  shape = "rect",
  rules,
  cls = "",
}: FormImagePickerProps<T>) {
  const { field, fieldState } = useController({ control, name, rules: rules as UseControllerProps<T>["rules"] });
  const error = fieldState.error?.message;
  const circle = shape === "circle";

  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Allow photo access in Settings to upload an image.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: circle ? [1, 1] : [4, 3],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]?.uri) field.onChange(res.assets[0].uri);
  };

  return (
    <View style={tw`${circle ? "items-center" : ""} ${cls}`}>
      {label ? (
        <AppText weight="medium" cls={`text-sm text-muted mb-2 ${circle ? "" : "self-start"}`}>
          {label}
        </AppText>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
        onPress={pick}
        style={tw`${
          circle ? "w-28 h-28 rounded-full" : "w-full h-36 rounded-xl border-dashed"
        } bg-surface border ${error ? "border-danger" : "border-line"} items-center justify-center overflow-hidden`}
      >
        {field.value ? (
          <>
            <Image source={{ uri: field.value as string }} style={tw`w-full h-full`} contentFit="cover" />
            <Pressable
              onPress={() => field.onChange("")}
              hitSlop={8}
              accessibilityLabel="Remove image"
              style={tw`absolute top-1.5 right-1.5 bg-black/60 rounded-full p-1`}
            >
              <Ionicons name="close" size={14} color={colors.white} />
            </Pressable>
          </>
        ) : (
          <View style={tw`items-center`}>
            <Ionicons name={circle ? "camera-outline" : "cloud-upload-outline"} size={26} color={colors.placeholder} />
            {!circle ? <AppText cls="text-xs text-muted mt-1">{placeholder}</AppText> : null}
          </View>
        )}
      </Pressable>

      {error ? <AppText cls="text-xs text-danger mt-1">{error}</AppText> : null}
    </View>
  );
}

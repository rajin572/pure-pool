import { useRef } from "react";
import { NativeSyntheticEvent, TextInput, TextInputKeyPressEventData, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import tw from "@/lib/tailwind";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: string;
}

/** N separate boxes with auto-advance, backspace-back and paste support. `value` is the joined code. */
export default function OtpInput({ value, onChange, length = 6, error }: OtpInputProps) {
  const refs = useRef<(TextInput | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const setDigit = (text: string, index: number) => {
    const clean = text.replace(/\D/g, "");
    // paste of the full code into one box
    if (clean.length > 1) {
      onChange(clean.slice(0, length));
      refs.current[Math.min(clean.length, length) - 1]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = clean;
    onChange(next.join(""));
    if (clean && index < length - 1) refs.current[index + 1]?.focus();
  };

  const onKeyPress = (e: NativeSyntheticEvent<TextInputKeyPressEventData>, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !digits[index] && index > 0) refs.current[index - 1]?.focus();
  };

  return (
    <View>
      <View style={tw`flex-row justify-between`}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(r) => {
              refs.current[i] = r;
            }}
            value={d}
            onChangeText={(t) => setDigit(t, i)}
            onKeyPress={(e) => onKeyPress(e, i)}
            keyboardType="number-pad"
            maxLength={i === 0 ? length : 1}
            textContentType="oneTimeCode"
            autoComplete={i === 0 ? "sms-otp" : "off"}
            selectTextOnFocus
            accessibilityLabel={`Digit ${i + 1}`}
            style={[
              tw`w-12 h-14 border rounded-xl text-center text-xl text-ink ${
                error ? "border-danger" : d ? "border-primary" : "border-line"
              }`,
              { fontFamily: "Manrope-Bold" },
            ]}
          />
        ))}
      </View>
      {error ? <AppText cls="text-xs text-danger mt-2">{error}</AppText> : null}
    </View>
  );
}

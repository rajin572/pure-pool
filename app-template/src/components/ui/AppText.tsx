import { Text, TextProps } from "react-native";
import tw from "@/lib/tailwind";

type Weight = "regular" | "medium" | "semibold" | "bold";

const FAMILY: Record<Weight, string> = {
  regular: "Manrope-Regular",
  medium: "Manrope-Medium",
  semibold: "Manrope-SemiBold",
  bold: "Manrope-Bold",
};

interface AppTextProps extends TextProps {
  weight?: Weight;
  /** twrnc utility classes, e.g. cls="text-sm text-muted mt-2" */
  cls?: string;
}

/**
 * The only Text component screens should use. Custom fonts need one family per weight
 * on React Native (fontWeight alone does not switch Manrope weights), so we map it here.
 */
export function AppText({ weight = "regular", cls = "", style, ...props }: AppTextProps) {
  return <Text {...props} style={[tw`text-ink ${cls}`, { fontFamily: FAMILY[weight] }, style]} />;
}

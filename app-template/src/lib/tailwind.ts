import { create } from "twrnc";

// Single twrnc instance configured from tailwind.config.js (the design-system source of truth)
const tw = create(require("../../tailwind.config"));

export default tw;

/** Raw colour values for places that cannot use classes (icons, ActivityIndicator, RefreshControl...). */
export const colors = {
  primary: tw.color("primary") ?? "#5B7410",
  primaryDark: tw.color("primary-dark") ?? "#465A0C",
  primarySoft: tw.color("primary-soft") ?? "#F4F5F0",
  ink: tw.color("ink") ?? "#222222",
  muted: tw.color("muted") ?? "#757575",
  line: tw.color("line") ?? "#E5E7EB",
  danger: tw.color("danger") ?? "#EF4444",
  success: tw.color("success") ?? "#10B981",
  white: "#FFFFFF",
  placeholder: "#9CA3AF",
};

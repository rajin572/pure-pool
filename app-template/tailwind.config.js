/**
 * SINGLE SOURCE OF TRUTH for the design system.
 * Change the brand here (primary colour, fonts) and the whole app follows.
 * Consumed by twrnc (see src/lib/tailwind.ts) - not by web Tailwind.
 *
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      screens: {
        sm: "360px",
        md: "420px",
        lg: "680px",
      },
      colors: {
        primary: {
          DEFAULT: "#5B7410",
          dark: "#465A0C",
          soft: "#F4F5F0",
        },
        ink: "#222222", // main text
        muted: "#757575", // secondary text / labels
        line: "#E5E7EB", // borders / dividers
        surface: "#F6F6F6", // subtle backgrounds
        danger: "#EF4444",
        success: "#10B981",
      },
      // Use as: font-manrope, font-manrope-medium, font-manrope-semibold, font-manrope-bold
      // (or just use <AppText weight="semibold"> which maps these for you)
      fontFamily: {
        manrope: ["Manrope-Regular"],
        "manrope-medium": ["Manrope-Medium"],
        "manrope-semibold": ["Manrope-SemiBold"],
        "manrope-bold": ["Manrope-Bold"],
      },
    },
  },
  plugins: [],
};

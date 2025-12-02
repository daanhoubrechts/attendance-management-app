import { DefaultTheme } from "@react-navigation/native";

const Primary = {
  "50": "#f0f9ff",
  "100": "#e0f2fe",
  "200": "#bae6fd",
  "300": "#7dd3fc",
  "400": "#38bdf8",
  "500": "#0ea5e9",
  "600": "#0284c7",
  "700": "#0369a1",
  "800": "#075985",
  "900": "#0c4a6e",
  "950": "#082f49",
};

const Gray = {
  50: "#fafafa",
  100: "#f4f4f5",
  200: "#e4e4e7",
  300: "#d4d4d8",
  400: "#a1a1aa",
  500: "#71717a",
  600: "#52525b",
  700: "#3f3f46",
  800: "#27272a",
  900: "#18181b",
  950: "#09090b",
};

export const Colors = {
  primary: {
    ...Primary,
  },
  gray: { ...Gray },
  error: {
    "50": "#fef2f2",
    "100": "#fee2e2",
    "200": "#fecaca",
    "300": "#fca5a5",
    "400": "#f87171",
    "500": "#ef4444",
    "600": "#dc2626",
    "700": "#b91c1c",
    "800": "#991b1b",
    "900": "#7f1d1d",
    "950": "#450a0a",
  },
  success: {
    "50": "#f0fdf4",
    "100": "#dcfce7",
    "200": "#bbf7d0",
    "300": "#86efac",
    "400": "#4ade80",
    "500": "#10b981",
    "600": "#16a34a",
    "700": "#15803d",
    "800": "#166534",
    "900": "#14532d",
    "950": "#052e16",
  },
  warning: {
    "50": "#fffbeb",
    "100": "#fef3c7",
    "200": "#fde68a",
    "300": "#fcd34d",
    "400": "#fbbf24",
    "500": "#f59e0b",
    "600": "#d97706",
    "700": "#b45309",
    "800": "#92400e",
    "900": "#78350f",
    "950": "#451a03",
  },
  white: "#ffffff",

  text: Primary["950"],
  lightText: Gray["400"],
  headerText: Primary["50"],
  ripple: "rgba(0, 0, 0, 0.1)",
};

export const Fonts = {
  regular: "fira-sans",
  semiBold: "fira-sans-semi-bold",
  bold: "fira-sans-bold",
};

export const Spacing = {
  "2xs": 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
  "4xl": 64,
  "5xl": 80,
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  default: 16,
  md: 18,
  lg: 20,
  xl: 23,
  xxl: 24,
  xxxl: 28,
};

export const Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary["500"],
    background: Colors.primary["50"],
    card: Colors.primary["700"],
    tint: Colors.primary["500"],
    icon: Colors.primary["500"],
  },
};

export const DefaultScreenOptions = {
  tabBarStyle: {
    backgroundColor: Colors.white,
  },
  headerTitleStyle: {
    fontFamily: Fonts.regular,
  },
  headerRightContainerStyle: {
    paddingRight: Spacing.md,
  },
  tabBarLabelStyle: {
    fontFamily: Fonts.regular,
    fontSize: FontSizes.xs,
  },
  headerTintColor: Colors.white,
  tabBarInactiveTintColor: Colors.gray["400"],
};
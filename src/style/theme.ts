import { DefaultTheme } from "@react-navigation/native";

const Primary = {
  "50": "#fff7ed",
  "100": "#ffedd5",
  "200": "#fed7aa",
  "300": "#fdba74",
  "400": "#fb923c",
  "500": "#f97316", // Orange 500
  "600": "#ea580c",
  "700": "#c2410c",
  "800": "#9a3412",
  "900": "#7c2d12",
  "950": "#431407",
};

const Gray = {
  "50": "#f8fafc",
  "100": "#f1f5f9",
  "200": "#e2e8f0",
  "300": "#cbd5e1",
  "400": "#94a3b8",
  "500": "#64748b",
  "600": "#475569",
  "700": "#334155",
  "800": "#1e293b",
  "900": "#0f172a",
  "950": "#020617",
};

const Accent = {
  "500": "#14b8a6", // Teal 500
};

const White = "#ffffff";

export const Colors = {
  primary: {
    ...Primary,
  },
  gray: { ...Gray },
  accent: { ...Accent },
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
  white: White,
  transparent: "transparent",

  text: Gray["900"],
  lightText: Gray["500"],
  headerText: White,
  background: Gray["50"],
  surface: White,
  ripple: "rgba(249, 115, 22, 0.1)", // Orange ripple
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

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  default: 16,
  md: 18,
  lg: 20,
  xl: 24,
  xxl: 30,
  xxxl: 36,
};

export const Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary["500"],
    background: Colors.background,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.gray["200"],
    notification: Colors.accent["500"],
  },
};

export const DefaultScreenOptions = {
  headerStyle: {
    backgroundColor: Colors.primary["500"],
    shadowColor: "transparent",
    elevation: 0,
  },
  headerTitleStyle: {
    fontFamily: Fonts.bold,
    color: Colors.white,
    fontSize: FontSizes.lg,
  },
  headerTintColor: Colors.white,
  tabBarStyle: {
    backgroundColor: Colors.surface,
    borderTopColor: Colors.gray["200"],
    height: 80,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.xs,
  },
  tabBarLabelStyle: {
    fontFamily: Fonts.regular,
    fontSize: 12,
  },
  tabBarActiveTintColor: Colors.primary["500"],
  tabBarInactiveTintColor: Colors.gray["400"],
};
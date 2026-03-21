import { colors, shadow as shadowTokens } from "./tokens";
import { useColorMode } from "./color-mode-context";

/**
 * Semantic color palette resolved per color scheme.
 * Every UI component should use `useTheme()` instead of raw color literals.
 */
export type ThemePalette = {
  mode: "light" | "dark";

  // Backgrounds
  bg: string;
  bgElevated: string;
  card: string;
  cardBorder: string;
  separator: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  // Accent (orange)
  accent: string;
  accentSecondary: string;
  accentMuted: string;
  accentBorder: string;

  // Status
  green: string;
  red: string;

  // Interactive
  checkboxStroke: string;
  iconDefault: string;
  iconMuted: string;

  // Input
  inputBg: string;
  inputBorder: string;
  inputPlaceholder: string;

  // Shadows (empty in dark mode)
  shadow: typeof shadowTokens.card | Record<string, never>;
  shadowLifted: typeof shadowTokens.lifted | Record<string, never>;
};

const light: ThemePalette = {
  mode: "light",

  // Warm paper family — aligned with `colors.background.page` + paper tokens.
  bg: "#FFFDF1",
  /** Chips, icon wells, secondary surfaces on the page */
  bgElevated: "#FFF9F2",
  /** Primary cards — soft warm white vs page */
  card: "#FFFEFB",
  /** Warm stone borders (not cool iOS gray) */
  cardBorder: "#E3DDD2",
  separator: "#E8E2D6",

  textPrimary: "#1C1C1E",
  textSecondary: "rgba(28,28,30,0.6)",
  textMuted: "rgba(28,28,30,0.4)",

  accent: colors.orange[500],
  accentSecondary: colors.orange[600],
  accentMuted: "rgba(234,88,12,0.10)",
  accentBorder: "rgba(234,88,12,0.20)",

  green: "#34C759",
  red: "#E85D5D",

  checkboxStroke: "rgba(28,28,30,0.4)",
  iconDefault: "rgba(28,28,30,0.7)",
  iconMuted: "rgba(28,28,30,0.4)",

  inputBg: "#FFF6EB",
  inputBorder: "#DDD5C9",
  inputPlaceholder: "rgba(28,28,30,0.4)",

  // Minimal shadow — light theme stays flat like dark
  shadow: {} as Record<string, never>,
  shadowLifted: {} as Record<string, never>,
};

const dark: ThemePalette = {
  mode: "dark",

  bg: "#1C1C1E",
  bgElevated: "#2C2C2E",
  card: "#2C2C2E",
  cardBorder: "#3A3A3C",
  separator: "rgba(255,255,255,0.08)",

  textPrimary: "#FFFFFF",
  textSecondary: "rgba(255,255,255,0.6)",
  textMuted: "rgba(255,255,255,0.35)",

  accent: colors.orange[500],
  accentSecondary: colors.orange[400],
  accentMuted: "rgba(249,115,22,0.15)",
  accentBorder: "rgba(249,115,22,0.25)",

  green: "#34C759",
  red: "#E85D5D",

  checkboxStroke: "rgba(255,255,255,0.4)",
  iconDefault: "rgba(255,255,255,0.7)",
  iconMuted: "rgba(255,255,255,0.35)",

  inputBg: "#3A3A3C",
  inputBorder: "#48484A",
  inputPlaceholder: "rgba(255,255,255,0.35)",

  shadow: {} as Record<string, never>,
  shadowLifted: {} as Record<string, never>,
};

export function useTheme(): ThemePalette {
  const { palette } = useColorMode();
  return palette;
}

export { light as lightPalette, dark as darkPalette };

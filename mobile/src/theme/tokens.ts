/**
 * Aether design tokens — stone palette + orange accent.
 * Geist font via @expo-google-fonts/geist.
 *
 * Typography hierarchy (Apple HIG–aligned):
 * - display: App branding, hero text
 * - h1: Screen titles
 * - h2: Section headers, card titles
 * - h3: Modal titles, form labels, list headers
 * - body: Primary content
 * - bodySmall: Secondary content
 * - caption: Metadata, helper text
 * - captionSmall: Labels, badges
 * - label: Uppercase labels
 */

export const font = {
  regular: "Geist_400Regular",
  medium: "Geist_500Medium",
  semiBold: "Geist_600SemiBold",
  bold: "Geist_700Bold",
} as const;

export const type = {
  display: { fontFamily: font.bold, fontSize: 38, letterSpacing: -0.8 },
  h1: { fontFamily: font.regular, fontSize: 28 },
  h2: { fontFamily: font.semiBold, fontSize: 20 },
  h3: { fontFamily: font.semiBold, fontSize: 17 },
  body: { fontFamily: font.regular, fontSize: 16 },
  bodySmall: { fontFamily: font.regular, fontSize: 15 },
  caption: { fontFamily: font.regular, fontSize: 14 },
  captionSmall: { fontFamily: font.medium, fontSize: 12 },
  label: { fontFamily: font.semiBold, fontSize: 11, letterSpacing: 1.5 },
  labelSmall: { fontFamily: font.bold, fontSize: 10, letterSpacing: 1 },
} as const;

export const colors = {
  stone: {
    50: "#fafaf9",
    100: "#f5f5f4",
    200: "#e7e5e4",
    300: "#d6d3d1",
    400: "#a8a29e",
    500: "#78716c",
    600: "#57534e",
    700: "#44403c",
    800: "#292524",
    900: "#1c1917",
    950: "#0c0a09",
  },
  orange: {
    50: "#fff7ed",
    100: "#ffedd5",
    400: "#fb923c",
    500: "#f97316",
    600: "#ea580c",
  },
  ink: {
    900: "#1c1917",
    800: "#292524",
    700: "#44403c",
    600: "#57534e",
  },
  /** Warm paper ramp — use with `background.page` (#FFFDF1) in light mode */
  paper: {
    50: "#FFFCF7",
    100: "#F3EDE4",
    200: "#E8E0D4",
    white: "#ffffff",
  },
  /** Shared screen and surface backgrounds — use for all full-page and card tints. */
  background: {
    /**
     * Page base — warm cream paper. Light mode `useTheme().bg` matches this.
     * The ScreenBackground component paints ambient orbs over this when used from tokens.
     */
    page: "#FFFDF1",
    /** Tint for suggested / what's next style cards — slightly deeper than page. */
    cardTint: "#F0E9DD",
    /** Soft glow tint (e.g. ambient orb) — warm orange, low opacity */
    glow: "rgba(234, 88, 12, 0.065)",
  },
  /** Orange accent surfaces — use sparingly for primary actions and the hero card. */
  accent: {
    /** Very light orange fill for primary goal card */
    warm: "rgba(234, 88, 12, 0.06)",
    /** Orange tint border for primary card */
    border: "rgba(234, 88, 12, 0.16)",
    /** Active pill background (TodayStrip, badges) */
    pill: "rgba(234, 88, 12, 0.09)",
    /** Orange dot / marker color */
    dot: "#f97316",
  },
} as const;

export const radius = {
  card: 24,
  cardLg: 28,
  button: 12,
  sm: 8,
  full: 999,
} as const;

export const spacing = {
  page: 28,
  card: 16,
} as const;

export const safeArea = {
  bottom: 34,
} as const;

export const shadow = {
  soft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  lifted: {
    shadowColor: "#1c1917",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
  },
} as const;

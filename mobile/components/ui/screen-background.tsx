import { Image } from "expo-image";
import React from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "@/src/theme/tokens";

/**
 * Aether ambient background — "warm parchment atmosphere".
 *
 * Two soft light fields painted over the warm off-white base:
 *  - Top-left: amber-orange orb (AI warmth, energy)
 *  - Bottom-right: cool stone orb (clarity, focus)
 *
 * Both are ultra-low opacity — the effect is felt, not seen.
 * This gives every screen a lit-desk quality without competing with content.
 */

// Solid 1×1 color pixels encoded as base64 PNG — used as blurred orb sources.
// Orange orb source
const ORANGE_PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

// Warm amber pixel (slightly more saturated than orange for the bottom bloom)
const AMBER_PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIABQAABjE+ibYAAAAASUVORK5CYII=";

export function ScreenBackground({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: any;
}) {
  return (
    <View style={[styles.container, style]}>
      {/* === Ambient field === */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Base fill — warm parchment */}
        <View style={styles.base} />

        {/* Orb 1 — Orange bloom, top-left */}
        <Image
          source={{ uri: ORANGE_PIXEL }}
          style={styles.orbTopLeft}
          blurRadius={90}
          contentFit="cover"
        />

        {/* Orb 2 — Warm amber, bottom-right (cooler counterweight) */}
        <Image
          source={{ uri: ORANGE_PIXEL }}
          style={styles.orbBottomRight}
          blurRadius={110}
          contentFit="cover"
        />

        {/* Vignette — subtle top fade to pure white so header text reads clean */}
        <View style={styles.topFade} pointerEvents="none" />
      </View>

      {/* Content */}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.page,
  },
  base: {
    ...StyleSheet.absoluteFillObject,
    // Slightly warmer than pure white — the canvas
    backgroundColor: "#FBF9F6",
  },
  // Top-left orange bloom — warm energy that anchors the header
  orbTopLeft: {
    position: "absolute",
    top: -200,
    left: -200,
    width: "200%",
    height: "60%",
    opacity: 0.22,
    tintColor: colors.orange[400],
  },
  // Bottom-right counterweight — soft amber glow, creates a diagonal light field
  orbBottomRight: {
    position: "absolute",
    bottom: -200,
    right: -200,
    width: "160%",
    height: "60%",
    opacity: 0.13,
    tintColor: colors.orange[500],
  },
  // Narrow top overlay to keep status bar / header text readable
  topFade: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: "rgba(251,249,246,0.6)",
  },
  content: {
    flex: 1,
  },
});

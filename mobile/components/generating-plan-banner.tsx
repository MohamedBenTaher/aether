import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";

import { colors, font, type, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

export function GeneratingPlanBanner() {
  const t = useTheme();
  const opacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        paddingVertical: 14,
        paddingHorizontal: spacing.page,
        backgroundColor: t.inputBg,
        borderBottomWidth: 1,
        borderBottomColor: t.separator,
      }}
    >
      <Animated.View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          opacity,
        }}
      >
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: t.accent,
          }}
        />
        <Text style={[type.caption, { fontFamily: font.semiBold, color: t.textSecondary }]}>
          Generating your plan…
        </Text>
      </Animated.View>
    </View>
  );
}

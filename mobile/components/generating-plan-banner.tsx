import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";

import { colors, font, type, spacing } from "@/src/theme/tokens";

export function GeneratingPlanBanner() {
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
        backgroundColor: colors.stone[100],
        borderBottomWidth: 1,
        borderBottomColor: colors.stone[200],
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
            backgroundColor: colors.orange[500],
          }}
        />
        <Text style={[type.caption, { fontFamily: font.semiBold, color: colors.stone[700] }]}>
          Generating your plan…
        </Text>
      </Animated.View>
    </View>
  );
}

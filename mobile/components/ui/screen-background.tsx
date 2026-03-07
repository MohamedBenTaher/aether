import React from "react";
import { View } from "react-native";
import { useTheme } from "@/src/theme/useTheme";

export function ScreenBackground({
  children,
  style,
}: {
  children?: React.ReactNode;
  style?: any;
}) {
  const t = useTheme();

  return (
    <View style={[{ flex: 1, backgroundColor: t.bg }, style]}>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

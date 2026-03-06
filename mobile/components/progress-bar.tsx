import { Text, View } from "react-native";

import { colors, font, type, radius } from "@/src/theme/tokens";

type ProgressBarProps = {
  completed: number;
  total: number;
  label?: string;
};

export function ProgressBar({ completed, total, label }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const displayLabel = label ?? `${completed} / ${total} tasks complete`;

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
        <Text
          style={{
            ...type.caption,
            fontFamily: font.medium,
            color: colors.ink[600],
            fontVariant: ["tabular-nums"] as const,
          }}
          selectable
        >
          {displayLabel}
        </Text>
        <Text
          style={{
            ...type.caption,
            fontFamily: font.bold,
            color: colors.ink[900],
            fontVariant: ["tabular-nums"] as const,
          }}
          selectable
        >
          {pct}%
        </Text>
      </View>
      <View
        style={{
          height: 4,
          width: "100%",
          backgroundColor: colors.paper[100],
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            height: "100%",
            width: `${pct}%`,
            backgroundColor: colors.ink[900],
            borderRadius: 999,
          }}
        />
      </View>
    </View>
  );
}

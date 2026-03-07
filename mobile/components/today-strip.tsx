import { Text, View } from "react-native";

import { useTheme } from "@/src/theme/useTheme";
import { font, type } from "@/src/theme/tokens";

export type TodayStripProps = {
  goalsWithTasksDue: number;
  totalPendingTasks: number;
};

export function TodayStrip({ goalsWithTasksDue, totalPendingTasks }: TodayStripProps) {
  const t = useTheme();
  const hasWork = goalsWithTasksDue > 0 && totalPendingTasks > 0;

  const summary = hasWork
    ? goalsWithTasksDue === 1
      ? `${totalPendingTasks} task${totalPendingTasks !== 1 ? "s" : ""} due this week`
      : `${totalPendingTasks} tasks across ${goalsWithTasksDue} goals this week`
    : "Nothing due in the next 7 days";

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        backgroundColor: hasWork ? t.accentMuted : (t.mode === "dark" ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.5)"),
        borderRadius: 12,
        borderWidth: 1,
        borderColor: hasWork ? t.accentBorder : t.separator,
      }}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: hasWork ? t.accent : t.textMuted,
        }}
      />
      <Text
        style={[
          type.captionSmall,
          {
            fontFamily: font.semiBold,
            color: hasWork ? t.accentSecondary : t.textMuted,
            letterSpacing: 0.3,
            flex: 1,
          },
        ]}
        numberOfLines={1}
      >
        {summary.toUpperCase()}
      </Text>
    </View>
  );
}

import { Text, View } from "react-native";

import { colors, font, type } from "@/src/theme/tokens";

export type TodayStripProps = {
  /** Number of goals that have at least one pending task and are due within 7 days */
  goalsWithTasksDue: number;
  /** Total pending tasks across those goals */
  totalPendingTasks: number;
};

export function TodayStrip({ goalsWithTasksDue, totalPendingTasks }: TodayStripProps) {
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
        backgroundColor: hasWork ? colors.accent.pill : "rgba(255,255,255,0.5)",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: hasWork ? colors.accent.border : "rgba(255,255,255,0.7)",
      }}
    >
      {/* Left accent dot */}
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: hasWork ? colors.orange[500] : colors.stone[300],
        }}
      />
      <Text
        style={[
          type.captionSmall,
          {
            fontFamily: font.semiBold,
            color: hasWork ? colors.orange[600] : colors.stone[400],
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

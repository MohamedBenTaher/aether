import { Pressable, Text, View } from "react-native";

import { getGoalIcon } from "@/components/icons";
import { useTheme } from "@/src/theme/useTheme";
import { font, type, radius } from "@/src/theme/tokens";

type WhatsNextCardProps = {
  taskTitle: string;
  taskGeneralDescription?: string;
  taskSteps?: string;
  taskEstimatedDifficulty?: string;
  goalName: string;
  goalIcon?: string;
  onComplete?: () => void;
  onSeeGoal?: () => void;
  empty?: boolean;
  emptyMessage?: string;
};

export function WhatsNextCard({
  taskTitle,
  goalName,
  goalIcon,
  onComplete,
  onSeeGoal,
  empty = false,
  emptyMessage = "All caught up for now",
}: WhatsNextCardProps) {
  const t = useTheme();
  const GoalIcon = getGoalIcon(goalIcon);

  if (empty) {
    return (
      <View
        style={{
          paddingVertical: 20,
          paddingHorizontal: 16,
          backgroundColor: t.card,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: t.cardBorder,
        }}
      >
        <Text style={[type.caption, { color: t.textSecondary, lineHeight: 20 }]}>
          {emptyMessage}
        </Text>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onSeeGoal}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: t.card,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: t.cardBorder,
        gap: 14,
        opacity: pressed ? 0.92 : 1,
      })}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 16,
          backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.1)" : t.bgElevated,
          borderWidth: t.mode === "dark" ? 0 : 1,
          borderColor: t.separator,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <GoalIcon size={20} color={t.iconDefault} />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={[type.body, { fontFamily: font.semiBold, color: t.textPrimary, marginBottom: 3 }]}
          numberOfLines={2}
        >
          {taskTitle}
        </Text>
        <Text style={[type.captionSmall, { color: t.accent, fontFamily: font.medium }]} numberOfLines={1}>
          {goalName}
        </Text>
      </View>

      {onComplete && (
        <Pressable
          onPress={onComplete}
          style={({ pressed }) => ({
            paddingHorizontal: 14,
            paddingVertical: 8,
            backgroundColor: t.accent,
            borderRadius: 10,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <Text style={[type.captionSmall, { fontFamily: font.bold, color: "#FFFFFF", letterSpacing: 0.3 }]}>DONE</Text>
        </Pressable>
      )}
    </Pressable>
  );
}

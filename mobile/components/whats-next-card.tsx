import { Text, View } from "react-native";
import { Pressable } from "react-native";

import { getGoalIcon } from "@/components/icons";
import { colors, font, type, radius, shadow } from "@/src/theme/tokens";

type WhatsNextCardProps = {
  title?: string;
  taskTitle: string;
  taskGeneralDescription?: string;
  taskSteps?: string;
  taskEstimatedDifficulty?: string;
  goalName: string;
  /** Icon name from app library for the goal; empty = default */
  goalIcon?: string;
  onComplete?: () => void;
  onSeeGoal?: () => void;
  empty?: boolean;
  emptyMessage?: string;
};

export function WhatsNextCard({
  title = "What's next?",
  taskTitle,
  goalName,
  goalIcon,
  onComplete,
  onSeeGoal,
  empty = false,
  emptyMessage = "All caught up for now",
  taskGeneralDescription,
  taskSteps,
  taskEstimatedDifficulty,
}: WhatsNextCardProps) {
  const GoalIcon = getGoalIcon(goalIcon);

  if (empty) {
    return (
      <View
        style={{
          padding: 20,
          backgroundColor: "rgba(255,255,255,0.55)",
          borderRadius: radius.card,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.85)",
          ...shadow.card,
        }}
      >
        <Text
          style={[type.bodySmall, { fontFamily: font.semiBold, color: colors.stone[700], marginBottom: 6 }]}
          selectable
        >
          {title}
        </Text>
        <Text style={[type.caption, { color: colors.stone[500], lineHeight: 20 }]} selectable>
          {emptyMessage}
        </Text>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onSeeGoal}
      style={({ pressed }) => ({
        opacity: pressed ? 0.94 : 1,
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 16,
        paddingRight: onComplete ? 12 : 16,
        backgroundColor: colors.background.cardTint,
        borderRadius: radius.card,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.9)",
        ...shadow.card,
        gap: 14,
      })}
    >
      {/* Goal icon container */}
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 18,
          backgroundColor: colors.stone[900],
          alignItems: "center",
          justifyContent: "center",
          ...shadow.lifted,
        }}
      >
        <GoalIcon size={22} color={colors.paper.white} />
      </View>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={[type.bodySmall, { fontFamily: font.bold, color: colors.stone[900], marginBottom: 3, letterSpacing: -0.1 }]}
          numberOfLines={2}
          selectable
        >
          {taskTitle}
        </Text>
        <Text style={[type.captionSmall, { color: colors.orange[600], fontFamily: font.semiBold }]} numberOfLines={1} selectable>
          {goalName}
        </Text>
      </View>

      {onComplete ? (
        <Pressable
          onPress={onComplete}
          style={({ pressed }) => ({
            paddingHorizontal: 16,
            paddingVertical: 11,
            backgroundColor: colors.orange[500],
            borderRadius: 12,
            opacity: pressed ? 0.88 : 1,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          })}
        >
          <Text style={[type.captionSmall, { fontFamily: font.bold, color: colors.paper.white, letterSpacing: 0.3 }]}>DONE</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

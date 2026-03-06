import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeOutUp,
  LinearTransition,
} from "react-native-reanimated";
import Markdown from "react-native-markdown-display";

import { Icons } from "@/components/icons";
import { colors, font, type, radius, spacing } from "@/src/theme/tokens";

const markdownStyles = {
  body: {
    ...type.caption,
    color: colors.stone[700],
    lineHeight: 24,
    fontSize: 14,
  },
  paragraph: {
    marginTop: 0,
    marginBottom: 12,
  },
  heading1: {
    ...type.h3,
    color: colors.stone[900],
    marginTop: 16,
    marginBottom: 8,
  },
  heading2: {
    ...type.body,
    fontFamily: font.semiBold,
    color: colors.stone[800],
    marginTop: 14,
    marginBottom: 6,
  },
  heading3: {
    ...type.body,
    fontFamily: font.medium,
    color: colors.stone[700],
    marginTop: 10,
    marginBottom: 4,
  },
  code_inline: {
    backgroundColor: colors.stone[100],
    color: colors.stone[800],
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    fontFamily: "monospace",
    fontSize: 13,
  },
  code_block: {
    backgroundColor: colors.stone[100],
    color: colors.stone[800],
    padding: 14,
    borderRadius: radius.button,
    marginVertical: 10,
    fontFamily: "monospace",
    fontSize: 13,
    lineHeight: 20,
  },
  bullet_list: {
    marginTop: 4,
    marginBottom: 12,
    paddingLeft: 4,
  },
  ordered_list: {
    marginTop: 4,
    marginBottom: 12,
    paddingLeft: 4,
  },
  list_item: {
    marginBottom: 10,
    paddingVertical: 2,
  },
  strong: {
    color: colors.stone[900],
    fontWeight: "600" as const,
  },
};

export type EstimatedDifficulty = "easy" | "medium" | "hard";
export type DifficultyFeedback = "easy" | "just_right" | "too_difficult";

type SubtaskItemProps = {
  title: string;
  generalDescription?: string;
  steps?: string;
  status: string;
  estimatedDays?: number;
  estimatedDifficulty?: string;
  difficultyFeedback?: string;
  completed?: boolean;
  defaultExpanded?: boolean;
  onToggle?: () => void;
  onFocus?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  /** When true, show pencil in row to start editing title */
  editMode?: boolean;
  /** When true, show TextInput for title and call onTitleBlur on blur */
  isEditingTitle?: boolean;
  onTitleChange?: (text: string) => void;
  onTitleBlur?: () => void;
  /** When in edit mode, steps are editable. Pass controlled value and callbacks from parent. */
  stepsValue?: string;
  onStepsFocus?: () => void;
  onStepsChange?: (text: string) => void;
  onStepsBlur?: () => void;
};

const enterTransition = FadeInDown.duration(280).easing(Easing.out(Easing.cubic));
const exitTransition = FadeOutUp.duration(200).easing(Easing.in(Easing.cubic));

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  just_right: "Just right",
  too_difficult: "Too difficult",
};

/** 1–3 bars for easy / medium / hard. */
function DifficultyBars({ level, color = colors.stone[600] }: { level: string; color?: string }) {
  const n = level === "hard" ? 3 : level === "medium" ? 2 : 1;
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 2, height: 12 }}>
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          style={{
            width: 3,
            borderRadius: 2,
            backgroundColor: i <= n ? color : colors.stone[200],
            height: 4 + (i - 1) * 2,
          }}
        />
      ))}
    </View>
  );
}

export function SubtaskItem({
  title,
  generalDescription,
  steps,
  status,
  estimatedDays = 0,
  estimatedDifficulty,
  difficultyFeedback,
  completed = false,
  defaultExpanded = false,
  onToggle,
  onFocus,
  onEdit,
  onDelete,
  editMode = false,
  isEditingTitle = false,
  onTitleChange,
  onTitleBlur,
  stepsValue,
  onStepsFocus,
  onStepsChange,
  onStepsBlur,
}: SubtaskItemProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hasSteps = !!(steps?.trim());
  const hasDetails = !!(generalDescription?.trim() || hasSteps || estimatedDays > 0 || estimatedDifficulty || difficultyFeedback);
  const effectiveDifficulty = difficultyFeedback ?? estimatedDifficulty;
  const difficultyLabel = effectiveDifficulty ? DIFFICULTY_LABELS[effectiveDifficulty] ?? effectiveDifficulty : null;
  const hasActions = !!(onFocus || onEdit || onDelete);
  const canExpand = hasDetails || hasActions || (editMode && !!onStepsBlur);

  const toggleExpand = () => {
    if (!canExpand) return;
    setExpanded((e) => !e);
  };

  return (
    <Animated.View
      layout={LinearTransition.duration(220)}
      style={{
        backgroundColor: colors.paper.white,
        borderRadius: 16,
        borderCurve: "continuous",
        paddingVertical: 0,
        paddingHorizontal: 0,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: colors.stone[100],
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
      }}
    >
      <Pressable
        onPress={toggleExpand}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: spacing.card,
          paddingLeft: 12,
          paddingRight: spacing.page,
          gap: 12,
          opacity: pressed ? 0.96 : 1,
        })}
      >
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onToggle?.();
          }}
          hitSlop={8}
          style={({ pressed }) => ({
            alignItems: "center",
            justifyContent: "center",
            transform: [{ scale: pressed ? 0.92 : 1 }],
          })}
        >
          <Icons.checkbox
            size={26}
            color={completed ? colors.stone[900] : colors.stone[600]}
            completed={completed}
          />
        </Pressable>

        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {isEditingTitle ? (
              <TextInput
                value={title}
                onChangeText={onTitleChange}
                onBlur={onTitleBlur}
                autoFocus
                selectTextOnFocus
                style={[type.body, { fontFamily: font.semiBold, color: colors.stone[900], flex: 1, minWidth: 0, paddingVertical: 0 }]}
                placeholder="Task title"
                placeholderTextColor={colors.stone[400]}
              />
            ) : (
              <Text
                style={[type.body, { fontFamily: font.semiBold, color: colors.stone[900],
                  textDecorationLine: completed ? "line-through" : undefined,
                  opacity: completed ? 0.7 : 1,
                  flex: 1,
                  minWidth: 0,
                }]}
                numberOfLines={expanded ? undefined : 1}
                selectable
              >
                {title}
              </Text>
            )}
            {!isEditingTitle && effectiveDifficulty && !difficultyFeedback ? (
              <DifficultyBars level={effectiveDifficulty} />
            ) : !isEditingTitle && difficultyFeedback ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <DifficultyBars
                  level={effectiveDifficulty === "easy" ? "easy" : effectiveDifficulty === "hard" ? "hard" : "medium"}
                  color={colors.stone[700]}
                />
              </View>
            ) : null}
            {editMode && !isEditingTitle && onEdit ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                hitSlop={8}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, padding: 4 })}
              >
                <Icons.pencil size={18} color={colors.stone[600]} />
              </Pressable>
            ) : null}
          </View>
          {!expanded && (
            generalDescription?.trim() ? (
              <Text
                style={[type.caption, { fontSize: 13, color: colors.stone[600], marginTop: 4 }]}
                numberOfLines={2}
                selectable
              >
                {generalDescription.trim()}
              </Text>
            ) : canExpand ? (
              <Text style={[type.caption, { fontSize: 13, color: colors.stone[600], marginTop: 2 }]} numberOfLines={1}>
                {editMode && onStepsBlur ? "Tap to edit steps" : hasSteps ? "Tap for steps" : "Tap for actions"}
              </Text>
            ) : null
          )}
        </View>

        {canExpand && (
          <View style={{ marginLeft: 4 }}>
            {expanded ? (
              <Icons.chevronUp size={20} color={colors.stone[600]} />
            ) : (
              <Icons.chevronDown size={20} color={colors.stone[600]} />
            )}
          </View>
        )}
      </Pressable>

      {expanded && (hasDetails || hasActions || (editMode && !!onStepsBlur)) && (
        <Animated.View
          entering={enterTransition}
          exiting={exitTransition}
          style={{
            borderTopWidth: 1,
            borderTopColor: colors.stone[100],
            paddingTop: spacing.card,
            paddingBottom: spacing.card,
            paddingHorizontal: spacing.page,
            paddingLeft: 12 + 12 + 26 + 12,
            gap: 12,
          }}
        >
          {(steps?.trim() || generalDescription?.trim() || (editMode && onStepsBlur)) ? (
            <View style={{ marginBottom: 8 }}>
              <Text style={[type.labelSmall, { color: colors.stone[500], marginBottom: 10, letterSpacing: 0.5 }]}>
                STEPS
              </Text>
              {editMode && onStepsBlur ? (
                <TextInput
                  value={stepsValue ?? steps ?? ""}
                  onChangeText={onStepsChange}
                  onFocus={onStepsFocus}
                  onBlur={onStepsBlur}
                  placeholder="Add steps (markdown supported)"
                  placeholderTextColor={colors.stone[400]}
                  multiline
                  textAlignVertical="top"
                  style={[
                    type.caption,
                    {
                      color: colors.stone[800],
                      minHeight: 120,
                      maxHeight: 320,
                      padding: 12,
                      backgroundColor: colors.stone[50],
                      borderRadius: radius.sm,
                      borderWidth: 1,
                      borderColor: colors.stone[200],
                    },
                  ]}
                />
              ) : steps?.trim() ? (
                <ScrollView
                  style={{ maxHeight: 320 }}
                  contentContainerStyle={{ paddingRight: 8 }}
                  nestedScrollEnabled
                  showsVerticalScrollIndicator={false}
                >
                  <Markdown style={markdownStyles}>{steps.trim()}</Markdown>
                </ScrollView>
              ) : generalDescription?.trim() ? (
                <Text style={[type.caption, { color: colors.stone[600] }]} selectable>
                  {generalDescription.trim()}
                </Text>
              ) : null}
            </View>
          ) : null}
          {(estimatedDifficulty || difficultyFeedback) && expanded ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {estimatedDifficulty && (
                <Text style={[type.caption, { color: colors.stone[600] }]}>
                  Est. difficulty: {DIFFICULTY_LABELS[estimatedDifficulty] ?? estimatedDifficulty}
                </Text>
              )}
              {difficultyFeedback && (
                <Text style={[type.caption, { color: colors.stone[700], fontFamily: font.medium }]}>
                  Your take: {DIFFICULTY_LABELS[difficultyFeedback] ?? difficultyFeedback}
                </Text>
              )}
            </View>
          ) : null}
          {estimatedDays > 0 ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Icons.time size={14} color={colors.stone[600]} />
              <Text style={[type.caption, { fontSize: 13, color: colors.stone[600] }]} selectable>
                Est. {estimatedDays} day{estimatedDays !== 1 ? "s" : ""}
              </Text>
            </View>
          ) : null}
          {(onFocus || onEdit || onDelete) && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
              {onFocus ? (
                <Pressable
                  onPress={onFocus}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: radius.button,
                    borderCurve: "continuous",
                    backgroundColor: colors.stone[900],
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Icons.focus size={18} color={colors.paper.white} />
                  <Text style={[type.caption, { fontFamily: font.medium, color: colors.paper.white }]}>Focus</Text>
                </Pressable>
              ) : null}
              {onEdit ? (
                <Pressable
                  onPress={onEdit}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: radius.button,
                    borderCurve: "continuous",
                    backgroundColor: colors.paper[50],
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Icons.pencil size={18} color={colors.stone[700]} />
                  <Text style={[type.caption, { fontFamily: font.medium, color: colors.stone[700] }]}>Edit</Text>
                </Pressable>
              ) : null}
              {onDelete ? (
                <Pressable
                  onPress={onDelete}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: radius.button,
                    borderCurve: "continuous",
                    backgroundColor: colors.paper[50],
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <Icons.trash size={18} color={colors.stone[600]} />
                  <Text style={[type.caption, { color: colors.stone[600] }]}>Delete</Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </Animated.View>
      )}
    </Animated.View>
  );
}

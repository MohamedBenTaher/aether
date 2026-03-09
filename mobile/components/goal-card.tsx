import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { Layout } from "react-native-reanimated";

import { Icons } from "@/components/icons";
import { useGetGoalsGoalIdSubtasks } from "@/src/api/api";
import type { Subtask } from "@/src/api/model";
import { useTheme } from "@/src/theme/useTheme";

export type GoalCardProps = {
  id: string;
  title: string;
  targetDate: string;
  status: string;
  completedTasks: number;
  totalTasks: number;
  icon?: string;
  dueSoon?: boolean;
  primary?: boolean;
  /** When true, show filled star in extended state (theme accent/red) */
  isStarred?: boolean;
};

const DESCRIPTION_LINES = 3;
const MAX_SUBTASKS_PREVIEW = 5;

function getDueLabel(targetDate: string): {
  label: string;
  isOverdue: boolean;
} {
  const today = new Date().toISOString().slice(0, 10);
  if (!targetDate) return { label: "Set date", isOverdue: false };
  if (targetDate < today) return { label: "Yesterday", isOverdue: true };
  if (targetDate === today) return { label: "Today", isOverdue: false };
  const d = new Date(targetDate + "T12:00:00");
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  const label = sameYear
    ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
  return { label, isOverdue: false };
}

function MetadataLine({
  dueLabel,
  isOverdue,
  mutedText,
}: {
  dueLabel: string;
  isOverdue: boolean;
  mutedText: string;
}) {
  const t = useTheme();
  const isDark = t.mode === "dark";
  const mutedClass = isDark ? "text-white/35" : "text-neutral-500";
  return (
    <Text className={`text-xs font-medium ${mutedClass}`} numberOfLines={1}>
      <Text className={isOverdue ? "text-red-500" : "text-orange-500"}>{dueLabel}</Text>
      <Text className={mutedClass}> • {mutedText}</Text>
    </Text>
  );
}

export function GoalCard({
  id,
  title,
  targetDate,
  isStarred = false,
}: GoalCardProps) {
  const t = useTheme();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const { label: dueLabel, isOverdue } = getDueLabel(targetDate ?? "");
  const { data: subtasksData } = useGetGoalsGoalIdSubtasks(id, {
    query: { enabled: expanded && !!id },
  });
  const subtasks: Subtask[] = subtasksData?.data?.subtasks ?? [];
  const firstSubtaskDescription = subtasks[0]?.general_description;
  const hasSubtasks = subtasks.length > 0;
  const oneSubtaskWithDescription =
    hasSubtasks &&
    subtasks.length === 1 &&
    !!firstSubtaskDescription;
  const showDescription = expanded && oneSubtaskWithDescription;
  const showSubtasks = expanded && hasSubtasks && !oneSubtaskWithDescription;
  const descriptionToShow = firstSubtaskDescription;

  const openGoal = () => router.push(`/goal/${id}`);

  const isDark = t.mode === "dark";
  const cardClass = isDark
    ? "min-h-[88px] rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-5"
    : "min-h-[88px] rounded-xl border border-neutral-200 bg-white px-4 py-5";
  const titleClass = isDark ? "mb-1.5 text-base font-semibold text-white" : "mb-1.5 text-base font-semibold text-neutral-900";
  const expandBtnClass = isDark
    ? "min-w-[44px] items-center justify-center rounded-lg bg-transparent py-1.5 px-2 active:opacity-90 active:bg-white/10"
    : "min-w-[44px] items-center justify-center rounded-lg bg-transparent py-1.5 px-2 active:opacity-90 active:bg-neutral-100";

  if (!expanded) {
    return (
      <View className={cardClass}>
        {/* Top row: title + metadata (navigate) | arrow (expand) */}
        <View className="flex-row items-start pb-5">
          <Pressable
            onPress={openGoal}
            className="flex-1 min-w-0 active:opacity-80"
          >
            <Text className={titleClass} numberOfLines={1}>
              {title}
            </Text>
            <MetadataLine dueLabel={dueLabel} isOverdue={isOverdue} mutedText="Tasks" />
          </Pressable>
          <Pressable
            onPress={() => setExpanded(true)}
            hitSlop={12}
            className={expandBtnClass}
          >
            <Icons.chevronDown size={20} color={t.iconMuted} />
          </Pressable>
        </View>
        {/* Bottom row: spacer + icons bottom right */}
        <View className="flex-1 flex-row items-end justify-end">
          <View className="flex-row items-center gap-4">
            <Icons.starOutline size={18} color={t.iconMuted} />
            <Icons.folder size={18} color={t.iconMuted} />
          </View>
        </View>
      </View>
    );
  }

  const expandedCardClass = isDark
    ? "min-h-[100px] rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-5"
    : "min-h-[100px] rounded-xl border border-neutral-200 bg-white px-4 py-5";
  const expandedTitleClass = isDark ? "text-base font-semibold text-white" : "text-base font-semibold text-neutral-900";
  const collapseBtnClass = isDark
    ? "min-w-[44px] items-center justify-center rounded-lg border border-neutral-600 bg-white/5 py-2 px-3 active:opacity-80 active:bg-white/10"
    : "min-w-[44px] items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 py-2 px-3 active:opacity-80";
  const bodyTextClass = isDark ? "text-sm leading-5 text-white/60" : "text-sm leading-5 text-neutral-600";
  const mutedTextClass = isDark ? "text-xs text-white/35" : "text-xs text-neutral-500";
  const borderTopClass = isDark ? "mt-1 flex-row items-center justify-between border-t border-neutral-700 pt-5" : "mt-1 flex-row items-center justify-between border-t border-neutral-200 pt-5";

  return (
    <Animated.View
      layout={Layout.duration(200)}
      className={expandedCardClass}
    >
      {/* Top row: title (navigate) | arrow (collapse) */}
      <View className="flex-row items-center gap-3 pb-5">
        <Pressable
          onPress={openGoal}
          className="flex-1 min-w-0 active:opacity-80"
          hitSlop={8}
        >
          <Text className={expandedTitleClass} numberOfLines={1}>
            {title}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setExpanded(false)}
          hitSlop={12}
          className={collapseBtnClass}
        >
          <Icons.chevronUp size={20} color={t.iconMuted} />
        </Pressable>
      </View>

      {/* Row 2: description or subtask list */}
      {showDescription && descriptionToShow ? (
        <Pressable onPress={openGoal} className="mt-1 pb-3">
          <Text
            className={bodyTextClass}
            numberOfLines={DESCRIPTION_LINES}
          >
            {descriptionToShow}
          </Text>
        </Pressable>
      ) : showSubtasks ? (
        <View className="mt-2 gap-2.5 pb-3">
          {subtasks.slice(0, MAX_SUBTASKS_PREVIEW).map((st) => (
            <View key={st.id} className="flex-row items-center gap-2.5">
              <Icons.checkbox
                size={18}
                color={t.checkboxStroke}
                completed={st.status === "done"}
              />
              <Text
                className={`flex-1 text-sm ${bodyTextClass} ${st.status === "done" ? "line-through" : ""}`}
                numberOfLines={1}
              >
                {st.title ?? ""}
              </Text>
            </View>
          ))}
          {subtasks.length > MAX_SUBTASKS_PREVIEW && (
            <Text className={mutedTextClass}>
              +{subtasks.length - MAX_SUBTASKS_PREVIEW} more
            </Text>
          )}
        </View>
      ) : expanded && !hasSubtasks ? (
        <Pressable onPress={openGoal} className="mt-1 pb-3">
          <Text className={`text-sm italic leading-5 ${mutedTextClass}`}>
            No subtasks yet
          </Text>
        </Pressable>
      ) : null}

      {/* Bottom row: date • Tasks (left) | star + clock (bottom right) */}
      <View className={borderTopClass}>
        <MetadataLine dueLabel={dueLabel} isOverdue={isOverdue} mutedText="Tasks" />
        <View className="flex-row items-center gap-4">
          {isStarred ? (
            <Icons.star size={18} color={t.red} />
          ) : (
            <Icons.starOutline size={18} color={t.iconMuted} />
          )}
          <Icons.time size={18} color={t.iconMuted} />
        </View>
      </View>
    </Animated.View>
  );
}

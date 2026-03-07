import { ScreenBackground } from "@/components/ui/screen-background";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CancelGoalModal } from "@/components/cancel-goal-modal";
import { FocusStyleSheet } from "@/components/focus-style-sheet";
import { GeneratingPlanBanner } from "@/components/generating-plan-banner";
import { getGoalIcon, Icons } from "@/components/icons";
import { SubtaskItem } from "@/components/subtask-item";
import { SubtaskSkeletons } from "@/components/subtask-skeletons";
import { TaskSentimentModal, type DifficultyFeedback } from "@/components/task-sentiment-modal";
import { UpdatePlanChatSheet } from "@/components/update-plan-chat-sheet";
import { cancelGoal, replanGoal } from "@/src/api/plans";
import type { FocusRecipeId } from "@/src/theme/focus-recipes";
import {
  useGetGoalsGoalIdSubtasks,
  useGetGoalsId,
  usePatchGoalsId,
  usePatchSubtasksId,
  useDeleteSubtasksId,
} from "@/src/api/api";
import { useQueryClient } from "@tanstack/react-query";
import { getGetGoalsGoalIdSubtasksQueryKey, getGetGoalsIdQueryKey, getGetGoalsQueryKey } from "@/src/api/api";
import { colors, font, type, radius, safeArea, shadow, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

const MAX_TITLE_LENGTH = 52;

/** Returns a short title for the hero; full title for modals/tooltips. */
function shortTitle(full: string): { short: string; isTruncated: boolean } {
  const trimmed = full.trim();
  if (trimmed.length <= MAX_TITLE_LENGTH) return { short: trimmed, isTruncated: false };
  const cut = trimmed.slice(0, MAX_TITLE_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  const short = lastSpace > 24 ? cut.slice(0, lastSpace) : cut;
  return { short: short.trim() + "…", isTruncated: true };
}

export default function GoalDetailScreen() {
  const insets = useSafeAreaInsets();
  const t = useTheme();
  const { id, generating, subtaskId } = useLocalSearchParams<{ id: string; generating?: string; subtaskId?: string }>();
  const goalId = id ?? "";
  const isGenerating = generating === "1";
  const focusSubtaskId = subtaskId ?? "";

  const queryClient = useQueryClient();

  const { data: goalRes, isLoading: goalLoading, isError: goalError } = useGetGoalsId(goalId, {
    query: { enabled: !!goalId },
  });
  const { data: subtasksRes, isLoading: subtasksLoading } = useGetGoalsGoalIdSubtasks(goalId, {
    query: { enabled: !!goalId },
  });

  const patchGoal = usePatchGoalsId({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetGoalsIdQueryKey(goalId) });
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
      },
    },
  });
  const patchSubtask = usePatchSubtasksId({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
      },
    },
  });
  const deleteSubtask = useDeleteSubtasksId({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
      },
    },
  });

  const goal = goalRes?.data;
  const subtasks = subtasksRes?.data?.subtasks ?? [];

  const [sentimentFor, setSentimentFor] = useState<{ id: string; title: string } | null>(null);
  const [focusStyleFor, setFocusStyleFor] = useState<{ id: string; title: string } | null>(null);
  const [showCancelGoalModal, setShowCancelGoalModal] = useState(false);
  const [showUpdatePlanSheet, setShowUpdatePlanSheet] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingSubtaskId, setEditingSubtaskId] = useState<string | null>(null);
  const [draftSubtaskTitle, setDraftSubtaskTitle] = useState("");
  const [draftGoalTitle, setDraftGoalTitle] = useState("");
  const [editingStepsSubtaskId, setEditingStepsSubtaskId] = useState<string | null>(null);
  const [draftSubtaskSteps, setDraftSubtaskSteps] = useState("");

  const scrollViewRef = useRef<ScrollView>(null);
  const timelineSectionYRef = useRef(0);
  const tasksListYRef = useRef(0);
  const hasScrolledToFocusRef = useRef(false);

  const handleCancelGoal = async (body: Parameters<typeof cancelGoal>[1]) => {
    try {
      await cancelGoal(goalId, body);
      queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
      setShowCancelGoalModal(false);
      router.back();
    } catch (e) {
      console.error("[GoalDetail] Cancel goal:", e);
      Alert.alert("Error", e instanceof Error ? e.message : "Could not cancel goal.");
    }
  };

  const handleFocusSelect = (recipeId: FocusRecipeId) => {
    if (!focusStyleFor) return;
    setFocusStyleFor(null);
    router.push({
      pathname: "/focus",
      params: {
        taskId: focusStyleFor.id,
        taskTitle: focusStyleFor.title,
        goalId,
        recipeId,
      },
    });
  };

  const handleToggle = (subtaskId: string, currentStatus: string, title: string) => {
    if (currentStatus === "done") {
      patchSubtask.mutate({ id: subtaskId, data: { status: "pending" } });
      return;
    }
    setSentimentFor({ id: subtaskId, title });
  };

  const handleSentimentSelect = async (feedback: DifficultyFeedback) => {
    if (!sentimentFor) return;
    const { id, title } = sentimentFor;
    setSentimentFor(null);
    const patchData = { status: "done" as const, difficulty_feedback: feedback } as Parameters<typeof patchSubtask.mutate>[0]["data"] & { difficulty_feedback?: string };
    try {
      await patchSubtask.mutateAsync({ id, data: patchData });
      if (feedback === "too_difficult") {
        Alert.alert(
          "Restructure plan?",
          "We can break this goal into smaller steps and extend the deadline. Would you like to do that now?",
          [
            { text: "Keep current plan", style: "cancel" },
            {
              text: "Restructure plan",
              onPress: async () => {
                try {
                  await replanGoal(goalId, title);
                  queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
                  queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
                  Alert.alert(
                    "Plan updated",
                    "Your plan has been restructured with smaller steps and a later deadline. Check your new subtasks below."
                  );
                } catch (e) {
                  Alert.alert(
                    "Replan failed",
                    e instanceof Error ? e.message : "Could not restructure the plan. You can keep going with the current one."
                  );
                }
              },
            },
          ]
        );
      }
    } catch (e) {
      Alert.alert(
        feedback === "too_difficult" ? "Replan failed" : "Update failed",
        e instanceof Error ? e.message : "Something went wrong. Please try again."
      );
    }
  };

  const handleDelete = (subtaskId: string) => {
    deleteSubtask.mutate({ id: subtaskId });
  };

  const handleSubtaskTitleBlur = () => {
    if (!editingSubtaskId) return;
    const next = draftSubtaskTitle.trim();
    if (next) {
      patchSubtask.mutate({ id: editingSubtaskId, data: { title: next } });
    }
    setEditingSubtaskId(null);
  };

  const handleSubtaskStepsFocus = (subtaskId: string, currentSteps: string) => {
    setEditingStepsSubtaskId(subtaskId);
    setDraftSubtaskSteps(currentSteps);
  };

  const handleSubtaskStepsBlur = () => {
    if (!editingStepsSubtaskId) return;
    patchSubtask.mutate({
      id: editingStepsSubtaskId,
      data: { steps: draftSubtaskSteps },
    });
    setEditingStepsSubtaskId(null);
  };

  if (!goalId) {
    return (
      <>
        <Stack.Screen options={{ title: "Goal", headerBackTitle: "Goals" }} />
        <ScreenBackground>
          <ScrollView
            style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center", padding: spacing.page }}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[type.bodySmall, { color: t.textMuted }]} selectable>Invalid goal</Text>
          </ScrollView>
        </ScreenBackground>
      </>
    );
  }

  if (goalLoading || goalError) {
    return (
      <>
        <Stack.Screen options={{ title: "Goal", headerBackTitle: "Goals" }} />
        <ScreenBackground>
          <ScrollView
            style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center", padding: spacing.page }}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[type.bodySmall, { color: t.textMuted }]} selectable>
            {goalLoading ? "Loading…" : "Could not load goal."}
          </Text>
          </ScrollView>
        </ScreenBackground>
      </>
    );
  }

  const fullTitle = (goal?.title_full && goal.title_full.trim() !== "" ? goal.title_full : goal?.title) ?? "Goal";
  const GoalIcon = getGoalIcon(goal?.icon);
  const { short: displayTitle, isTruncated: titleTruncated } = shortTitle(fullTitle);
  const completedCount = subtasks.filter((s) => s.status === "done").length;
  const totalCount = subtasks.length;
  const pendingCount = totalCount - completedCount;

  const targetYmd = goal?.target_date ?? "";
  const today = new Date().toISOString().slice(0, 10);
  let daysLeft: number | null = null;
  if (targetYmd) {
    const targetMs = new Date(targetYmd + "T12:00:00Z").getTime();
    const todayMs = new Date(today + "T12:00:00Z").getTime();
    daysLeft = Math.ceil((targetMs - todayMs) / (24 * 60 * 60 * 1000));
  }
  const dueLine =
    daysLeft === null
      ? ""
      : daysLeft < 0
        ? "Past due"
        : daysLeft === 0
          ? "Due today"
          : daysLeft === 1
            ? "Due tomorrow"
            : `Due in ${daysLeft} days`;
  const pct = totalCount > 0 ? completedCount / totalCount : 0;
  const contextLine =
    totalCount === 0
      ? null
      : pendingCount === 0
        ? "All done for this goal!"
        : pct >= 0.5 && (daysLeft === null || daysLeft >= 0)
          ? `You're on track · ${pendingCount} task${pendingCount !== 1 ? "s" : ""} left · ${dueLine}`
          : `${pendingCount} task${pendingCount !== 1 ? "s" : ""} left · ${dueLine}`;

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenBackground>
        <ScrollView
          ref={scrollViewRef}
          style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: safeArea.bottom + 24 }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        {/* Hero header */}
        <View
          style={{
            paddingHorizontal: spacing.page,
            paddingTop: insets.top + 16,
            paddingBottom: 24,
            borderBottomWidth: 1,
            borderBottomColor: t.separator,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <Pressable onPress={() => router.back()} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.6)", borderWidth: 1, borderColor: t.cardBorder, alignItems: "center", justifyContent: "center" }}>
                <Icons.back size={20} color={t.textPrimary} />
              </View>
            </Pressable>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Pressable
                onPress={() => {
                  if (isEditMode) {
                    const goalTitleNext = draftGoalTitle.trim();
                    if (goalTitleNext && goalTitleNext !== fullTitle) {
                      patchGoal.mutate({ id: goalId, data: { title: goalTitleNext } });
                    }
                    if (editingSubtaskId && draftSubtaskTitle.trim()) {
                      patchSubtask.mutate({ id: editingSubtaskId, data: { title: draftSubtaskTitle.trim() } });
                    }
                    if (editingStepsSubtaskId) {
                      patchSubtask.mutate({ id: editingStepsSubtaskId, data: { steps: draftSubtaskSteps } });
                    }
                    setIsEditMode(false);
                    setEditingSubtaskId(null);
                    setEditingStepsSubtaskId(null);
                  } else {
                    setDraftGoalTitle(fullTitle);
                    setIsEditMode(true);
                  }
                }}
                style={({ pressed }) => ({
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.6)",
                  borderWidth: 1,
                  borderColor: t.cardBorder,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                {isEditMode ? (
                  <Icons.checkmark size={22} color={t.iconDefault} />
                ) : (
                  <Icons.pencil size={20} color={t.iconMuted} />
                )}
              </Pressable>
              <Pressable
                onPress={() => setShowCancelGoalModal(true)}
                style={({ pressed }) => ({
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.6)",
                  borderWidth: 1,
                  borderColor: t.cardBorder,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Icons.trash size={20} color={t.iconMuted} />
              </Pressable>
            </View>
          </View>
          {/* Icon + title row */}
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 20, marginBottom: 20 }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 24,
                backgroundColor: colors.stone[900],
                alignItems: "center",
                justifyContent: "center",
                ...(t.mode === "dark" ? {} : shadow.lifted),
                flexShrink: 0,
              }}
            >
              <GoalIcon size={34} color={colors.paper.white} />
            </View>
            <View style={{ flex: 1, minWidth: 0, paddingTop: 4 }}>
              {isEditMode ? (
                <TextInput
                  value={draftGoalTitle}
                  onChangeText={setDraftGoalTitle}
                  onBlur={() => {
                    const next = draftGoalTitle.trim();
                    if (next && next !== fullTitle) {
                      patchGoal.mutate({ id: goalId, data: { title: next } });
                    }
                  }}
                  placeholder="Goal title"
                  placeholderTextColor={t.inputPlaceholder}
                  style={[
                    type.h1,
                    {
                      fontFamily: font.bold,
                      fontSize: 24,
                      letterSpacing: -0.4,
                      color: t.textPrimary,
                      marginBottom: 4,
                      paddingVertical: 0,
                    },
                  ]}
                  multiline={false}
                  selectTextOnFocus
                />
              ) : (
                <Text
                  style={[
                    type.h1,
                    {
                      fontFamily: font.bold,
                      fontSize: 24,
                      letterSpacing: -0.4,
                      color: t.textPrimary,
                      marginBottom: 6,
                      lineHeight: 30,
                    },
                  ]}
                  selectable
                  numberOfLines={3}
                >
                  {displayTitle}
                </Text>
              )}
              {/* Meta row */}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {dueLine ? (
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      backgroundColor: daysLeft !== null && daysLeft <= 3
                        ? t.accentMuted
                        : t.separator,
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={[
                        type.captionSmall,
                        {
                          fontFamily: font.semiBold,
                          color: daysLeft !== null && daysLeft <= 3 ? t.accentSecondary : t.textMuted,
                          letterSpacing: 0.2,
                        },
                      ]}
                      selectable
                    >
                      {dueLine}
                    </Text>
                  </View>
                ) : null}
                {totalCount > 0 && (
                  <Text style={[type.captionSmall, { color: t.textMuted, fontFamily: font.medium }]} selectable>
                    {completedCount}/{totalCount} tasks
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Progress bar */}
          {totalCount > 0 && (
            <View style={{ marginBottom: contextLine ? 12 : 0 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <Text style={[type.captionSmall, { fontFamily: font.bold, color: t.accentSecondary, letterSpacing: 0.5 }]}>
                  {Math.round(pct * 100)}% COMPLETE
                </Text>
                {contextLine ? (
                  <Text style={[type.captionSmall, { color: t.textMuted, fontFamily: font.medium }]} selectable numberOfLines={1}>
                    {contextLine}
                  </Text>
                ) : null}
              </View>
              <View
                style={{
                  height: 5,
                  width: "100%",
                  backgroundColor: t.separator,
                  borderRadius: radius.full,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${Math.round(pct * 100)}%`,
                    backgroundColor: t.accent,
                    borderRadius: radius.full,
                  }}
                />
              </View>
            </View>
          )}

          {isGenerating && (subtasksLoading || subtasks.length === 0) && <GeneratingPlanBanner />}
        </View>

        {/* Timeline */}
        <View
          style={{ paddingHorizontal: spacing.page, paddingTop: 24, paddingBottom: 24 }}
          onLayout={(e) => {
            timelineSectionYRef.current = e.nativeEvent.layout.y;
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <Text style={[type.captionSmall, { fontFamily: font.bold, color: t.textMuted, letterSpacing: 1.5, textTransform: "uppercase" as const }]}>Tasks</Text>
            <Pressable
              onPress={() => setShowUpdatePlanSheet(true)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 10,
                backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.08)" : t.separator,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Icons.pencil size={16} color={t.iconMuted} />
              <Text style={[type.caption, { fontFamily: font.semiBold, color: t.textSecondary }]}>
                {subtasks.length === 0 ? "Add plan" : "Update plan"}
              </Text>
            </Pressable>
          </View>
          {isGenerating && (subtasksLoading || subtasks.length === 0) ? (
            <SubtaskSkeletons />
          ) : subtasksLoading ? (
            <Text style={[type.bodySmall, { color: t.textMuted }]}>Loading…</Text>
          ) : subtasks.length === 0 ? (
            <View
              style={{
                padding: spacing.card,
                backgroundColor: t.card,
                borderRadius: radius.card,
                borderCurve: "continuous",
                borderWidth: 1,
                borderColor: t.cardBorder,
              }}
            >
              <Text style={[type.bodySmall, { color: t.textSecondary }]} selectable>
                No subtasks yet. Tap "Add plan" above to create a plan with the assistant.
              </Text>
            </View>
          ) : (
            <View
              style={{ gap: 24 }}
              onLayout={(e) => {
                tasksListYRef.current = e.nativeEvent.layout.y;
              }}
            >
              {subtasks.map((s) => {
                const isFocused = focusSubtaskId && s.id === focusSubtaskId;
                const isEditingThis = editingSubtaskId === s.id;
                const isEditingStepsThis = editingStepsSubtaskId === s.id;
                const item = (
                  <SubtaskItem
                    key={s.id}
                    title={isEditingThis ? draftSubtaskTitle : (s.title ?? "")}
                    generalDescription={s.general_description}
                    steps={s.steps}
                    status={s.status ?? "pending"}
                    estimatedDays={s.estimated_days ?? 0}
                    estimatedDifficulty={s.estimated_difficulty}
                    difficultyFeedback={s.difficulty_feedback}
                    completed={s.status === "done"}
                    defaultExpanded={isFocused}
                    onToggle={() => handleToggle(s.id!, s.status ?? "pending", s.title ?? "")}
                    onFocus={() => setFocusStyleFor({ id: s.id!, title: s.title ?? "" })}
                    onEdit={isEditMode ? () => { setEditingSubtaskId(s.id!); setDraftSubtaskTitle(s.title ?? ""); } : undefined}
                    onDelete={() => handleDelete(s.id!)}
                    editMode={isEditMode}
                    isEditingTitle={isEditingThis}
                    onTitleChange={setDraftSubtaskTitle}
                    onTitleBlur={handleSubtaskTitleBlur}
                    stepsValue={isEditingStepsThis ? draftSubtaskSteps : undefined}
                    onStepsFocus={isEditMode ? () => handleSubtaskStepsFocus(s.id!, s.steps ?? "") : undefined}
                    onStepsChange={setDraftSubtaskSteps}
                    onStepsBlur={isEditMode ? handleSubtaskStepsBlur : undefined}
                  />
                );
                if (isFocused) {
                  return (
                    <View
                      key={s.id}
                      onLayout={(e) => {
                        if (hasScrolledToFocusRef.current) return;
                        hasScrolledToFocusRef.current = true;
                        const taskY = e.nativeEvent.layout.y;
                        const totalY =
                          timelineSectionYRef.current + tasksListYRef.current + taskY;
                        scrollViewRef.current?.scrollTo({
                          y: Math.max(0, totalY - 100),
                          animated: true,
                        });
                      }}
                    >
                      {item}
                    </View>
                  );
                }
                return item;
              })}
            </View>
          )}
        </View>
        </ScrollView>
      </ScreenBackground>

      <TaskSentimentModal
        visible={!!sentimentFor}
        taskTitle={sentimentFor?.title ?? ""}
        onSelect={handleSentimentSelect}
        onClose={() => setSentimentFor(null)}
      />

      <FocusStyleSheet
        visible={!!focusStyleFor}
        taskTitle={focusStyleFor?.title ?? ""}
        onSelect={handleFocusSelect}
        onClose={() => setFocusStyleFor(null)}
      />

      <CancelGoalModal
        visible={showCancelGoalModal}
        goalTitle={fullTitle}
        onConfirm={handleCancelGoal}
        onClose={() => setShowCancelGoalModal(false)}
      />

      <UpdatePlanChatSheet
        visible={showUpdatePlanSheet}
        onClose={() => setShowUpdatePlanSheet(false)}
        goalId={goalId}
        onPlanUpdated={() => {
          queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(goalId) });
          queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
        }}
      />
    </>
  );
}

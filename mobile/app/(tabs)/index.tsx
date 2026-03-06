import { ScreenBackground } from "@/components/ui/screen-background";
import { router } from "expo-router";
import { useState } from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddGoalChatSheet } from "@/components/add-goal-chat-sheet";
import { GoalCard } from "@/components/goal-card";
import { Icons } from "@/components/icons";
import { TodayStrip } from "@/components/today-strip";
import { WhatsNextCard } from "@/components/whats-next-card";
import {
  useGetGoals,
  useGetGoalsGoalIdSubtasks,
  getGoalsGoalIdSubtasks,
  getGetGoalsGoalIdSubtasksQueryKey,
  getGetGoalsQueryKey,
} from "@/src/api/api";
import { useAuth } from "@/src/auth/auth-context";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";
import type { Goal } from "@/src/api/model";
import type { Subtask } from "@/src/api/model";

function formatDay(date: Date) {
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

function useGoalsList() {
  const { isAuthenticated } = useAuth();
  const { data, isLoading, isError, error } = useGetGoals({
    query: { enabled: isAuthenticated },
  });
  const goals: Goal[] = data?.data?.goals ?? [];
  return { goals, isLoading, isError, error };
}

function useNextTask(goalId: string | undefined) {
  const { data } = useGetGoalsGoalIdSubtasks(goalId ?? "", {
    query: { enabled: !!goalId },
  });
  const subtasks: Subtask[] = data?.data?.subtasks ?? [];
  const next = subtasks.find((s) => s.status !== "done");
  const goal = goalId ? { id: goalId } : null;
  return { nextSubtask: next, subtasks, goal };
}

function todayRange() {
  const d = new Date();
  const today = d.toISOString().slice(0, 10);
  const next = new Date(d);
  next.setDate(next.getDate() + 7);
  const end = next.toISOString().slice(0, 10);
  return { today, end };
}

function useTodaySummary(goals: Goal[]) {
  const { today, end } = todayRange();
  const results = useQueries({
    queries: goals.map((g) => ({
      queryKey: getGetGoalsGoalIdSubtasksQueryKey(g.id ?? ""),
      queryFn: () => getGoalsGoalIdSubtasks(g.id ?? ""),
      enabled: !!g.id,
    })),
  });
  let goalsWithTasksDue = 0;
  let totalPendingTasks = 0;
  results.forEach((res, i) => {
    const goal = goals[i];
    if (!goal?.target_date) return;
    if (goal.target_date < today || goal.target_date > end) return;
    const subtasks: Subtask[] = res.data?.data?.subtasks ?? [];
    const pending = subtasks.filter((s) => s.status !== "done").length;
    if (pending > 0) {
      goalsWithTasksDue += 1;
      totalPendingTasks += pending;
    }
  });
  return { goalsWithTasksDue, totalPendingTasks };
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [showAddGoalSheet, setShowAddGoalSheet] = useState(false);
  const { goals, isLoading, isError } = useGoalsList();
  const firstGoalId = goals[0]?.id;
  const { nextSubtask, subtasks: firstGoalSubtasks } = useNextTask(firstGoalId);
  const { goalsWithTasksDue, totalPendingTasks } = useTodaySummary(goals);

  const hasGoals = goals.length > 0;
  const hasNextTask = !!nextSubtask && !!firstGoalId;
  const firstGoalCompleted =
    firstGoalSubtasks.length > 0
      ? firstGoalSubtasks.filter((s) => s.status === "done").length
      : 0;
  const firstGoalTotal = firstGoalSubtasks.length;

  const handleCompleteNext = () => {
    if (!nextSubtask?.id) return;
    // Optimistic: invalidate so goal detail can refetch; toggle is done in goal detail or we could call patch here
    queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(firstGoalId) });
    queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
    router.push(`/goal/${firstGoalId}`);
  };

  if (isLoading) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background.page }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: spacing.page,
          paddingTop: Math.max(insets.top, Platform.OS === "android" ? 28 : 0) + spacing.page,
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.bodySmall, { color: colors.stone[600] }]}>Loading goals…</Text>
      </ScrollView>
    );
  }

  if (isError) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background.page }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: spacing.page,
          paddingTop: Math.max(insets.top, Platform.OS === "android" ? 28 : 0) + spacing.page,
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.bodySmall, { color: colors.stone[600], textAlign: "center" }]} selectable>
          Could not load goals. Pull to retry.
        </Text>
      </ScrollView>
    );
  }

  const dayLabel = formatDay(new Date());

  return (
    <ScreenBackground>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: spacing.page,
          paddingTop: Math.max(insets.top, Platform.OS === "android" ? 28 : 0) + 16,
          paddingBottom: safeArea.bottom + 100,
          gap: 24,
          zIndex: 1,
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        {/* Aether header */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <View>
            <Text
              style={[
                type.captionSmall,
                {
                  color: colors.orange[600],
                  marginBottom: 5,
                  letterSpacing: 2,
                  fontFamily: font.semiBold,
                  textTransform: "uppercase",
                },
              ]}
              selectable
            >
              {dayLabel}
            </Text>
            <Text
              style={[
                type.display,
                { color: colors.stone[900] },
              ]}
              selectable
            >
              Aether<Text style={{ color: colors.orange[500] }}>.</Text>
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/(tabs)/profile")}
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 22,
              padding: 2,
              backgroundColor: colors.paper.white,
              borderWidth: 1,
              borderColor: colors.stone[200],
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.85 : 1,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 4,
              elevation: 2,
            })}
          >
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.stone[100], alignItems: "center", justifyContent: "center" }}>
              <Text style={[type.body, { fontFamily: font.bold, color: colors.stone[900] }]} selectable>
                {user?.email?.slice(0, 2).toUpperCase() ?? "?"}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Today strip */}
        <TodayStrip goalsWithTasksDue={goalsWithTasksDue} totalPendingTasks={totalPendingTasks} />

        {/* What's next */}
        <View style={{ gap: 12 }}>
          <Text style={[type.captionSmall, { fontFamily: font.bold, color: colors.stone[500], letterSpacing: 1.5, textTransform: "uppercase" as const }]}>
            {"What's next"}
          </Text>
          <WhatsNextCard
          title="What's next?"
          taskTitle={nextSubtask?.title ?? ""}
          taskGeneralDescription={nextSubtask?.general_description}
          taskSteps={nextSubtask?.steps}
          taskEstimatedDifficulty={nextSubtask?.estimated_difficulty}
          goalName={goals.find((g) => g.id === firstGoalId)?.title ?? ""}
          goalIcon={goals.find((g) => g.id === firstGoalId)?.icon}
          onComplete={handleCompleteNext}
          onSeeGoal={
            firstGoalId
              ? () =>
                  router.push({
                    pathname: "/goal/[id]",
                    params: { id: firstGoalId, subtaskId: nextSubtask?.id ?? "" },
                  })
              : undefined
          }
          empty={!hasNextTask}
          emptyMessage={hasGoals ? "All caught up for now" : "Add a goal to get started"}
          />
        </View>

        {/* Active Goals */}
        <View style={{ gap: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={[type.captionSmall, { fontFamily: font.bold, color: colors.stone[500], letterSpacing: 1.5, textTransform: "uppercase" as const }]}>
              Active Goals
            </Text>
            <Text style={[type.captionSmall, { fontFamily: font.medium, color: colors.stone[400] }]}>
              {goals.length} goal{goals.length !== 1 ? "s" : ""}
            </Text>
          </View>
          {hasGoals ? (
            <View style={{ gap: 16 }}>
              {goals.map((g) => {
                const isFirst = g.id === firstGoalId;
                const completed = isFirst ? firstGoalCompleted : 0;
                const total = isFirst ? firstGoalTotal : 0;
                const targetYmd = g.target_date ?? "";
                const today = new Date().toISOString().slice(0, 10);
                const dueSoon =
                  !!targetYmd &&
                  targetYmd >= today &&
                  (() => {
                    const t = new Date(targetYmd).getTime();
                    const d = new Date(today).getTime();
                    return (t - d) / (24 * 60 * 60 * 1000) <= 3;
                  })();
                return (
                  <GoalCard
                    key={g.id}
                    id={g.id ?? ""}
                    title={g.title ?? ""}
                    targetDate={g.target_date ?? ""}
                    status={g.status ?? "active"}
                    completedTasks={completed}
                    totalTasks={total}
                    icon={g.icon}
                    dueSoon={dueSoon}
                    primary={isFirst}
                  />
                );
              })}
            </View>
          ) : (
            <View
              style={{
                paddingVertical: 32,
                paddingHorizontal: 24,
                backgroundColor: "rgba(255,255,255,0.5)",
                borderRadius: radius.card,
                borderCurve: "continuous",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.9)",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: colors.stone[700], textAlign: "center" }]} selectable>
                No goals yet
              </Text>
              <Text style={[type.caption, { color: colors.stone[400], textAlign: "center", lineHeight: 20 }]} selectable>
                Tap the + button and let AI help{"\n"}you plan your first goal.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* FAB with ring */}
      <View
        style={{
          position: "absolute",
          right: spacing.page,
          bottom: safeArea.bottom + 80,
          padding: 2,
          borderRadius: 26,
          backgroundColor: colors.background.page,
          borderWidth: 2,
          borderColor: "rgba(255,255,255,0.9)",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <Pressable
          onPress={() => setShowAddGoalSheet(true)}
          style={({ pressed }) => ({
            width: 64,
            height: 64,
            borderRadius: 24,
            borderCurve: "continuous",
            backgroundColor: colors.stone[900],
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#1c1917",
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.35,
            shadowRadius: 24,
            elevation: 10,
            transform: [{ scale: pressed ? 0.96 : 1 }],
          })}
        >
          <Icons.add size={28} color={colors.paper.white} />
        </Pressable>
      </View>

      <AddGoalChatSheet
        visible={showAddGoalSheet}
        onClose={() => setShowAddGoalSheet(false)}
        onGoalCreated={(goalId, options) =>
          router.push(
            options?.generating
              ? { pathname: "/goal/[id]", params: { id: goalId, generating: "1" } }
              : { pathname: "/goal/[id]", params: { id: goalId } }
          )
        }
      />
    </ScreenBackground>
  );
}

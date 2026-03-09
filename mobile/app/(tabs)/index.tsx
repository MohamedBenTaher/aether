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
import { font, type, radius, safeArea, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";
import type { Goal } from "@/src/api/model";
import type { Subtask } from "@/src/api/model";

function formatDate(date: Date) {
  const day = date.toLocaleDateString("en-US", { weekday: "short" });
  const num = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleDateString("en-US", { month: "long" });
  return `${day} ${num}, ${month}`;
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
  return { nextSubtask: next, subtasks };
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

function Section({
  label,
  count,
  defaultOpen = true,
  children,
}: {
  label: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={{ gap: open ? 4 : 0 }}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 }}
      >
        <Text style={[type.h3, { fontFamily: font.bold, color: t.textPrimary }]}>
          {label}
        </Text>
        {count !== undefined && (
          <Text style={[type.captionSmall, { color: t.textMuted, fontFamily: font.medium }]}>
            {count}
          </Text>
        )}
        <View style={{ marginLeft: 2 }}>
          {open ? (
            <Icons.chevronDown size={16} color={t.textMuted} />
          ) : (
            <Icons.chevronForward size={14} color={t.textMuted} />
          )}
        </View>
      </Pressable>
      {open && children}
    </View>
  );
}

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const t = useTheme();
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
    queryClient.invalidateQueries({ queryKey: getGetGoalsGoalIdSubtasksQueryKey(firstGoalId) });
    queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
    router.push(`/goal/${firstGoalId}`);
  };

  if (isLoading) {
    return (
      <ScreenBackground>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.page }}>
          <Text style={[type.bodySmall, { color: t.textSecondary }]}>Loading goals...</Text>
        </View>
      </ScreenBackground>
    );
  }

  if (isError) {
    return (
      <ScreenBackground>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: spacing.page }}>
          <Text style={[type.bodySmall, { color: t.textSecondary, textAlign: "center" }]}>
            Could not load goals. Pull to retry.
          </Text>
        </View>
      </ScreenBackground>
    );
  }

  const dateLabel = formatDate(new Date());

  return (
    <ScreenBackground>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: spacing.page,
          paddingTop: Math.max(insets.top, Platform.OS === "android" ? 28 : 0) + 16,
          paddingBottom: safeArea.bottom + 100,
          gap: 8,
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <View>
            <Text style={[type.display, { color: t.textPrimary }]}>
              Aether<Text style={{ color: t.accent }}>.</Text>
            </Text>
            <Text style={[type.bodySmall, { color: t.textSecondary, marginTop: 4 }]}>
              {dateLabel}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Pressable
              onPress={() => router.push("/calendar")}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.08)" : t.bgElevated,
                borderWidth: t.mode === "dark" ? 0 : 1,
                borderColor: t.separator,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.7 : 1,
                marginTop: 6,
              })}
            >
              <Icons.calendar size={20} color={t.iconDefault} />
            </Pressable>
            <Pressable
              onPress={() => router.push("/(tabs)/profile")}
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.08)" : t.bgElevated,
                borderWidth: t.mode === "dark" ? 0 : 1,
                borderColor: t.separator,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.7 : 1,
                marginTop: 6,
              })}
            >
              <Icons.settings size={20} color={t.iconDefault} />
            </Pressable>
          </View>
        </View>

        <TodayStrip goalsWithTasksDue={goalsWithTasksDue} totalPendingTasks={totalPendingTasks} />

        <Section label="What's next" defaultOpen={true}>
          <WhatsNextCard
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
        </Section>

        <Section label="Active Goals" count={goals.length} defaultOpen={true}>
          {hasGoals ? (
            <View style={{ marginTop: 4, gap: 8 }}>
              {goals.map((g) => (
                <GoalCard
                  key={g.id}
                  id={g.id ?? ""}
                  title={g.title ?? ""}
                  targetDate={g.target_date ?? ""}
                  status={g.status ?? "active"}
                  completedTasks={0}
                  totalTasks={0}
                  icon={g.icon}
                  dueSoon={false}
                  primary={false}
                />
              ))}
            </View>
          ) : (
            <View
              style={{
                paddingVertical: 32,
                paddingHorizontal: 24,
                backgroundColor: t.card,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: t.cardBorder,
                alignItems: "center",
                gap: 8,
              }}
            >
              <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.textPrimary, textAlign: "center" }]}>
                No goals yet
              </Text>
              <Text style={[type.caption, { color: t.textMuted, textAlign: "center", lineHeight: 20 }]}>
                Tap the + button and let AI help{"\n"}you plan your first goal.
              </Text>
            </View>
          )}
        </Section>
      </ScrollView>

      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-around",
          paddingTop: 12,
          paddingBottom: Math.max(insets.bottom, safeArea.bottom),
          paddingHorizontal: spacing.page,
          backgroundColor: t.bg,
          borderTopWidth: 1,
          borderTopColor: t.separator,
        }}
      >
        <Pressable
          onPress={() => router.push("/(tabs)/profile")}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 8 })}
        >
          <Icons.back size={22} color={t.iconDefault} />
        </Pressable>
        <Pressable
          onPress={() => router.push("/calendar")}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 8 })}
        >
          <Icons.calendar size={22} color={t.iconMuted} />
        </Pressable>
        <Pressable
          onPress={() => setShowAddGoalSheet(true)}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, padding: 8 })}
        >
          <Icons.add size={26} color={t.accent} />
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

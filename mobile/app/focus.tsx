import { ScreenBackground } from "@/components/ui/screen-background";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Icons } from "@/components/icons";
import { getFocusRecipe, type FocusRecipeId } from "@/src/theme/focus-recipes";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function FocusScreen() {
  const { taskId, taskTitle, goalId, recipeId } = useLocalSearchParams<{
    taskId: string;
    taskTitle: string;
    goalId: string;
    recipeId: FocusRecipeId;
  }>();

  const recipe = recipeId ? getFocusRecipe(recipeId) : null;
  const workSeconds = recipe?.durationSeconds ?? 25 * 60;
  const breakSeconds = recipe?.breakSeconds ?? 5 * 60;

  const [phase, setPhase] = useState<"work" | "break">("work");
  const [secondsLeft, setSecondsLeft] = useState(workSeconds);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const isPomodoro = recipe?.timer === "pomodoro";
  const isCountdown = recipe?.timer === "countdown";
  const isStopwatch = recipe?.timer === "stopwatch";

  // Reset timer when recipe changes
  useEffect(() => {
    if (recipe && recipe.timer !== "stopwatch" && recipe.durationSeconds != null) {
      setSecondsLeft(recipe.durationSeconds);
      setPhase("work");
    }
  }, [recipe?.id]);

  const tick = useCallback(() => {
    if (isStopwatch) {
      setElapsed((e) => e + 1);
      return;
    }
    if (isPomodoro) {
      setSecondsLeft((s) => {
        if (s <= 1) {
          const nextPhase = phaseRef.current === "work" ? "break" : "work";
          setPhase(nextPhase);
          return nextPhase === "work" ? workSeconds : breakSeconds;
        }
        return s - 1;
      });
    } else {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }
  }, [isPomodoro, isStopwatch, workSeconds, breakSeconds]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(tick, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, tick]);

  if (!recipe || !taskId) {
    return (
      <>
        <Stack.Screen options={{ title: "Focus", headerBackTitle: "Back" }} />
        <View style={{ flex: 1, backgroundColor: colors.background.page, justifyContent: "center", alignItems: "center", padding: spacing.page }}>
          <Text style={[type.bodySmall, { color: colors.ink[600] }]} selectable>Invalid focus session. Go back and select a task and focus style.</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16, paddingVertical: 12, paddingHorizontal: 20, backgroundColor: colors.ink[900], borderRadius: radius.button }}>
            <Text style={[type.body, { fontFamily: font.semiBold, color: colors.paper.white }]}>Back</Text>
          </Pressable>
        </View>
      </>
    );
  }

  const displayTime = isStopwatch
    ? formatTime(elapsed)
    : formatTime(secondsLeft);
  const isBreak = isPomodoro && phase === "break";

  return (
    <>
      <Stack.Screen
        options={{
          title: recipe.label,
          headerBackTitle: "Task",
          headerShadowVisible: false,
        }}
      />
      <ScreenBackground
        style={{
          backgroundColor: isBreak ? colors.paper[100] : colors.background.page,
        }}
      >
        <View
          style={{
            flex: 1,
            paddingHorizontal: spacing.page,
            paddingTop: safeArea.bottom ? 24 : 48,
            paddingBottom: safeArea.bottom + 24,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
        {/* Task (Deep Dive shows only this task) */}
        <View style={{ alignItems: "center", flex: 1, justifyContent: "center" }}>
          <Text
            style={[type.caption, {
              color: colors.ink[600],
              textAlign: "center",
              marginBottom: 8,
            }]}
            numberOfLines={1}
            selectable
          >
            {taskTitle ?? "Task"}
          </Text>
          <Text
            style={{
              ...type.display,
              fontSize: 48,
              fontFamily: font.bold,
              color: colors.ink[900],
              fontVariant: ["tabular-nums"],
            }}
            selectable
          >
            {displayTime}
          </Text>
          {isPomodoro && (
            <Text style={[type.caption, { color: colors.ink[600], marginTop: 8 }]}>
              {isBreak ? "Break" : "Focus"}
            </Text>
          )}
          {isCountdown && !isPomodoro && secondsLeft === 0 && (
            <Text style={[type.h3, { color: colors.ink[900], marginTop: 16 }]}>
              Done!
            </Text>
          )}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 24 }}>
          <Pressable
            onPress={() => setRunning((r) => !r)}
            style={({ pressed }) => ({
              width: 72,
              height: 72,
              borderRadius: 36,
              borderCurve: "continuous",
              backgroundColor: colors.ink[900],
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.9 : 1,
            })}
          >
            {running ? (
              <Icons.pause size={32} color={colors.paper.white} />
            ) : (
              <Icons.play size={32} color={colors.paper.white} />
            )}
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              paddingVertical: 14,
              paddingHorizontal: 24,
              borderRadius: radius.button,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: colors.paper[200],
              backgroundColor: colors.paper.white,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text style={[type.body, { fontFamily: font.semiBold, color: colors.ink[700] }]}>End session</Text>
          </Pressable>
        </View>
      </View>
      </ScreenBackground>
    </>
  );
}

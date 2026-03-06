import { ScreenBackground } from "@/components/ui/screen-background";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Pressable } from "react-native";

import { usePostGoals } from "@/src/api/api";
import { Icons } from "@/components/icons";
import { useQueryClient } from "@tanstack/react-query";
import { getGetGoalsQueryKey } from "@/src/api/api";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";

export default function NewGoalModal() {
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ title?: string }>();
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");

  useEffect(() => {
    const t = params?.title;
    if (t) setTitle(Array.isArray(t) ? t[0] ?? "" : t);
  }, [params?.title]);

  const postGoal = usePostGoals({
    mutation: {
      onSuccess: (res) => {
        queryClient.invalidateQueries({ queryKey: getGetGoalsQueryKey() });
        const id = res?.data?.id;
        if (id) router.replace(`/goal/${id}`);
        else router.replace("/(tabs)");
      },
      onError: (e) => {
        Alert.alert("Error", e instanceof Error ? e.message : "Could not create goal.");
      },
    },
  });

  function handleCreate() {
    const t = title.trim();
    if (!t) {
      Alert.alert("Error", "Please enter a goal title.");
      return;
    }
    if (!targetDate.trim()) {
      Alert.alert("Error", "Please enter a target date (YYYY-MM-DD).");
      return;
    }
    postGoal.mutate({
      data: {
        title: t,
        target_date: targetDate.trim(),
      },
    });
  }

  return (
    <ScreenBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
      behavior={process.env.EXPO_OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          padding: spacing.page,
          paddingBottom: safeArea.bottom + spacing.page,
        }}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginBottom: 24 }}>
          <Icons.back size={20} color={colors.ink[600]} />
          <Text style={[type.h3, { fontFamily: font.regular, color: colors.ink[600] }]}>Cancel</Text>
        </Pressable>

        <View style={{ marginBottom: 32 }}>
          <Text style={[type.h1, { fontFamily: font.bold, color: colors.ink[900], marginBottom: 8 }]}>New goal</Text>
          <Text style={[type.bodySmall, { color: colors.ink[600] }]}>
            Add a goal and optional target date. You can attach a plan or subtasks later.
          </Text>
        </View>

        <View style={{ gap: 16 }}>
          <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: colors.ink[900] }]}>Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Ship Aether MVP"
            placeholderTextColor={colors.ink[600]}
            autoCapitalize="words"
            style={{
              padding: 16,
              ...type.body,
              backgroundColor: colors.paper.white,
              borderRadius: radius.button,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: colors.paper[200],
              color: colors.ink[900],
            }}
          />

          <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: colors.ink[900] }]}>Target date (YYYY-MM-DD)</Text>
          <TextInput
            value={targetDate}
            onChangeText={setTargetDate}
            placeholder="2026-03-15"
            placeholderTextColor={colors.ink[600]}
            autoCapitalize="none"
            style={{
              padding: 16,
              ...type.body,
              backgroundColor: colors.paper.white,
              borderRadius: radius.button,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: colors.paper[200],
              color: colors.ink[900],
            }}
          />
        </View>

        <Pressable
          onPress={handleCreate}
          disabled={postGoal.isPending}
          style={({ pressed }) => ({
            marginTop: 32,
            paddingVertical: 16,
            backgroundColor: colors.ink[900],
            borderRadius: radius.button,
            borderCurve: "continuous",
            alignItems: "center",
            opacity: postGoal.isPending ? 0.7 : pressed ? 0.9 : 1,
          })}
        >
          <Text style={[type.h3, { color: colors.paper.white }]}>
            {postGoal.isPending ? "Creating…" : "Create goal"}
          </Text>
        </Pressable>
      </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

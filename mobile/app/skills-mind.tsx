import { ScreenBackground } from "@/components/ui/screen-background";
import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Pressable } from "react-native";
import Animated, { Easing, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icons } from "@/components/icons";
import {
  useSkillsMap,
  useSkillsMapSuggestions,
  type SkillLabel,
  type SuggestedGoalItem,
} from "@/src/api/skills-map";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";

function SkillRow({ skill, maxCount }: { skill: SkillLabel; maxCount: number }) {
  const pct = maxCount > 0 ? Math.min((skill.count / maxCount) * 100, 100) : 0;
  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: colors.stone[800] }]} selectable>
          {skill.label}
        </Text>
        <Text style={[type.captionSmall, { color: colors.stone[500], fontVariant: ["tabular-nums"] as const }]} selectable>
          {skill.count} task{skill.count !== 1 ? "s" : ""}
        </Text>
      </View>
      <View style={{ height: 6, backgroundColor: colors.stone[100], borderRadius: radius.full, overflow: "hidden" }}>
        <View
          style={{
            height: "100%",
            width: `${pct}%`,
            backgroundColor: colors.orange[500],
            borderRadius: radius.full,
          }}
        />
      </View>
    </View>
  );
}

function SuggestionCard({
  suggestion,
  onPress,
}: {
  suggestion: SuggestedGoalItem;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: colors.paper.white,
        borderRadius: radius.card,
        padding: 20,
        borderWidth: 1,
        borderColor: colors.stone[200],
        opacity: pressed ? 0.9 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <Text style={[type.h3, { color: colors.stone[900], marginBottom: 8 }]} selectable numberOfLines={2}>
        {suggestion.title}
      </Text>
      {suggestion.rationale ? (
        <Text style={[type.caption, { color: colors.stone[600], lineHeight: 20 }]} selectable numberOfLines={2}>
          {suggestion.rationale}
        </Text>
      ) : null}
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 12, gap: 6 }}>
        <Text style={[type.captionSmall, { fontFamily: font.semiBold, color: colors.orange[600] }]}>Add as goal</Text>
        <Icons.chevronForward size={14} color={colors.orange[600]} />
      </View>
    </Pressable>
  );
}

export default function SkillsMindScreen() {
  const insets = useSafeAreaInsets();
  const { data: mapData, isLoading: mapLoading, error: mapError } = useSkillsMap();
  const { data: suggestionsData, isLoading: suggestionsLoading } = useSkillsMapSuggestions();

  const summary = mapData?.summary ?? { completed_goals: 0, completed_tasks: 0 };
  const skills = mapData?.skills ?? [];
  const narrative = mapData?.narrative ?? "";
  const suggestions = suggestionsData?.suggestions ?? [];

  const maxSkillCount = skills.length ? Math.max(...skills.map((s) => s.count), 1) : 1;

  function handleSuggestionPress(s: SuggestedGoalItem) {
    router.push({
      pathname: "/new-goal",
      params: { title: s.title },
    });
  }

  return (
    <ScreenBackground>
      <Pressable
        onPress={() => router.back()}
        style={({ pressed }) => ({
          position: "absolute",
          top: insets.top + 8,
          left: spacing.page,
          zIndex: 10,
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: "rgba(255,255,255,0.6)",
          borderWidth: 1,
          borderColor: colors.stone[200],
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Icons.back size={20} color={colors.stone[900]} />
      </Pressable>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: spacing.page,
          paddingTop: insets.top + 56,
          paddingBottom: safeArea.bottom + 24,
          gap: 24,
        }}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.duration(280).easing(Easing.out(Easing.cubic))}
          style={{ marginBottom: 8 }}
        >
          <Text style={[type.h1, { fontFamily: font.bold, color: colors.stone[900] }]} selectable>
            Skills Mind
          </Text>
          <Text style={[type.bodySmall, { color: colors.stone[500], marginTop: 4 }]} selectable>
            Your progress inferred from completed goals and tasks
          </Text>
        </Animated.View>

        {mapLoading ? (
          <Text style={[type.caption, { color: colors.stone[500] }]}>Loading…</Text>
        ) : mapError ? (
          <Text style={[type.caption, { color: colors.stone[600] }]}>
            Could not load your skills map. Pull to retry.
          </Text>
        ) : (
          <>
            {/* Summary */}
            <Animated.View
              entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(50)}
              style={{
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 16,
                padding: 20,
                borderWidth: 1,
                borderColor: "rgba(231,229,228,0.6)",
              }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
                <View>
                  <Text style={[type.labelSmall, { color: colors.stone[500], letterSpacing: 0.5 }]} selectable>
                    COMPLETED
                  </Text>
                  <Text style={[type.h2, { fontFamily: font.bold, color: colors.stone[900], marginTop: 4 }]} selectable>
                    {summary.completed_tasks} task{summary.completed_tasks !== 1 ? "s" : ""} across {summary.completed_goals} goal{summary.completed_goals !== 1 ? "s" : ""}
                  </Text>
                </View>
              </View>
            </Animated.View>

            {/* Narrative */}
            {narrative ? (
              <Animated.View
                entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(75)}
                style={{
                  backgroundColor: colors.stone[100],
                  borderRadius: radius.sm,
                  padding: 16,
                }}
              >
                <Text style={[type.bodySmall, { color: colors.stone[700], lineHeight: 22 }]} selectable>
                  {narrative}
                </Text>
              </Animated.View>
            ) : null}

            {/* Skills list */}
            {skills.length > 0 ? (
              <Animated.View
                entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(100)}
                style={{
                  backgroundColor: "rgba(255,255,255,0.8)",
                  borderRadius: 16,
                  padding: 20,
                  borderWidth: 1,
                  borderColor: "rgba(231,229,228,0.6)",
                }}
              >
                <Text style={[type.labelSmall, { color: colors.stone[500], marginBottom: 16, letterSpacing: 0.5 }]} selectable>
                  SKILLS & TOPICS
                </Text>
                {skills.map((skill) => (
                  <SkillRow key={skill.label} skill={skill} maxCount={maxSkillCount} />
                ))}
              </Animated.View>
            ) : summary.completed_tasks === 0 ? (
              <Animated.View
                entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(100)}
                style={{
                  backgroundColor: colors.stone[100],
                  borderRadius: radius.sm,
                  padding: 20,
                }}
              >
                <Text style={[type.bodySmall, { color: colors.stone[600], lineHeight: 22 }]} selectable>
                  Complete goals and tasks to see your skills map here. Your accomplishments will shape your inferred skills and suggested next steps.
                </Text>
              </Animated.View>
            ) : null}

            {/* Suggested next steps */}
            <Animated.View entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(125)}>
              <Text style={[type.labelSmall, { color: colors.stone[500], paddingHorizontal: 4, marginBottom: 12, letterSpacing: 0.5 }]} selectable>
                SUGGESTED NEXT STEPS
              </Text>
              {suggestionsLoading ? (
                <Text style={[type.caption, { color: colors.stone[500] }]}>Loading suggestions…</Text>
              ) : suggestions.length > 0 ? (
                <View style={{ gap: 12 }}>
                  {suggestions.map((s) => (
                    <SuggestionCard
                      key={s.title}
                      suggestion={s}
                      onPress={() => handleSuggestionPress(s)}
                    />
                  ))}
                </View>
              ) : (
                <View
                  style={{
                    backgroundColor: colors.stone[100],
                    borderRadius: radius.sm,
                    padding: 16,
                  }}
                >
                  <Text style={[type.caption, { color: colors.stone[600] }]} selectable>
                    Complete more goals to get personalized next-step suggestions.
                  </Text>
                </View>
              )}
            </Animated.View>
          </>
        )}
      </ScrollView>
    </ScreenBackground>
  );
}

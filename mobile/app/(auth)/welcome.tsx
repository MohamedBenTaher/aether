import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  FadeInUp,
  FadeOut,
  Layout,
  ZoomInEasyDown,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { Icons } from "@/components/icons";
import { ScreenBackground } from "@/components/ui/screen-background";
import { colors, font, radius, safeArea, shadow, spacing, type } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

type OnboardingStep = {
  title: string;
  description: string;
  cta: string;
};

const STEPS: OnboardingStep[] = [
  {
    title: "Turn ambition into action.",
    description:
      "Clear planning with minimal friction. Focus on your goals while we handle the structure.",
    cta: "Next",
  },
  {
    title: "Let AI build your roadmap.",
    description:
      "Describe what you want to achieve. Aether breaks it down into actionable milestones.",
    cta: "Next",
  },
  {
    title: "Focus on the next step.",
    description:
      "No overwhelming lists. Just one obvious task at a time to keep your momentum going.",
    cta: "Plan my first goal",
  },
];

/** Soft drift + breathe on the illustration halo (disabled when Reduce Motion is on). */
function AmbientBreathingOrb({ style }: { style: StyleProp<ViewStyle> }) {
  const reduceMotion = useReducedMotion();
  const phase = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) {
      phase.value = 0.5;
      return;
    }
    phase.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [phase, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(phase.value, [0, 1], [5, -5]) },
      { scale: interpolate(phase.value, [0, 1], [0.97, 1.03]) },
    ],
    opacity: interpolate(phase.value, [0, 1], [0.52, 0.72]),
  }));

  return <Animated.View style={[style, animatedStyle]} />;
}

/** Gentle scale pulse for the “done” badge on step 3. */
function PulseScaleWrap({ children, style }: { children: ReactNode; style: StyleProp<ViewStyle> }) {
  const reduceMotion = useReducedMotion();
  const s = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      s.value = 1;
      return;
    }
    s.value = withRepeat(
      withSequence(
        withTiming(1.04, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [reduceMotion, s]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: s.value }],
  }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

function PlanningVisual({ t }: { t: ReturnType<typeof useTheme> }) {
  return (
    <View style={{ width: "100%", maxWidth: 320, aspectRatio: 1, alignItems: "center", justifyContent: "center" }}>
      <AmbientBreathingOrb
        style={{
          position: "absolute",
          width: 196,
          height: 196,
          borderRadius: 98,
          backgroundColor: colors.orange[100],
        }}
      />

      <Animated.View
        entering={FadeInLeft.duration(360).delay(90).easing(Easing.out(Easing.cubic))}
        style={{
          position: "absolute",
          left: 16,
          top: 78,
          width: 132,
          height: 48,
          borderRadius: 16,
          backgroundColor: t.bgElevated,
          borderWidth: 1,
          borderColor: t.separator,
          justifyContent: "center",
          paddingHorizontal: 16,
          transform: [{ rotate: "-12deg" }],
        }}
      >
        <View style={{ height: 8, width: 72, borderRadius: 999, backgroundColor: t.separator }} />
      </Animated.View>

      <Animated.View
        entering={FadeInRight.duration(360).delay(130).easing(Easing.out(Easing.cubic))}
        style={{
          position: "absolute",
          right: 8,
          bottom: 86,
          width: 102,
          height: 48,
          borderRadius: 16,
          backgroundColor: t.bgElevated,
          borderWidth: 1,
          borderColor: t.separator,
          justifyContent: "center",
          paddingHorizontal: 16,
          transform: [{ rotate: "12deg" }],
        }}
      >
        <View style={{ height: 8, width: 42, borderRadius: 999, backgroundColor: t.separator }} />
      </Animated.View>

      <Animated.View
        entering={ZoomInEasyDown.duration(420).delay(40).easing(Easing.out(Easing.cubic))}
        style={[
          shadow.soft,
          {
            width: 96,
            height: 96,
            borderRadius: 28,
            backgroundColor: t.bgElevated,
            borderWidth: 1,
            borderColor: colors.stone[100],
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        <View
          style={{
            position: "absolute",
            top: 4,
            bottom: 4,
            left: 4,
            right: 4,
            borderRadius: 24,
            borderWidth: 1.5,
            borderColor: colors.orange[100],
          }}
        />
        <Ionicons name="locate-outline" size={40} color={colors.orange[500]} />
      </Animated.View>
    </View>
  );
}

function AiVisual({ t }: { t: ReturnType<typeof useTheme> }) {
  return (
    <View style={{ width: "100%", maxWidth: 320, alignItems: "center" }}>
      <AmbientBreathingOrb
        style={{
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: 100,
          backgroundColor: colors.orange[100],
          top: 30,
        }}
      />
      <View style={{ width: "88%", gap: 10 }}>
        <Animated.View
          entering={FadeInDown.duration(380).delay(50).easing(Easing.out(Easing.cubic))}
          style={{
            height: 56,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.stone[100],
            backgroundColor: t.bgElevated,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            gap: 10,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.orange[50],
            }}
          >
            <Ionicons name="sparkles-outline" size={18} color={colors.orange[500]} />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <View style={{ width: "62%", height: 6, borderRadius: 999, backgroundColor: colors.stone[200] }} />
            <View style={{ width: "42%", height: 4, borderRadius: 999, backgroundColor: colors.stone[100] }} />
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInUp.duration(320).delay(160).easing(Easing.out(Easing.cubic))}
          style={{ height: 24, alignItems: "flex-start", justifyContent: "center", paddingLeft: 36 }}
        >
          <View
            style={{ width: 1, height: 18, borderStyle: "dashed", borderWidth: 1, borderColor: colors.stone[300] }}
          />
        </Animated.View>

        {[0, 1].map((i) => (
          <Animated.View
            key={i}
            entering={FadeInDown.duration(360).delay(220 + i * 70).easing(Easing.out(Easing.cubic))}
            style={{
              marginLeft: "14%",
              height: 48,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.stone[100],
              backgroundColor: t.bgElevated,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 14,
              gap: 10,
            }}
          >
            <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: colors.stone[300] }} />
            <View
              style={{
                width: i === 0 ? "38%" : "52%",
                height: 6,
                borderRadius: 999,
                backgroundColor: colors.stone[200],
              }}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function FocusVisual({ t }: { t: ReturnType<typeof useTheme> }) {
  return (
    <View style={{ width: "100%", maxWidth: 320, alignItems: "center", justifyContent: "center" }}>
      <AmbientBreathingOrb
        style={{
          position: "absolute",
          width: 240,
          height: 240,
          borderRadius: 120,
          backgroundColor: colors.orange[100],
        }}
      />

      {/* Background card (dimmed out list) */}
      <Animated.View
        entering={FadeInDown.duration(340).delay(60).easing(Easing.out(Easing.cubic))}
        style={{ width: "75%", gap: 12, marginBottom: -30, opacity: 0.4, transform: [{ scale: 0.95 }] }}
      >
        {[0, 1].map((i) => (
          <View
            key={i}
            style={{
              height: 56,
              backgroundColor: t.bgElevated,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.stone[200],
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
              gap: 12,
            }}
          >
            <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.stone[300] }} />
            <View style={{ width: i === 0 ? "50%" : "30%", height: 6, borderRadius: 3, backgroundColor: colors.stone[200] }} />
          </View>
        ))}
      </Animated.View>

      {/* Foreground focused card (completed) */}
      <Animated.View
        entering={FadeInUp.duration(400).delay(120).easing(Easing.out(Easing.cubic))}
        style={[
          shadow.lifted,
          {
            width: "85%",
            backgroundColor: t.bgElevated,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: colors.stone[100],
            alignItems: "center",
            marginTop: 10,
          },
        ]}
      >
        <PulseScaleWrap
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: colors.orange[500],
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
            shadowColor: colors.orange[500],
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 6,
          }}
        >
          <Ionicons name="checkmark" size={36} color={colors.paper.white} />
        </PulseScaleWrap>
        <View style={{ width: "70%", height: 8, borderRadius: 4, backgroundColor: colors.stone[200], marginBottom: 8 }} />
        <View style={{ width: "40%", height: 6, borderRadius: 3, backgroundColor: colors.stone[100] }} />
      </Animated.View>
    </View>
  );
}

export default function WelcomeScreen() {
  const t = useTheme();
  const [stepIndex, setStepIndex] = useState(0);
  const step = STEPS[stepIndex];
  const isLastStep = stepIndex === STEPS.length - 1;

  const visual =
    stepIndex === 0 ? <PlanningVisual t={t} /> : stepIndex === 1 ? <AiVisual t={t} /> : <FocusVisual t={t} />;

  function handlePrimaryAction() {
    if (isLastStep) {
      router.replace("/(auth)/register");
      return;
    }
    setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
  }

  function handleBack() {
    if (stepIndex > 0) {
      setStepIndex((prev) => Math.max(prev - 1, 0));
      return;
    }
    if (router.canGoBack()) {
      router.back();
    }
  }

  const showBack = stepIndex > 0 || router.canGoBack();

  return (
    <ScreenBackground>
      <View style={{ flex: 1, paddingHorizontal: spacing.page, paddingTop: spacing.page, paddingBottom: safeArea.bottom + 14 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <View style={{ minWidth: 44, alignItems: "flex-start" }}>
            {showBack ? (
              <Pressable
                onPress={handleBack}
                accessibilityRole="button"
                accessibilityLabel={stepIndex > 0 ? "Previous step" : "Go back"}
                hitSlop={12}
                style={({ pressed }) => ({
                  paddingHorizontal: 8,
                  paddingVertical: 6,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.65 : 1,
                })}
              >
                <Icons.back size={24} color={t.textPrimary} />
              </Pressable>
            ) : null}
          </View>
          {!isLastStep ? (
            <Pressable
              onPress={() => router.replace("/(auth)/sign-in")}
              style={({ pressed }) => ({
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: radius.full,
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Text style={[type.caption, { color: t.textSecondary, fontFamily: font.medium }]}>Skip</Text>
            </Pressable>
          ) : (
            <View style={{ minWidth: 44 }} />
          )}
        </View>

        <Animated.View
          key={`visual-${stepIndex}`}
          entering={FadeInUp.duration(400).easing(Easing.out(Easing.cubic))}
          exiting={FadeOut.duration(150)}
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          {visual}
        </Animated.View>

        <Animated.View
          key={`copy-${stepIndex}`}
          entering={FadeInDown.duration(340).delay(55).easing(Easing.out(Easing.cubic))}
        >
          <Text
            style={[
              type.h1,
              {
                color: t.textPrimary,
                fontFamily: font.medium,
                lineHeight: 34,
                marginBottom: 12,
              },
            ]}
          >
            {step.title}
          </Text>
          <Text style={[type.bodySmall, { color: t.textSecondary, lineHeight: 22, marginBottom: isLastStep ? 26 : 34 }]}>
            {step.description}
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {STEPS.map((_, idx) => {
                const active = idx === stepIndex;
                return (
                  <Animated.View
                    key={idx}
                    layout={Layout.springify().damping(16).stiffness(220)}
                    style={{
                      width: active ? 24 : 6,
                      height: 6,
                      borderRadius: radius.full,
                      backgroundColor: active ? colors.orange[500] : colors.stone[300],
                    }}
                  />
                );
              })}
            </View>

            {!isLastStep ? (
              <Pressable
                onPress={handlePrimaryAction}
                style={({ pressed }) => ({
                  height: 48,
                  paddingHorizontal: 24,
                  borderRadius: 16,
                  backgroundColor: t.textPrimary,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                })}
              >
                <Text style={[type.caption, { color: t.bgElevated, fontFamily: font.semiBold }]}>{step.cta}</Text>
              </Pressable>
            ) : null}
          </View>

          {isLastStep ? (
            <Pressable
              onPress={handlePrimaryAction}
              style={({ pressed }) => ({
                marginTop: 8,
                height: 56,
                borderRadius: 16,
                backgroundColor: t.textPrimary,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.985 : 1 }],
              })}
            >
              <Text style={[type.bodySmall, { color: t.bgElevated, fontFamily: font.semiBold }]}>{step.cta}</Text>
            </Pressable>
          ) : null}

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 16 }}>
            <Text style={[type.bodySmall, { color: t.textSecondary }]}>Already have an account? </Text>
            <Pressable onPress={() => router.replace("/(auth)/sign-in")}>
              <Text style={[type.bodySmall, { color: t.textPrimary, fontFamily: font.semiBold }]}>Sign in</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </ScreenBackground>
  );
}

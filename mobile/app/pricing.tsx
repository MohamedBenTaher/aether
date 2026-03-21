import { ScreenBackground } from "@/components/ui/screen-background";
import { useFocusEffect } from "@react-navigation/native";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { Easing, FadeInDown } from "react-native-reanimated";

import { Icons } from "@/components/icons";
import { getCheckoutUrl } from "@/src/api/me";
import { useAuth } from "@/src/auth/auth-context";
import { colors, font, type, radius, safeArea, spacing } from "@/src/theme/tokens";
import { useTheme } from "@/src/theme/useTheme";

type PlanId = "free" | "pro" | "premium";

const PLANS: Array<{
  id: PlanId;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta?: string;
  highlighted?: boolean;
}> = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Get started with essential planning.",
    features: ["5 goals per period", "AI-generated plans", "Subtask tracking", "Difficulty feedback"],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$8",
    period: "month",
    description: "For serious goal-setters.",
    features: ["25 goals per period", "Everything in Free", "Priority replanning", "Export plans"],
    cta: "Subscribe",
    highlighted: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: "$20",
    period: "month",
    description: "Unlimited power for teams and power users.",
    features: ["Unlimited goals", "Everything in Pro", "Priority support", "Advanced analytics"],
    cta: "Subscribe",
  },
];

function PlanCard({
  plan,
  isCurrentPlan,
  onSubscribe,
  isLoading,
  index,
}: {
  plan: (typeof PLANS)[number];
  isCurrentPlan: boolean;
  onSubscribe: () => void;
  isLoading?: boolean;
  index: number;
}) {
  const t = useTheme();
  const hasCta = plan.cta && !isCurrentPlan;
  const isHighlighted = plan.highlighted ?? false;
  return (
    <Animated.View
      entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(50 * index)}
      style={{
        backgroundColor: t.card,
        borderRadius: radius.card,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: isHighlighted ? t.accentBorder : t.cardBorder,
        padding: spacing.card,
        ...t.shadow,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <Text style={[type.h2, { color: t.textPrimary }]} selectable>
          {plan.name}
        </Text>
        {isCurrentPlan ? (
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 4,
              backgroundColor: t.accentMuted,
              borderRadius: radius.full,
            }}
          >
            <Text style={[type.captionSmall, { fontFamily: font.semiBold, color: t.accentSecondary }]}>
              Your plan
            </Text>
          </View>
        ) : null}
      </View>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4, marginBottom: 8 }}>
        <Text style={[type.h1, { fontFamily: font.bold, color: t.textPrimary, fontVariant: ["tabular-nums"] as const }]} selectable>
          {plan.price}
        </Text>
        <Text style={[type.caption, { color: t.textSecondary }]} selectable>
          / {plan.period}
        </Text>
      </View>
      <Text style={[type.caption, { color: t.textSecondary, marginBottom: 12 }]} selectable>
        {plan.description}
      </Text>
      <View style={{ gap: 8 }}>
        {plan.features.map((f) => (
          <View key={f} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icons.checkmark size={16} color={isHighlighted ? t.accent : t.textSecondary} />
            <Text style={[type.caption, { color: t.iconDefault }]} selectable>
              {f}
            </Text>
          </View>
        ))}
      </View>
      {hasCta ? (
        <Pressable
          onPress={onSubscribe}
          disabled={isLoading}
          style={({ pressed }) => ({
            marginTop: 16,
            paddingVertical: 14,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: isHighlighted ? t.accent : t.textPrimary,
            borderRadius: radius.button,
            borderCurve: "continuous",
            opacity: isLoading ? 0.7 : pressed ? 0.9 : 1,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          })}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={t.bgElevated} />
          ) : (
            <Text style={[type.body, { fontFamily: font.semiBold, color: t.bgElevated }]}>{plan.cta}</Text>
          )}
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

export default function PricingScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const topShellPadding =
    Math.max(insets.top, Platform.OS === "android" ? 28 : 0) + 16;
  const { user, refreshUser } = useAuth();
  const currentTier = (user?.tier ?? "free").toLowerCase();
  const currentPlanId: PlanId = currentTier === "premium" ? "premium" : currentTier === "pro" ? "pro" : "free";

  useFocusEffect(
    useCallback(() => {
      refreshUser();
    }, [refreshUser])
  );

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  async function handleSubscribe(planId: PlanId) {
    if (planId === "free") return;
    setCheckoutLoading(true);
    try {
      const url = await getCheckoutUrl("pro");
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "Could not open checkout. Please try again.");
      }
    } catch (e) {
      Alert.alert(
        "Checkout unavailable",
        e instanceof Error ? e.message : "Subscription is not configured or the server is unavailable. Try again later."
      );
    } finally {
      setCheckoutLoading(false);
    }
  }

  return (
    <ScreenBackground>
      <View style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: spacing.page,
            paddingTop: topShellPadding,
            paddingBottom: 4,
          }}
        >
          <Pressable
            onPress={() => {
              if (router.canGoBack()) router.back();
              else router.replace("/(tabs)/profile");
            }}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => ({
              padding: 6,
              marginLeft: -2,
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <Icons.back size={24} color={t.iconDefault} />
          </Pressable>
        </View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: spacing.page,
            paddingTop: 4,
            paddingBottom: safeArea.bottom + 24,
            gap: 20,
          }}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
        <Animated.View entering={FadeInDown.duration(280).easing(Easing.out(Easing.cubic))}>
          <Text style={[type.label, { color: t.accentSecondary, marginBottom: 4, letterSpacing: 2 }]} selectable>
            PLANS
          </Text>
          <Text style={[type.display, { color: t.textPrimary, marginBottom: 8 }]} selectable>
            Pricing<Text style={{ color: t.accent }}>.</Text>
          </Text>
          <Text style={[type.bodySmall, { color: t.textSecondary }]} selectable>
            Choose the plan that fits you. Upgrade or change anytime.
          </Text>
        </Animated.View>
        {PLANS.map((plan, index) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            isCurrentPlan={currentPlanId === plan.id}
            onSubscribe={() => handleSubscribe(plan.id)}
            isLoading={checkoutLoading && plan.id === "pro"}
            index={index}
          />
        ))}
        </ScrollView>
      </View>
    </ScreenBackground>
  );
}

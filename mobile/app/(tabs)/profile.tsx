import { ScreenBackground } from "@/components/ui/screen-background";
import { type Href, router } from "expo-router";
import { ScrollView, Switch, Text, View } from "react-native";
import { Pressable } from "react-native";
import Animated, { Easing, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icons } from "@/components/icons";
import { useAuth } from "@/src/auth/auth-context";
import { useGetGoals } from "@/src/api/api";
import { useColorMode } from "@/src/theme/color-mode-context";
import { useTheme } from "@/src/theme/useTheme";
import { font, type, radius, safeArea, spacing } from "@/src/theme/tokens";

const GOAL_LIMIT = 3; // free tier
const ROW_PADDING = { paddingVertical: 14, paddingHorizontal: 16 };

function SettingsRow({
  icon,
  label,
  href,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onPress?: () => void;
}) {
  const t = useTheme();
  const handlePress = href ? () => router.push(href as Href) : onPress;
  const isTappable = !!handlePress;

  const content = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 16, flex: 1 }}>
      <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.06)" : "#f5f5f4", alignItems: "center", justifyContent: "center" }}>
        {icon}
      </View>
              <Text style={[type.caption, { color: t.textSecondary, flex: 1 }]} selectable>{label}</Text>
      <Icons.chevronForward size={16} color={t.iconMuted} />
    </View>
  );

  if (isTappable) {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          ...ROW_PADDING,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: "transparent",
          backgroundColor: pressed ? (t.mode === "dark" ? "rgba(255,255,255,0.04)" : "#fafaf9") : "transparent",
          opacity: pressed ? 0.9 : 1,
        })}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={{ flexDirection: "row", alignItems: "center", ...ROW_PADDING }}>{content}</View>;
}

export default function ProfileScreen() {
  const t = useTheme();
  const { colorMode, setColorMode } = useColorMode();
  const insets = useSafeAreaInsets();
  const { user, clearSession } = useAuth();
  const { data } = useGetGoals({ query: { enabled: !!user } });
  const goals = data?.data?.goals ?? [];
  const goalCount = goals.length;
  const usagePct = Math.round((goalCount / GOAL_LIMIT) * 100);

  async function handleLogout() {
    await clearSession();
    router.replace("/(auth)/welcome");
  }

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : "?";
  const displayName = user?.email?.split("@")[0] ?? "User";

  return (
    <ScreenBackground>
      {/* Back button */}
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
          backgroundColor: t.card,
          borderWidth: 1,
          borderColor: t.separator,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Icons.back size={20} color={t.textPrimary} />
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
        {/* Profile header */}
        <Animated.View
          entering={FadeInDown.duration(280).easing(Easing.out(Easing.cubic))}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 20,
            marginBottom: 24,
          }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: t.bgElevated,
              borderWidth: 1,
              borderColor: t.separator,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={[type.h1, { fontFamily: font.bold, color: t.textPrimary }]} selectable>{initials}</Text>
          </View>
          <View>
            <Text style={[type.h1, { color: t.textPrimary, marginBottom: 4 }]} selectable>{displayName}</Text>
            <View
              style={{
                alignSelf: "flex-start",
                paddingHorizontal: 8,
                paddingVertical: 4,
                backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.06)" : "#f5f5f4",
                borderRadius: 8,
              }}
            >
              <Text style={[type.captionSmall, { color: t.textMuted }]} selectable>{user?.tier ?? "Free"} Member</Text>
            </View>
          </View>
        </Animated.View>

        {/* Usage meter */}
        <Animated.View
          entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(50)}
          style={{
            backgroundColor: t.card,
            borderRadius: 16,
            padding: 20,
            borderWidth: 1,
            borderColor: t.cardBorder,
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
            <View>
              <Text style={[type.captionSmall, { fontFamily: font.bold, color: t.textPrimary, letterSpacing: 0.5 }]} selectable>GOAL LIMIT</Text>
              <Text style={[type.label, { fontFamily: font.regular, color: t.textMuted, marginTop: 2 }]} selectable>You're hitting your capacity</Text>
            </View>
            <Text style={[type.captionSmall, { fontFamily: font.bold, color: t.textSecondary, fontVariant: ["tabular-nums"] as const }]} selectable>{goalCount} / {GOAL_LIMIT}</Text>
          </View>
          <View style={{ height: 8, width: "100%", backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.06)" : "#f5f5f4", borderRadius: radius.full, overflow: "hidden" }}>
            <View style={{ height: "100%", width: `${Math.min(usagePct, 100)}%`, backgroundColor: t.accent, borderRadius: radius.full }} />
          </View>
        </Animated.View>

        {/* Upgrade card */}
        <Animated.View entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(75)}>
          <Pressable
            onPress={() => router.push("/pricing")}
            style={({ pressed }) => ({
              backgroundColor: t.textPrimary,
              borderRadius: radius.cardLg,
              padding: 24,
              overflow: "hidden",
              opacity: pressed ? 0.95 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
              shadowColor: "#1c1917",
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.2,
              shadowRadius: 24,
              elevation: 8,
            })}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <Text style={[type.h2, { color: t.bg, letterSpacing: 0.5 }]} selectable>Aether Pro</Text>
            </View>
            <Text style={[type.caption, { color: t.mode === "dark" ? "rgba(255,255,255,0.35)" : t.iconMuted, marginBottom: 24, lineHeight: 20 }]} selectable>
              Unlock unlimited goals, AI breakdowns, and premium data exports.
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={[type.h1, { color: t.bg }]} selectable>$8<Text style={[type.captionSmall, { color: t.textMuted }]}> /mo</Text></Text>
              <View style={{ backgroundColor: t.bg, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 }}>
                <Text style={[type.label, { fontFamily: font.bold, color: t.textPrimary }]} selectable>UPGRADE</Text>
              </View>
            </View>
          </Pressable>
        </Animated.View>

        {/* Settings */}
        <Animated.View entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(100)} style={{ gap: 8 }}>
          <Text style={[type.labelSmall, { color: t.textMuted, paddingHorizontal: 8, marginBottom: 4 }]}>GENERAL</Text>
          <View style={{ borderRadius: 16, overflow: "hidden" }}>
            <View style={{ flexDirection: "row", alignItems: "center", ...ROW_PADDING, gap: 16 }}>
              <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: t.mode === "dark" ? "rgba(255,255,255,0.06)" : "#f5f5f4", alignItems: "center", justifyContent: "center" }}>
                <Icons.moon size={18} color={t.textSecondary} />
              </View>
              <Text style={[type.caption, { color: t.textSecondary, flex: 1 }]}>Dark mode</Text>
              <Switch
                value={colorMode === "dark"}
                onValueChange={(value) => setColorMode(value ? "dark" : "light")}
                trackColor={{ false: t.mode === "dark" ? "rgba(255,255,255,0.12)" : "#e5e5ea", true: t.accentMuted }}
                thumbColor={colorMode === "dark" ? t.accent : "#f4f3f4"}
              />
            </View>
            <SettingsRow icon={<Icons.map size={18} color={t.textSecondary} />} label="Skills Mind" href="/skills-mind" />
            <SettingsRow icon={<Icons.notifications size={18} color={t.textSecondary} />} label="Notifications" href="/notifications" />
            <SettingsRow icon={<Icons.pricetag size={18} color={t.textSecondary} />} label="Plans & pricing" href="/pricing" />
          </View>
        </Animated.View>

        {/* Logout */}
        <Animated.View entering={FadeInDown.duration(300).easing(Easing.out(Easing.cubic)).delay(150)} style={{ marginTop: 8 }}>
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => ({
              paddingVertical: 14,
              alignItems: "center",
              borderRadius: radius.button,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: "rgba(185, 28, 28, 0.3)",
              backgroundColor: "rgba(185, 28, 28, 0.06)",
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <Text style={[type.bodySmall, { fontFamily: font.semiBold, color: t.red }]}>Log out</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </ScreenBackground>
  );
}
